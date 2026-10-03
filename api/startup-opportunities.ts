import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://hogwuxhdarcezbiwkklv.supabase.co';
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_rBhMrVgXUtwq1xiCyI38pQ_HLfP_1Db';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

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
      const search = (req.query?.search as string) || (req.query?.q as string) || undefined;

      let query = supabase.from('startup_opportunities').select('*').order('updated_at', { ascending: false });
      if (category && category !== 'All' && category !== 'all') {
        query = query.eq('category', category);
      }
      if (search) {
        query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%,sector.ilike.%${search}%`);
      }

      const { data, error } = await query;
      return res.status(200).json({
        success: true,
        opportunities: (error || !data) ? [] : data,
        count: (error || !data) ? 0 : data.length,
        source: "supabase_cloud_database"
      });
    }

    if (req.method === "POST") {
      const opp = req.body?.opportunity || req.body;
      if (!opp || !opp.title) {
        return res.status(400).json({ success: false, error: "Opportunity title is required." });
      }
      const record = {
        ...opp,
        id: opp.id || `opp-${Date.now()}`,
        updated_at: new Date().toISOString()
      };
      await supabase.from('startup_opportunities').upsert(record);
      return res.status(200).json({ success: true, opportunity: record });
    }

    if (req.method === "PUT") {
      const id = req.query?.id || req.body?.id;
      const data = req.body?.opportunity || req.body;
      const record = { ...data, id, updated_at: new Date().toISOString() };
      await supabase.from('startup_opportunities').upsert(record);
      return res.status(200).json({ success: true, opportunity: record });
    }

    if (req.method === "DELETE") {
      const id = req.query?.id || req.body?.id;
      if (!id) {
        return res.status(400).json({ success: false, error: "Opportunity ID is required." });
      }
      await supabase.from('startup_opportunities').delete().eq('id', String(id));
      return res.status(200).json({ success: true, message: "Deleted" });
    }

    return res.status(405).json({ success: false, error: "Method not allowed" });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || "Internal serverless error" });
  }
}
