import { getActiveGeminiKey, getActiveOpenRouterKey, DEFAULT_OPENROUTER_MODELS } from "../server/aiUtils.ts";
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
    const { prompt, profile, preset } = req.body || {};
    const rawPrompt = typeof prompt === 'string' ? prompt.trim() : "";
    if (!rawPrompt) {
      return res.status(400).json({ success: false, error: "Prompt is required" });
    }

    const generateLocalCFOOptimizedPrompt = (text: string) => {
      const lower = text.toLowerCase();
      if (lower.includes("269ss") || lower.includes("269t") || lower.includes("cash loan") || lower.includes("cash deposit")) {
        return `As my Chief Financial Officer and Senior Finance Advisor, provide a comprehensive analysis of the statutory restrictions under Section 269SS and Section 269T of the Income Tax Act, 1961 regarding cash loans, deposits, and specified advances exceeding ₹20,000. Detail the 100% penalty implications under Section 271D and Section 271E, adjudicating authority jurisdiction under Sec 271D(2), judicially recognized 'reasonable cause' grounds under Section 273B, and Clause 31(a) Tax Audit (Form 3CD) reporting disclosures.`;
      }
      if (lower.includes("43b") || lower.includes("msme") || lower.includes("vendor") || lower.includes("15 days") || lower.includes("45 days")) {
        return `From an executive CFO perspective, evaluate the operational and balance sheet impact of Section 43B(h) of the Income Tax Act, 1961 in conjunction with Sections 15 and 16 of the MSMED Act, 2006. Detail the mandatory 15-day and 45-day payment timelines for micro and small enterprises, tax add-back mechanics on delayed settlements, compound penal interest liability at 3x RBI bank rate, and accounting disclosure requirements in Form 3CD Clause 22.`;
      }
      if (lower.includes("gst") || lower.includes("itc") || lower.includes("gstr") || lower.includes("rcm")) {
        return `As my Chief Financial Officer and Senior Finance Advisor, provide an executive advisory on our GST compliance: audit Input Tax Credit (ITC) eligibility under Section 16, verify non-eligibility under Section 17(5) blocked credits, evaluate Form GSTR-1A vs GSTR-3B reconciliation procedures, and outline Reverse Charge Mechanism (RCM) liabilities u/s 9(3) alongside Section 128A statutory amnesty relief.`;
      }
      if (lower.includes("tax") || lower.includes("salary") || lower.includes("115bac") || lower.includes("slab") || lower.includes("regime")) {
        return `Acting as my CFO and Senior Finance Advisor, model a comparative executive tax breakdown between the Default New Tax Regime (Section 115BAC) and Old Tax Regime for AY 2026-27 (FY 2025-26). Include the ₹75,000 standard deduction u/s 16(ia), Section 87A rebate mechanics up to ₹7 Lakhs net taxable income, employer NPS deductions u/s 80CCD(2), and recommend salary restructuring strategies to maximize net take-home liquidity.`;
      }
      if (lower.includes("runway") || lower.includes("burn") || lower.includes("startup") || lower.includes("fundrais") || lower.includes("valuation")) {
        return `As Chief Financial Officer, evaluate our financial health, cash runway, and capital structure: model monthly net burn rate, identify working capital optimization levers across the Cash Conversion Cycle (DSO/DIO/DPO), assess equity dilution vs venture debt financing options, and verify tax holiday compliance under Section 80-IAC (DPIIT startup exemption).`;
      }
      if (lower.includes("capital gain") || lower.includes("shares") || lower.includes("equity") || lower.includes("property") || lower.includes("mutual fund")) {
        return `As my CFO and Senior Finance Advisor, analyze the capital gains tax implications under the prevailing Finance Act provisions: contrast 12.5% Long-Term Capital Gains (LTCG u/s 112A with ₹1.25L statutory exemption) against 20% Short-Term Capital Gains (STCG u/s 111A), explain the withdrawal of indexation on post-2024 real estate acquisitions, and structure tax-sheltering strategies under Sections 54, 54EC, and 54F.`;
      }
      return `Acting as our Chief Financial Officer (CFO) and Senior Finance Advisor, provide an authoritative, highly structured strategic analysis and compliance roadmap for: "${text}". Please cite prevailing Indian statutes (Income Tax Act 1961, Companies Act 2013, GST Acts, Finance Acts), calculate quantified financial impacts, outline potential balance sheet risks, and deliver concrete CFO action items.`;
    };

    const authHeader = req.headers?.authorization;
    const apiKeyFromHeader = authHeader && typeof authHeader === "string" && authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : undefined;
    const clientKey = (apiKeyFromHeader || req.body?.apiKey || "").trim();

    const openRouterKey = getActiveOpenRouterKey(clientKey);
    if (openRouterKey) {
      for (const model of DEFAULT_OPENROUTER_MODELS) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 12000);

          const orRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${openRouterKey}`,
              "Content-Type": "application/json",
              "HTTP-Referer": "https://personal-ca-app.vercel.app",
              "X-Title": "Personal Senior CA Platform"
            },
            body: JSON.stringify({
              model,
              messages: [
                { role: "system", content: "You are an elite Chief Financial Officer prompt optimizer. Transform the user's query into an executive CFO prompt under Indian statutory finance/tax/corporate laws. Return ONLY the optimized prompt text without conversational preamble or markdown code blocks." },
                { role: "user", content: `Query: "${rawPrompt}"` }
              ],
              max_tokens: 500,
              temperature: 0.2
            }),
            signal: controller.signal
          });

          clearTimeout(timeoutId);

          if (orRes.ok) {
            const data: any = await orRes.json();
            const refined = (data.choices?.[0]?.message?.content || "").trim().replace(/^["']|["']$/g, '');
            if (refined && refined.length > 20) {
              return res.status(200).json({ success: true, optimizedPrompt: refined });
            }
          }
        } catch (e) {}
      }
    }

    const geminiKey = getActiveGeminiKey(clientKey);
    if (geminiKey) {
      try {
        const ai = new GoogleGenAI({
          apiKey: geminiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });
        const systemPrompt = `You are an elite Chief Financial Officer (CFO) and Senior Corporate Finance Advisory prompt engineer. 
Your task is to transform a user's rough or informal financial/statutory query into an executive-level, high-precision CFO advisory prompt.
Requirements:
1. Frame the query from the perspective of an executive consulting their Chief Financial Officer & Senior Finance Advisor.
2. Incorporate precise statutory references (Income Tax Act 1961, Companies Act 2013, CGST Act, FEMA, prevailing Finance Acts 2025/2026) where applicable.
3. Request structured financial modeling, statutory citations, quantified impact, and executive action playbooks.
4. Output ONLY the optimized prompt text. Do NOT add conversational preamble, quotes, or explanations.`;

        const response = await ai.models.generateContent({
          model: "gemini-3.8-flash",
          contents: [
            { role: "user", parts: [{ text: `${systemPrompt}\n\nTransform this query for our CFO/Finance Advisor:\n"${rawPrompt}"` }] }
          ],
          config: { temperature: 0.2 }
        });

        const refined = (response.text || "").trim().replace(/^["']|["']$/g, '');
        if (refined && refined.length > 20 && !refined.toLowerCase().includes("sorry")) {
          return res.status(200).json({ success: true, optimizedPrompt: refined });
        }
      } catch (e) {}
    }

    const fallbackOptimized = generateLocalCFOOptimizedPrompt(rawPrompt);
    return res.status(200).json({ success: true, optimizedPrompt: fallbackOptimized });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to optimize prompt" });
  }
}
