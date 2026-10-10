import type { Request, Response } from "express";
import { generateStatutoryAdvisory, extractDraftFromText, generateComprehensiveCFOThought } from "../services/statutoryEngine.ts";
import { statutorySemanticCache } from "../server/semanticCache.ts";
import { 
  isFounderQuery, 
  getFounderInfoPayload, 
  isSecurityOrSecretProbe, 
  getSecurityRefusalPayload, 
  sanitizeAIOutput, 
  DEFAULT_OPENROUTER_MODELS 
} from "../server.ts";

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

  const { message, history, profile, mode, attachments, model: requestedModel } = req.body || {};

  // Input validation
  const hasFiles = Array.isArray(attachments) && attachments.length > 0;
  if ((!message || typeof message !== "string" || message.trim().length === 0) && !hasFiles) {
    return res.status(400).json({ success: false, error: "A valid non-empty message string or document attachment is required." });
  }

  // Length limits to prevent payload exhaustion
  let cleanMessage = typeof message === "string" ? message.trim().slice(0, 30000) : "";
  if (!cleanMessage && hasFiles) {
    cleanMessage = "Please analyze the attached document(s) for statutory compliance, tax implications, key figures, and financial insights.";
  }

  // 0a. Check for Founder inquiries immediately
  if (isFounderQuery(cleanMessage)) {
    return res.status(200).json({ success: true, ...getFounderInfoPayload() });
  }

  // 0b. Check for Security, Secret, Model Name, or User Data Probes immediately
  if (isSecurityOrSecretProbe(cleanMessage)) {
    return res.status(200).json({ success: true, ...getSecurityRefusalPayload() });
  }

  // 0c. Fast Semantic Cache Layer for Statutory Compliance Queries
  if (!hasFiles) {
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
  }

  const authHeader = req.headers?.authorization;
  const apiKeyFromHeader = authHeader && typeof authHeader === "string" && authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : undefined;
  const OPENROUTER_API_KEY = (apiKeyFromHeader || req.body?.apiKey || process.env.OPENROUTER_API_KEY || "").trim();

  // Model prioritization:
  // - Uploaded files: google/gemma-4-31b-it:free is primary
  // - Regular chat: nvidia/nemotron-3-super-120b-a12b:free is default, with ultra-550b and gemma-4-31b as fallbacks
  const modelsToTry = hasFiles
    ? ["google/gemma-4-31b-it:free", "nvidia/nemotron-3-super-120b-a12b:free", "nvidia/nemotron-3-ultra-550b-a55b:free"]
    : DEFAULT_OPENROUTER_MODELS;

  // Try OpenRouter models first with timeout if key is configured
  if (OPENROUTER_API_KEY) {
    for (const model of modelsToTry) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 18000);

        const messages: any[] = [
          {
            role: "system",
            content: `You are an elite Chief Financial Officer (CFO) and Senior Finance Advisor. You possess deep statutory expertise in corporate finance, direct taxation (Income Tax Act 1961, Finance Act 2026, Section 115BAC), indirect taxation (GST & ITC u/s 16/17(5)), capital allocation, corporate law (Companies Act 2013), and cross-border regulatory compliance (FEMA 1999, LRS).

Your advisory principles:
1. First, provide your dynamic, question-specific CFO reasoning enclosed strictly inside <thought>...</thought> tags.
2. Outside the <thought> tags, provide your executive-grade advisory with markdown headers, tables, and prioritized action steps.
3. COMPLETION MANDATE: Always provide complete, fully finalized answers without truncating or leaving sections unfinished.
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

        let userPromptText = cleanMessage;
        const userMultimodalParts: any[] = [];

        if (hasFiles) {
          for (const file of attachments.slice(0, 5)) {
            if (file && typeof file === 'object') {
              const mimeType = typeof file.mimeType === 'string' ? file.mimeType : '';
              const safeName = typeof file.name === 'string' ? file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80) : 'Attachment';
              
              if (mimeType.startsWith('image/')) {
                const rawData = typeof file.data === 'string' ? file.data.replace(/^data:[^;]+;base64,/, '') : '';
                userMultimodalParts.push({
                  type: "image_url",
                  image_url: { url: `data:${mimeType};base64,${rawData}` }
                });
                userPromptText += `\n[Attached Image File: ${safeName} (${mimeType})]`;
              } else {
                let textData = typeof file.data === 'string' ? file.data : '';
                if (!file.isText) {
                  try {
                    textData = Buffer.from(textData.slice(0, 5000000), 'base64').toString('utf-8');
                  } catch (e) {}
                }
                userPromptText += `\n\n--- Document Attachment: ${safeName} (${mimeType}) ---\n${textData.slice(0, 25000)}\n--- End Document Attachment ---\n\n`;
              }
            }
          }
        }

        if (userMultimodalParts.length > 0) {
          userMultimodalParts.unshift({ type: "text", text: userPromptText });
          messages.push({ role: "user", content: userMultimodalParts });
        } else {
          messages.push({ role: "user", content: userPromptText });
        }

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
            max_tokens: 3000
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

          if (responseText && responseText.length > 0) {
            const sanitizedText = sanitizeAIOutput(responseText);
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
        }
      } catch (e) {
        // Continue to next approved model or fallback
      }
    }
  }

  // Authoritative statutory engine fallback
  const fallback = generateStatutoryAdvisory(cleanMessage, profile);
  const sanitizedText = sanitizeAIOutput(fallback.text);
  const sanitizedThought = sanitizeAIOutput(fallback.thought || generateComprehensiveCFOThought(cleanMessage, profile, sanitizedText));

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
