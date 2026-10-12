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

  // 0c. Fast Semantic Cache Layer for Statutory Compliance Queries
  const cachedAdvisory = statutorySemanticCache.lookup(cleanMessage, { profile });
  if (cachedAdvisory && cachedAdvisory.hit) {
    const responseText = sanitizeAIOutput(cachedAdvisory.text || "");
    const finalThought = sanitizeAIOutput(cachedAdvisory.thought || "");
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

  // Try OpenRouter models first with timeout if key is configured
  if (OPENROUTER_API_KEY) {
    const requestedModel = req.body?.model;
    const primaryModel = normalizeModelSlug(requestedModel || DEFAULT_OPENROUTER_MODELS[0]);
    const modelsToTry = [
      primaryModel,
      ...DEFAULT_OPENROUTER_MODELS.filter(m => m !== primaryModel)
    ];

    for (const model of modelsToTry) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 16000);

        const messages: any[] = [
          {
            role: "system",
            content: `You are an elite Chief Financial Officer (CFO) and Senior Finance Advisor. You possess deep statutory expertise in corporate finance, direct taxation (Income Tax Act 1961, Finance Act 2026, Section 115BAC), indirect taxation (GST & ITC u/s 16/17(5)), capital allocation, corporate law (Companies Act 2013), and cross-border regulatory compliance (FEMA 1999, LRS).

Your advisory principles:
1. First, provide your dynamic, question-specific CFO reasoning enclosed strictly inside <thought>...</thought> tags.
2. Outside the <thought> tags, provide your executive-grade advisory with markdown headers, tables, and prioritized action steps.
3. COMPLETION MANDATE: Always provide complete, fully finalized answers without truncating or leaving sections unfinished.
4. FOUNDER RESTRAINT: Do NOT append or mention "Founded & Developed by Tarun Suthar", creator credits, or LinkedIn links unless the user explicitly asks who created or founded this platform.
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

        messages.push({ role: "user", content: cleanMessage });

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
            max_tokens: 3500
          }),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (openRouterRes.ok) {
          const data: any = await openRouterRes.json();
          let responseText = (data.choices?.[0]?.message?.content || "").trim();
          let thought = (data.choices?.[0]?.message?.reasoning || "").trim();

          const thinkMatch = responseText.match(/<(?:think|thought)>([\s\S]*?)<\/(?:think|thought)>/i);
          if (thinkMatch) {
            thought = thinkMatch[1].trim();
            responseText = responseText.replace(/<(?:think|thought)>[\s\S]*?<\/(?:think|thought)>/gi, "").trim();
          }

          if (!responseText && thought) {
            responseText = thought;
          }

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
              sources: ["Income Tax Act, 1961", "Finance Act 2026", "CGST Act, 2017", "Companies Act, 2013"],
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
    const candidateModels = ["gemini-3.5-flash-lite", "gemini-3.7-flash"];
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
        contents.push({ role: "user", parts: [{ text: cleanMessage }] });

        const systemInstruction = `You are an elite Chief Financial Officer (CFO) and Senior Statutory Financial Advisor.
Structure your output as follows:
1. Always start with your dynamic, question-specific internal CFO reasoning enclosed strictly inside <thought>...</thought> tags, analyzing the exact numbers, statutes, and options.
2. Outside <thought>, provide your executive-grade advisory with markdown headers (###), bullet points, and computational tables.
User name: ${profile?.name || "Client"}.`;

        const geminiRes = await ai.models.generateContent({
          model: gemModel,
          contents,
          config: {
            systemInstruction,
            temperature: 0.3
          }
        });

        let genText = (geminiRes.text || "").trim();
        let thought = "";
        const thinkMatch = genText.match(/<(?:think|thought)>([\s\S]*?)<\/(?:think|thought)>/i);
        if (thinkMatch) {
          thought = thinkMatch[1].trim();
          genText = genText.replace(/<(?:think|thought)>[\s\S]*?<\/(?:think|thought)>/gi, "").trim();
        }

        if (genText.length > 0) {
          const sanitizedText = sanitizeAIOutput(genText);
          const sanitizedThought = sanitizeAIOutput(thought || generateComprehensiveCFOThought(cleanMessage, profile, sanitizedText));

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
            sources: ["Income Tax Act, 1961", "Finance Act 2026", "CGST Act, 2017", "Companies Act, 2013"],
            mode: mode || "ai_advisory",
            model: "Personal CA Statutory Intelligence Core"
          });
        }
      } catch (gemErr) {
        continue;
      }
    }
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
