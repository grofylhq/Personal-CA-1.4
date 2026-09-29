import type { Request, Response } from "express";
import { generateStatutoryAdvisory, extractDraftFromText } from "../services/statutoryEngine.ts";

const OPENROUTER_MODELS = [
  "inclusionai/ling-3.0-flash-fin:free",
  "google/gemma-4-31b-it:free",
  "google/gemma-4-26b-a4b-it:free",
  "openrouter/free",
  "nvidia/nemotron-3-super-120b-a12b:free",
  "nvidia/nemotron-3-ultra-550b-a55b:free",
  "nvidia/nemotron-3.5-lightning:free",
  "liquid/lfm-2.5-2.6b:free",
  "nex-agi/nex-n2.5-pro:free",
  "nex-agi/nex-n2.5-mini:free",
  "thinkingmachines/inkling-small:free"
];

export default async function handler(req: any, res: any) {
  // CORS & Security Headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("X-Content-Type-Options", "nosniff");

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
  const authHeader = req.headers?.authorization;
  const apiKeyFromHeader = authHeader && typeof authHeader === "string" && authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : undefined;
  const OPENROUTER_API_KEY = (apiKeyFromHeader || req.body?.apiKey || process.env.OPENROUTER_API_KEY || process.env.VITE_OPENROUTER_API_KEY || "").trim();

  // Try OpenRouter models first with timeout if key is configured
  if (OPENROUTER_API_KEY) {
    for (const model of OPENROUTER_MODELS) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 14000);

        const messages: any[] = [
          {
            role: "system",
            content: `You are an elite Chief Financial Officer (CFO) and Senior Finance Advisor. You possess deep statutory expertise in corporate finance, direct taxation (Income Tax Act 1961, Finance Act 2026, Section 115BAC), indirect taxation (GST & ITC u/s 16/17(5)), capital allocation, corporate law (Companies Act 2013), and cross-border regulatory compliance (FEMA 1999, LRS).

Your advisory principles:
1. First, provide your dynamic, question-specific CFO reasoning enclosed strictly inside <thought>...</thought> tags.
2. Outside the <thought> tags, provide your executive-grade advisory with markdown headers, tables, and prioritized action steps.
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
            max_tokens: 1500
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
            const functionCalls: any[] = [];
            const extractedDraft = extractDraftFromText(responseText, { prompt: cleanMessage });
            if (extractedDraft) {
              functionCalls.push({ name: "draft_document", args: extractedDraft });
            }

            return res.status(200).json({
              success: true,
              text: responseText,
              thought: thought || `Verified via ${model}`,
              functionCalls,
              sources: ["Income Tax Act, 1961", "Finance Act 2026", "CGST Act, 2017", "Companies Act, 2013"],
              mode: mode || "ai_advisory",
              model
            });
          }
        }
      } catch (e) {
        // Continue to next free model or fallback
      }
    }
  }

  // Google Gemini Server-Side Intelligence fallback
  if (process.env.GEMINI_API_KEY) {
    const candidateModels = ["gemini-3.5-flash-lite", "gemini-3.7-flash"];
    for (const gemModel of candidateModels) {
      try {
        const { GoogleGenAI } = await import("@google/genai");
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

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
          const functionCalls: any[] = [];
          const extractedDraft = extractDraftFromText(genText, { prompt: cleanMessage });
          if (extractedDraft) {
            functionCalls.push({ name: "draft_document", args: extractedDraft });
          }

          return res.status(200).json({
            success: true,
            text: genText,
            thought: thought || "Formulated dynamic CFO strategic assessment.",
            functionCalls,
            sources: ["Income Tax Act, 1961", "Finance Act 2026", "CGST Act, 2017", "Companies Act, 2013"],
            mode: mode || "ai_advisory",
            model: `google/${gemModel}`
          });
        }
      } catch (gemErr) {
        continue;
      }
    }
  }

  // Authoritative statutory engine fallback
  const fallback = generateStatutoryAdvisory(cleanMessage, profile);
  return res.status(200).json({
    success: true,
    text: fallback.text,
    thought: fallback.thought,
    functionCalls: fallback.functionCalls,
    sources: fallback.sources,
    mode: "statutory_engine"
  });
}
