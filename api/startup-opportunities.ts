import { 
  getStartupOpportunities, 
  saveStartupOpportunity, 
  deleteStartupOpportunity 
} from "../server/supabaseDb.ts";

export default async function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  try {
    if (req.method === "GET") {
      const category = (req.query?.category as string) || undefined;
      const query = (req.query?.search as string) || (req.query?.q as string) || undefined;

      const opportunities = await getStartupOpportunities({ category, query });
      return res.status(200).json({
        success: true,
        opportunities: opportunities || [],
        count: opportunities?.length || 0,
        source: "supabase_cloud_database"
      });
    }

    if (req.method === "POST") {
      const opp = req.body?.opportunity || req.body;
      if (!opp || !opp.title) {
        return res.status(400).json({ success: false, error: "Opportunity title is required." });
      }
      const result = await saveStartupOpportunity(opp);
      return res.json({ success: true, opportunity: result.opportunity });
    }

    if (req.method === "PUT") {
      const id = req.query?.id || req.body?.id;
      const data = req.body?.opportunity || req.body;
      const opp = { ...data, id };
      const result = await saveStartupOpportunity(opp);
      return res.json({ success: true, opportunity: result.opportunity });
    }

    if (req.method === "DELETE") {
      const id = req.query?.id || req.body?.id;
      if (!id) {
        return res.status(400).json({ success: false, error: "Opportunity ID is required." });
      }
      const result = await deleteStartupOpportunity(String(id));
      return res.json(result);
    }

    return res.status(405).json({ success: false, error: "Method not allowed" });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || "Internal serverless error" });
  }
}
