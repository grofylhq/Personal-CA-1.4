import { getActiveGeminiKey } from "../server/aiUtils.ts";
import { GoogleGenAI } from "@google/genai";

export default async function handler(req: any, res: any) {
  const origin = req.headers?.origin;
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else {
    res.setHeader("Access-Control-Allow-Origin", "*");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ success: false, error: "Method not allowed" });

  try {
    const { base64Audio, mimeType } = req.body || {};
    if (!base64Audio) {
      return res.status(400).json({ success: false, error: "Audio data is required" });
    }

    const authHeader = req.headers?.authorization;
    const apiKeyFromHeader = authHeader && typeof authHeader === "string" && authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : undefined;
    const clientKey = (apiKeyFromHeader || req.body?.apiKey || "").trim();

    const geminiKey = getActiveGeminiKey(clientKey);
    if (!geminiKey) {
      return res.status(200).json({ success: true, text: "", notice: "Speech audio accepted. Web Speech API fallback active." });
    }

    const ai = new GoogleGenAI({
      apiKey: geminiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    const cleanBase64 = base64Audio.replace(/^data:[^;]+;base64,/, "");

    let transcribedText = "";
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-transcribe",
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType: mimeType || "audio/webm",
                  data: cleanBase64
                }
              },
              {
                text: "Please transcribe the following speech audio into plain text. Return ONLY the transcribed words with natural punctuation. Do not add quotes, markdown formatting, greetings, or extra explanations."
              }
            ]
          }
        ]
      });
      transcribedText = response.text?.trim() || "";
    } catch (modelErr) {
      // Fallback to gemini-3.8-flash
      const fallbackResponse = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType: mimeType || "audio/webm",
                  data: cleanBase64
                }
              },
              {
                text: "Please transcribe the following audio recording into plain text. Return ONLY the exact transcribed speech text."
              }
            ]
          }
        ]
      });
      transcribedText = fallbackResponse.text?.trim() || "";
    }

    return res.status(200).json({ success: true, text: transcribedText });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to transcribe audio" });
  }
}
