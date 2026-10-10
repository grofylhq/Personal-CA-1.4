import { getActiveOpenRouterKey } from "../server/aiUtils.ts";

export const READ_ALOUD_TTS_MODEL = "fish-audio/s2.1-pro-free:free";

export default async function handler(req: any, res: any) {
  const origin = req.headers?.origin;
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else {
    res.setHeader("Access-Control-Allow-Origin", "*");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, x-openrouter-key");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ success: false, error: "Method not allowed" });

  try {
    const { text, speed = 1.0, voice = "alloy" } = req.body || {};
    if (!text || typeof text !== "string") {
      return res.status(400).json({ success: false, error: "Text is required for read aloud" });
    }

    const cleanText = text.trim();
    if (!cleanText) {
      return res.status(400).json({ success: false, error: "Text cannot be empty" });
    }

    const authHeader = req.headers?.authorization;
    const bearerKey = authHeader && typeof authHeader === "string" && authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : undefined;
    const headerKey = req.headers?.["x-openrouter-key"];
    const clientKey = bearerKey || (typeof headerKey === "string" ? headerKey.trim() : undefined) || req.body?.apiKey;

    const activeKey = getActiveOpenRouterKey(clientKey);

    if (!activeKey) {
      return res.status(200).json({
        success: false,
        fallback: true,
        model: READ_ALOUD_TTS_MODEL,
        message: `OpenRouter API key not configured. Using browser speech synthesis fallback for ${READ_ALOUD_TTS_MODEL}.`
      });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const openRouterRes = await fetch("https://openrouter.ai/api/v1/audio/speech", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${activeKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://personal-ca-app.vercel.app",
        "X-Title": "Personal CA Platform"
      },
      body: JSON.stringify({
        model: READ_ALOUD_TTS_MODEL,
        input: cleanText.slice(0, 3500),
        response_format: "mp3",
        speed: Math.max(0.5, Math.min(2.0, Number(speed) || 1.0)),
        voice: voice || "alloy"
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!openRouterRes.ok) {
      const errText = await openRouterRes.text().catch(() => "");
      console.warn(`[Read Aloud TTS API Notice (${READ_ALOUD_TTS_MODEL})]:`, openRouterRes.status, errText);
      return res.status(200).json({
        success: false,
        fallback: true,
        model: READ_ALOUD_TTS_MODEL,
        message: `Free TTS model ${READ_ALOUD_TTS_MODEL} unavailable or rate-limited. Falling back to browser speech synthesis.`
      });
    }

    const audioArrayBuffer = await openRouterRes.arrayBuffer();
    const audioBase64 = Buffer.from(audioArrayBuffer).toString("base64");

    return res.status(200).json({
      success: true,
      audioBase64,
      mimeType: "audio/mp3",
      model: READ_ALOUD_TTS_MODEL
    });
  } catch (err: any) {
    console.warn(`[Read Aloud TTS Engine Error]:`, err?.message || err);
    return res.status(200).json({
      success: false,
      fallback: true,
      model: READ_ALOUD_TTS_MODEL,
      message: `Speech synthesis falling back to browser voice.`
    });
  }
}
