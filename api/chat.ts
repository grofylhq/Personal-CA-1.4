import { generateStatutoryAdvisory, extractDraftFromText, generateComprehensiveCFOThought } from "../services/statutoryEngine.ts";
import { 
  isSecurityOrSecretProbe, 
  getSecurityRefusalPayload, 
  sanitizeAIOutput, 
  getModelPersonaInstruction,
  DEFAULT_OPENROUTER_MODELS,
  readEnvKey
} from "../server/chatConstants.ts";
import { selectBestModelAtMoment, recordModelSuccess, recordModelFailure } from "../server/modelRouter.ts";
import { getKnowledgeRAGContext } from "../server/knowledgeRAG.ts";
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

  const { message, history, profile, attachments, mode, model: requestedModel } = req.body || {};

  // Input validation
  if (!message || typeof message !== "string" || message.trim().length === 0) {
    return res.status(400).json({ success: false, error: "A valid non-empty message string is required." });
  }

  // Length limits to prevent payload exhaustion
  const cleanMessage = message.trim().slice(0, 30000);

  // Check for Security, Secret, or User Data Probes
  if (isSecurityOrSecretProbe(cleanMessage)) {
    return res.status(200).json({ success: true, ...getSecurityRefusalPayload() });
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

  // 1. Retrieve 4-Tier Knowledge Base & Statutory RAG Grounding (including Founder & Statutory provisions)
  const ragGroundingContext = getKnowledgeRAGContext(cleanMessage, profile);
  const personaDirective = getModelPersonaInstruction(requestedModel);

  // 2. Smart Intent-Based Live Treg Regulatory & Market Grounding
  const tregIntent = shouldTriggerLiveTregLookup(cleanMessage, mode);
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

  // Append any attached document text
  let attachmentContext = "";
  if (Array.isArray(attachments) && attachments.length > 0) {
    for (const file of attachments) {
      if (file && file.data && !String(file.mimeType || "").startsWith("image/")) {
        let decodedText = file.data;
        if (!file.isText) {
          try {
            decodedText = Buffer.from(file.data, "base64").toString("utf-8");
          } catch (_) {}
        }
        attachmentContext += `\n\n--- Attached Document (${file.name || "Document"}) ---\n${String(decodedText).slice(0, 12000)}\n--- End Document ---`;
      }
    }
  }

  const enrichedUserMessage = [
    cleanMessage,
    attachmentContext,
    tregGroundingContext
  ].filter(Boolean).join("\n\n");

  const systemPromptContent = `You are an elite Chief Financial Officer (CFO) and Senior Chartered Accountant (FCA) Advisor. You possess deep statutory expertise in corporate finance, direct taxation (Income Tax Act 1961, Finance Act 2025/2026, Section 115BAC), indirect taxation (GST & ITC u/s 16/17(5)), capital allocation, corporate law (Companies Act 2013), and cross-border regulatory compliance (FEMA 1999, LRS).
${personaDirective}

${ragGroundingContext}

Your advisory principles:
1. Deliver a customized, comprehensive executive CFO advisory directly in clean Markdown (using ### headings, bullet points, computational tables where relevant, and prioritized action steps). Do NOT output internal thinking process text in the main response.
2. Tailor your response specifically to the user's exact question and financial context. Never output generic canned templates.
3. COMPLETION MANDATE: Always provide complete, fully finalized answers without truncating or leaving sections unfinished.
4. FOUNDER RESTRAINT: Only mention founder details (Tarun Suthar, LinkedIn: https://www.linkedin.com/in/tarunsutharr/) when the user asks about the founder, creator, developer, or architect of Personal CA / Personal CFO.
User name: ${profile?.name || "Client"}.`;

  // 3. Query OpenRouter Free Models (Primary + Multi-Tier Free Fallback Chain)
  if (OPENROUTER_API_KEY) {
    const modelSelection = selectBestModelAtMoment(cleanMessage, attachments, requestedModel);
    
    // Combine primary candidate list with all verified free OpenRouter models as fallback
    const modelsToTry = Array.from(new Set([
      ...modelSelection.candidateList,
      ...DEFAULT_OPENROUTER_MODELS
    ]));

    for (const model of modelsToTry) {
      const startTime = Date.now();
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 28000);

        const messages: any[] = [
          {
            role: "system",
            content: systemPromptContent
          }
        ];

        if (Array.isArray(history)) {
          for (const h of history.slice(-8)) {
            if (h && typeof h === "object" && h.content) {
              messages.push({
                role: h.role === "assistant" || h.role === "model" ? "assistant" : "user",
                content: typeof h.content === "string" ? h.content.slice(0, 8000) : JSON.stringify(h.content).slice(0, 8000)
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
            max_tokens: 4096,
            reasoning: { effort: "low" },
            temperature: 0.35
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

          // Verify we got a genuine, substantive response
          if (responseText && responseText.length > 15) {
            recordModelSuccess(model, Date.now() - startTime);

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
              model: data.model || model
            });
          } else {
            recordModelFailure(model, "empty_or_safety_only_output");
          }
        } else {
          recordModelFailure(model, `http_${openRouterRes.status}`);
        }
      } catch (e: any) {
        recordModelFailure(model, e?.message || "network_timeout");
      }
    }
  }

  // 4. Server-side Gemini Fallback if OpenRouter is rate-limited
  const geminiApiKey = process.env.GEMINI_API_KEY || readEnvKey('GEMINI_API_KEY');
  if (geminiApiKey) {
    try {
      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey: geminiApiKey });
      for (const geminiModel of ["gemini-3-flash-preview", "gemini-2.5-flash"]) {
        try {
          const response = await ai.models.generateContent({
            model: geminiModel,
            contents: enrichedUserMessage,
            config: {
              systemInstruction: systemPromptContent,
              temperature: 0.35
            }
          });
          const extracted = extractReasoningAndCleanOutput(response.text || "");
          if (extracted.text && extracted.text.length > 15) {
            const sanitizedText = sanitizeAIOutput(extracted.text, cleanMessage);
            const sanitizedThought = sanitizeAIOutput(extracted.reasoning || generateComprehensiveCFOThought(cleanMessage, profile, sanitizedText), cleanMessage);
            return res.status(200).json({
              success: true,
              text: sanitizedText,
              thought: sanitizedThought,
              functionCalls: [],
              sources: liveTregSources.length > 0
                ? liveTregSources
                : ["Income Tax Act, 1961", "Finance Act 2026", "CGST Act, 2017", "Companies Act, 2013"],
              mode: mode || "ai_advisory",
              model: "openrouter/free"
            });
          }
        } catch (_) {}
      }
    } catch (_) {}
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
      model: "openrouter/free"
    });
  }

  // Authoritative statutory engine emergency fallback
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
    model: "openrouter/free"
  });
}
