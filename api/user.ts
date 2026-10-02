import { 
  getUserFromSupabase, 
  syncUserToSupabase, 
  saveSingleChatSession,
  deleteChatSessionFromDb
} from "../server/supabaseDb.ts";

export default async function handler(req: any, res: any) {
  // CORS & Security Headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const url = req.url || "";
  const action = req.query?.action || (
    url.includes("chat-session") ? "chat-session" :
    url.includes("sync") ? "sync" : "data"
  );

  try {
    // 1. Fetch User Data
    if (action === "data" || req.method === "GET") {
      const identifier = ((req.query?.id || req.query?.email || "") as string).trim().slice(0, 255);
      if (!identifier) {
        return res.status(400).json({ success: false, error: "Missing required query parameter: id or email" });
      }
      const userData = await getUserFromSupabase(identifier);
      if (!userData) {
        return res.status(404).json({ success: false, error: "User not found in Supabase" });
      }
      return res.status(200).json({ success: true, user: userData });
    }

    // 2. Sync Full User State
    if (action === "sync") {
      const { id, email, name, profile } = req.body || {};
      if (!id && !email) {
        return res.status(400).json({ success: false, error: "Missing required user ID or email" });
      }
      const safeUserId = typeof id === "string" ? id.slice(0, 128) : `user-${Date.now()}`;
      const safeEmail = typeof email === "string" ? email.trim().slice(0, 255) : (profile?.email || "");
      const safeName = typeof name === "string" ? name.trim().slice(0, 120) : (profile?.name || "CA Client");

      const result = await syncUserToSupabase({
        id: safeUserId,
        email: safeEmail,
        name: safeName,
        profile: profile && typeof profile === "object" ? profile : {}
      });
      return res.status(result.success ? 200 : 500).json(result);
    }

    // 3. Single Chat Session (Save / Delete)
    if (action === "chat-session") {
      if (req.method === "DELETE") {
        const sessionId = String(req.query?.id || req.body?.id || "").slice(0, 128);
        if (!sessionId) {
          return res.status(400).json({ success: false, error: "Invalid session ID." });
        }
        const result = await deleteChatSessionFromDb(sessionId);
        return res.status(result.success ? 200 : 500).json(result);
      }

      // POST: Save
      const { userId, email, session } = req.body || {};
      if (!userId || !session?.id) {
        return res.status(400).json({ success: false, error: "Missing userId or session.id" });
      }
      const safeUserId = String(userId).slice(0, 128);
      const safeEmail = typeof email === "string" ? email.trim().slice(0, 255) : "";
      const result = await saveSingleChatSession(safeUserId, safeEmail, session);
      return res.status(result.success ? 200 : 500).json(result);
    }

    return res.status(405).json({ success: false, error: "Method not allowed" });
  } catch (err: any) {
    return res.status(500).json({ 
      success: false, 
      error: err?.message || "Internal user handler error" 
    });
  }
}
