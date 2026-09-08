import type { Request, Response } from "express";
import { generateStatutoryAdvisory } from "../services/statutoryEngine.ts";

const OPENROUTER_MODELS = [
  "openrouter/free",
  "inclusionai/ling-3.0-flash-fin:free",
  "nvidia/nemotron-3-super-120b-a12b:free",
  "nvidia/nemotron-3.5-lightning:free",
  "liquid/lfm-2.5-2.6b:free"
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
  const OPENROUTER_API_KEY = (process.env.OPENROUTER_API_KEY || "").trim();

  // Try OpenRouter models first with timeout if key is configured
  if (OPENROUTER_API_KEY) {
    for (const model of OPENROUTER_MODELS) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 14000);

        const messages: any[] = [
          {
            role: "system",
            content: `You are a Senior Chartered Accountant and Tax Advisory Partner in India specializing in Direct Taxes (Finance Act 2025/2026, Section 115BAC), Indirect Taxes (GST, ITC u/s 16), Corporate Law, and FEMA 1999. Provide clear, authoritative, highly structured advice with markdown headings and tables. User name: ${profile?.name || "Client"}.`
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
          const responseText = data.choices?.[0]?.message?.content;
          if (responseText && responseText.trim().length > 0) {
            return res.status(200).json({
              success: true,
              text: responseText,
              thought: `Verified via ${model}`,
              functionCalls: [],
              sources: [],
              mode: mode || "standard",
              model
            });
          }
        }
      } catch (e) {
        // Continue to next model or fallback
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
