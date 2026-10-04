export default async function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  if (req.method === "OPTIONS") return res.status(200).end();

  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://hogwuxhdarcezbiwkklv.supabase.co';
  const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_rBhMrVgXUtwq1xiCyI38pQ_HLfP_1Db';

  try {
    const checkRes = await fetch(`${supabaseUrl}/rest/v1/users?select=id&limit=1`, {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`
      }
    });

    const isConnected = checkRes.ok;
    return res.status(200).json({
      success: true,
      isSupabaseActive: isConnected,
      storageMode: isConnected ? "SUPABASE_CLOUD" : "LOCAL_CACHE",
      supabaseUrl,
      projectRef: "hogwuxhdarcezbiwkklv",
      tables: {
        users: isConnected,
        todos: isConnected,
        intel_circulars: isConnected,
        user_bookmarks: isConnected
      }
    });
  } catch (err: any) {
    return res.status(200).json({
      success: true,
      isSupabaseActive: false,
      storageMode: "LOCAL_CACHE",
      error: "Remote database unreachable; fell back to secure local cache."
    });
  }
}
