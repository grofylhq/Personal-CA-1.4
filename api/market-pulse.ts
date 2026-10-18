import { fetchLiveMarketPulse } from "../server/tregService";

export default async function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Content-Type", "application/json");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  try {
    const category = (req.query?.category || req.body?.category || "all") as string;
    const refresh =
      req.query?.refresh === "true" ||
      req.query?.refresh === "1" ||
      Boolean(req.body?.refresh);

    const pulse = await fetchLiveMarketPulse(category, refresh);

    return res.status(200).json({
      success: true,
      items: pulse.items,
      cacheHit: pulse.cacheHit,
      source: pulse.source,
      benchmarks: {
        rbiRepoRate: "6.50%",
        cpiInflation: "4.85%",
        ltcgEquityRate: "12.5%",
        stcgEquityRate: "20.0%",
        ltcgExemption: "₹1.25L",
        ciiCurrentFY: "388 (FY 26-27)"
      },
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: err?.message || "Failed to fetch live market pulse"
    });
  }
}
