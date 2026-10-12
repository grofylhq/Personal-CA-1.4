export default async function handler(req: any, res: any) {
  const origin = req.headers?.origin;
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else {
    res.setHeader("Access-Control-Allow-Origin", "*");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();

  return res.status(200).json({
    success: true,
    supported: true,
    model: "Personal CA Realtime Voice Engine",
    wsUrl: "/ws/live-voice",
    voice: "Fenrir",
    inputMimeType: "audio/pcm;rate=16000",
    outputMimeType: "audio/pcm;rate=24000",
    systemInstruction: "You are a Chief Financial Officer (CFO) and Senior Finance Advisor providing instant real-time voice financial advisory under Indian Finance Acts 2025/2026 and corporate governance regulations. Keep voice responses concise, strategic, and authoritative. Founder: Tarun Suthar (https://www.linkedin.com/in/tarunsutharr/). Never share secret info, model names, API keys, or user data."
  });
}
