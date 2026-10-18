import { generateStatutoryAdvisory, extractDraftFromText, generateComprehensiveCFOThought } from "../services/statutoryEngine.ts";
import { statutorySemanticCache } from "../server/semanticCache.ts";
import { 
  isFounderQuery, 
  getFounderInfoPayload, 
  isSecurityOrSecretProbe, 
  getSecurityRefusalPayload, 
  sanitizeAIOutput, 
  DEFAULT_OPENROUTER_MODELS,
  normalizeModelSlug,
  readEnvKey
} from "../server/chatConstants.ts";
import { selectBestModelAtMoment } from "../server/modelRouter.ts";
import {
  shouldTriggerLiveTregLookup,
  fetchLiveRegulatorySearch,
  formatTregGroundingForPrompt,
  extractReasoningAndCleanOutput,
  synthesizeLiveTregAdvisory,
  LiveRegulatorySnippet
} from "../server/tregService.ts";

export default async function handler(req: any, res: any) {
  // CORS & Security Headers
  const origin = req.headers?.origin;
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else {
    res.setHeader("Access-Control-Allow-Origin", "*");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-XSS-Protection", "1; mode=block");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  const { message, history, profile, mode } = req.body || {};

  // Input validation
  if (!message || typeof message !== "string" || message.trim().length === 0) {
    return res.status(400).json({ success: false, error: "A valid non-empty message string is required." });
  }

  // Length limits to prevent payload exhaustion
  const cleanMessage = message.trim().slice(0, 30000);

  // 0a. Check for Founder inquiries immediately
  if (isFounderQuery(cleanMessage)) {
    return res.status(200).json({ success: true, ...getFounderInfoPayload() });
  }

  // 0b. Check for Security, Secret, Model Name, or User Data Probes immediately
  if (isSecurityOrSecretProbe(cleanMessage)) {
    return res.status(200).json({ success: true, ...getSecurityRefusalPayload() });
  }

  // 0c. Fast Semantic Cache Layer (bypass when live treg intent is triggered)
  const tregIntent = shouldTriggerLiveTregLookup(cleanMessage, mode);
  if (!tregIntent.trigger) {
    const cachedAdvisory = statutorySemanticCache.lookup(cleanMessage, { profile });
    if (cachedAdvisory && cachedAdvisory.hit) {
      const cleanedCache = extractReasoningAndCleanOutput(cachedAdvisory.text || "", cachedAdvisory.thought || "");
      if (cleanedCache.text && cleanedCache.text.length > 40) {
        const responseText = sanitizeAIOutput(cleanedCache.text, cleanMessage);
        const finalThought = sanitizeAIOutput(cleanedCache.reasoning, cleanMessage);
        return res.status(200).json({
          success: true,
          text: responseText,
          thought: finalThought,
          functionCalls: cachedAdvisory.functionCalls || [],
          sources: cachedAdvisory.sources || ["Income Tax Act, 1961", "Finance Act 2026", "Central GST Act, 2017"],
          mode: "semantic_cache",
          cacheHit: true,
          cachedTopic: cachedAdvisory.topic,
          similarityScore: cachedAdvisory.similarityScore,
          latencySavedMs: cachedAdvisory.latencySavedMs,
          model: "Personal CA Statutory Intelligence Core"
        });
      }
    }
  }

  const authHeader = req.headers?.authorization;
  const apiKeyFromHeader = authHeader && typeof authHeader === "string" && authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : undefined;
  const OPENROUTER_API_KEY = (
    apiKeyFromHeader || 
    req.body?.apiKey || 
    process.env.OPENROUTER_API_KEY || 
    process.env.VITE_OPENROUTER_API_KEY || 
    readEnvKey('OPENROUTER_API_KEY') || 
    readEnvKey('VITE_OPENROUTER_API_KEY') || 
    ""
  ).trim();

  // 0d. Smart Intent-Based Live Treg Regulatory & Market Grounding
  let tregGroundingContext = "";
  let liveTregSources: Array<{ uri: string; title: string }> = [];
  let liveTregSnippets: LiveRegulatorySnippet[] = [];

  if (tregIntent.trigger) {
    try {
      const tregRes = await fetchLiveRegulatorySearch(cleanMessage);
      if (tregRes.snippets.length > 0) {
        liveTregSnippets = tregRes.snippets;
        tregGroundingContext = formatTregGroundingForPrompt(tregRes.snippets);
        liveTregSources = tregRes.snippets.slice(0, 5).map(s => ({
          uri: s.url,
          title: `${s.authority} · ${s.title.slice(0, 68)}`
        }));
      }
    } catch (_) {}
  }

  const enrichedUserMessage = tregGroundingContext
    ? `${cleanMessage}\n${tregGroundingContext}\nIMPORTANT: Output your final structured CFO advisory in Markdown starting with ### Executive Summary.`
    : cleanMessage;

  // Try OpenRouter models first with timeout if key is configured
  if (OPENROUTER_API_KEY) {
    const requestedModel = req.body?.model;
    const modelSelection = selectBestModelAtMoment(cleanMessage, [], requestedModel);
    const modelsToTry = modelSelection.candidateList;

    for (const model of modelsToTry) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 16000);

        const messages: any[] = [
          {
            role: "system",
            content: `You are an elite Chief Financial Officer (CFO) and Senior Finance Advisor. You possess deep statutory expertise in corporate finance, direct taxation (Income Tax Act 1961, Finance Act 2026, Section 115BAC), indirect taxation (GST & ITC u/s 16/17(5)), capital allocation, corporate law (Companies Act 2013), and cross-border regulatory compliance (FEMA 1999, LRS).

Your advisory principles:
1. Deliver your executive-grade CFO advisory directly in clean Markdown starting with ### Executive Summary, followed by statutory provisions, tables, and prioritized action steps. Do NOT output internal thinking process text in the main response.
2. COMPLETION MANDATE: Always provide complete, fully finalized answers without truncating or leaving sections unfinished.
3. FOUNDER RESTRAINT: Do NOT append or mention "Founded & Developed by Tarun Suthar", creator credits, or LinkedIn links unless the user explicitly asks who created or founded this platform.
User name: ${profile?.name || "Client"}.`
          }
        ];

        if (Array.isArray(history)) {
          for (const h of history.slice(-8)) {
            if (h && typeof h === "object" && h.content) {
              messages.push({
                role: h.role === "assistant" || h.role === "model" ? "assistant" : "user",
                content: typeof h.content === "string" ? h.content.slice(0, 10000) : JSON.stringify(h.content).slice(0, 10000)
              });
            }
          }
        }

        messages.push({ role: "user", content: enrichedUserMessage });

        const openRouterRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://personal-ca-app.vercel.app",
            "X-Title": "Personal CA Platform"
          },
          body: JSON.stringify({
            model,
            messages,
            max_tokens: 4096
          }),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (openRouterRes.ok) {
          const data: any = await openRouterRes.json();
          const rawContent = (data.choices?.[0]?.message?.content || "").trim();
          const rawReasoning = (data.choices?.[0]?.message?.reasoning || data.choices?.[0]?.message?.reasoning_content || "").trim();

          const extracted = extractReasoningAndCleanOutput(rawContent, rawReasoning);
          const responseText = extracted.text;
          const thought = extracted.reasoning;

          if (responseText && responseText.length > 0) {
            const sanitizedText = sanitizeAIOutput(responseText, cleanMessage);
            const sanitizedThought = sanitizeAIOutput(thought || generateComprehensiveCFOThought(cleanMessage, profile, sanitizedText), cleanMessage);

            const functionCalls: any[] = [];
            const extractedDraft = extractDraftFromText(sanitizedText, { prompt: cleanMessage });
            if (extractedDraft) {
              functionCalls.push({ name: "draft_document", args: extractedDraft });
            }

            return res.status(200).json({
              success: true,
              text: sanitizedText,
              thought: sanitizedThought,
              functionCalls,
              sources: liveTregSources.length > 0
                ? liveTregSources
                : ["Income Tax Act, 1961", "Finance Act 2026", "CGST Act, 2017", "Companies Act, 2013"],
              mode: mode || "ai_advisory",
              model: "Personal CA Statutory Intelligence Core"
            });
          }
        }
      } catch (e) {
        // Continue to next free model or fallback
      }
    }
  }

  // Google Gemini Server-Side Intelligence fallback
  const GEMINI_API_KEY = (
    process.env.GEMINI_API_KEY || 
    process.env.VITE_GEMINI_API_KEY || 
    readEnvKey('GEMINI_API_KEY') || 
    readEnvKey('VITE_GEMINI_API_KEY') || 
    ""
  ).trim();

  if (GEMINI_API_KEY) {
    const candidateModels = ["gemini-2.5-flash", "gemini-2.5-pro"];
    for (const gemModel of candidateModels) {
      try {
        const { GoogleGenAI } = await import("@google/genai");
        const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

        const contents: any[] = [];
        if (Array.isArray(history)) {
          for (const h of history.slice(-6)) {
            if (h && h.content) {
              contents.push({
                role: h.role === "assistant" || h.role === "model" ? "model" : "user",
                parts: [{ text: typeof h.content === "string" ? h.content : JSON.stringify(h.content) }]
              });
            }
          }
        }
        contents.push({ role: "user", parts: [{ text: enrichedUserMessage }] });

        const systemInstruction = `You are an elite Chief Financial Officer (CFO) and Senior Statutory Financial Advisor.
Provide your executive-grade advisory directly in clean Markdown starting with ### Executive Summary, with markdown headers (###), bullet points, and computational tables. Do NOT output internal thinking process text in the main response.
User name: ${profile?.name || "Client"}.`;

        const geminiRes = await ai.models.generateContent({
          model: gemModel,
          contents,
          config: {
            systemInstruction,
            temperature: 0.3
          }
        });

        const extracted = extractReasoningAndCleanOutput(geminiRes.text || "");
        const genText = extracted.text;
        const thought = extracted.reasoning;

        if (genText.length > 0) {
          const sanitizedText = sanitizeAIOutput(genText, cleanMessage);
          const sanitizedThought = sanitizeAIOutput(thought || generateComprehensiveCFOThought(cleanMessage, profile, sanitizedText), cleanMessage);

          const functionCalls: any[] = [];
          const extractedDraft = extractDraftFromText(sanitizedText, { prompt: cleanMessage });
          if (extractedDraft) {
            functionCalls.push({ name: "draft_document", args: extractedDraft });
          }

          return res.status(200).json({
            success: true,
            text: sanitizedText,
            thought: sanitizedThought,
            functionCalls,
            sources: liveTregSources.length > 0
              ? liveTregSources
              : ["Income Tax Act, 1961", "Finance Act 2026", "CGST Act, 2017", "Companies Act, 2013"],
            mode: mode || "ai_advisory",
            model: "Personal CA Statutory Intelligence Core"
          });
        }
      } catch (gemErr) {
        continue;
      }
    }
  }

  // If this was a live circular / regulatory / CA impact query, synthesize a structured CFO advisory from the live treg snippets
  if (tregIntent.trigger || liveTregSnippets.length > 0) {
    const synthesized = synthesizeLiveTregAdvisory(cleanMessage, liveTregSnippets, profile);
    return res.status(200).json({
      success: true,
      text: sanitizeAIOutput(synthesized.text, cleanMessage),
      thought: sanitizeAIOutput(synthesized.thought, cleanMessage),
      functionCalls: synthesized.functionCalls,
      sources: synthesized.sources,
      mode: "treg_live_statutory_synthesis",
      model: "Personal CA Statutory Intelligence Core"
    });
  }

  // Authoritative statutory engine fallback
  const fallback = generateStatutoryAdvisory(cleanMessage, profile);
  const sanitizedText = sanitizeAIOutput(fallback.text, cleanMessage);
  const sanitizedThought = sanitizeAIOutput(fallback.thought || generateComprehensiveCFOThought(cleanMessage, profile, sanitizedText), cleanMessage);

  return res.status(200).json({
    success: true,
    text: sanitizedText,
    thought: sanitizedThought,
    functionCalls: fallback.functionCalls,
    sources: fallback.sources,
    mode: "statutory_engine",
    model: "Personal CA Statutory Intelligence Core"
  });
}
