import { 
  authenticateUserWithSupabase, 
  registerUserWithSupabase, 
  resetUserPasswordInSupabase 
} from "../server/supabaseDb.ts";

export default async function handler(req: any, res: any) {
  // CORS & Security Headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  const url = req.url || "";
  const action = req.query?.action || (
    url.includes("register") ? "register" :
    url.includes("reset") ? "reset-password" : "login"
  );

  const { email, password, newPassword, name } = req.body || {};

  try {
    if (action === "register") {
      if (!email || !password) {
        return res.status(400).json({ success: false, error: "Email and access key are required." });
      }
      const result = await registerUserWithSupabase(String(email), String(password), String(name || ""));
      return res.status(result.success ? 200 : 400).json(result);
    } 
    
    if (action === "reset-password") {
      const targetPass = newPassword || password;
      if (!email || !targetPass) {
        return res.status(400).json({ success: false, error: "Email and new access key are required." });
      }
      const result = await resetUserPasswordInSupabase(String(email), String(targetPass));
      return res.status(result.success ? 200 : 400).json(result);
    }

    // Default: Login
    if (!email || !password) {
      return res.status(400).json({ success: false, error: "Email and access key are required." });
    }
    const result = await authenticateUserWithSupabase(String(email), String(password));
    return res.status(result.success ? 200 : 401).json(result);
  } catch (err: any) {
    return res.status(500).json({ 
      success: false, 
      error: err?.message || "Internal authentication error" 
    });
  }
}
