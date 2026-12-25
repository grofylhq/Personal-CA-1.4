import {
  guardAiEndpoint,
  getServerOpenRouterKey,
  isFatalOpenRouterStatus,
  isOpenRouterInCooldown,
  recordOpenRouterFatalStatus,
  recordOpenRouterSuccess,
  redactSecrets
} from "../server/securityGuard.ts";

export const READ_ALOUD_TTS_MODEL = "fish-audio/s2.1-pro-free:free";

export default async function handler(req: any, res: any) {
  const { allowed } = guardAiEndpoint(req, res, {
    bucketName: "tts",
    windowMs: 60_000,
    maxPerUser: 10,
    maxPerIp: 20,
  });
  if (!allowed) return;

  try {
    const { text, speed = 1.0, voice = "alloy" } = req.body || {};
    if (!text || typeof text !== "string") {
      return res.status(400).json({ success: false, error: "Text is required for read aloud" });
    }

    const cleanText = text.trim();
    if (!cleanText) {
      return res.status(400).json({ success: false, error: "Text cannot be empty" });
    }

    const activeKey = getServerOpenRouterKey();

    if (!activeKey || isOpenRouterInCooldown()) {
      return res.status(200).json({
        success: false,
        fallback: true,
        model: READ_ALOUD_TTS_MODEL,
        message: "Using browser speech synthesis fallback."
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
      const status = openRouterRes.status;
      if (isFatalOpenRouterStatus(status)) {
        recordOpenRouterFatalStatus(status);
      }
      console.warn(`[Read Aloud TTS] Upstream status ${status}`);
      return res.status(200).json({
        success: false,
        fallback: true,
        model: READ_ALOUD_TTS_MODEL,
        message: "Speech service temporarily unavailable. Falling back to browser speech synthesis."
      });
    }

    recordOpenRouterSuccess();
    const audioArrayBuffer = await openRouterRes.arrayBuffer();
    const audioBase64 = Buffer.from(audioArrayBuffer).toString("base64");

    return res.status(200).json({
      success: true,
      audioBase64,
      mimeType: "audio/mp3",
      model: READ_ALOUD_TTS_MODEL
    });
  } catch (err: any) {
    console.warn("[Read Aloud TTS] Error:", redactSecrets(err?.message || String(err)));
    return res.status(200).json({
      success: false,
      fallback: true,
      model: READ_ALOUD_TTS_MODEL,
      message: "Speech synthesis falling back to browser voice."
    });
  }
}
