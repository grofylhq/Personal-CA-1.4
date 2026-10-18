import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://hogwuxhdarcezbiwkklv.supabase.co';
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_rBhMrVgXUtwq1xiCyI38pQ_HLfP_1Db';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

function safeFilterValue(val: any): string {
  return String(val || '').replace(/[^a-zA-Z0-9@._-]/g, '').slice(0, 100);
}

function sanitizeObject(obj: any): any {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject);
  }
  const clean: any = Object.create(null);
  for (const [key, value] of Object.entries(obj)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      continue;
    }
    clean[key] = (typeof value === 'object' && value !== null) ? sanitizeObject(value) : value;
  }
  return { ...clean };
}

async function getUserDirect(identifier: string) {
  if (!identifier) return null;
  const clean = identifier.toLowerCase().trim();
  try {
    let query = supabase.from('users').select('*');
    if (clean.includes('@')) {
      query = query.eq('email', safeFilterValue(clean));
    } else {
      query = query.eq('id', safeFilterValue(identifier.trim()));
    }

    const { data: user, error } = await query.maybeSingle();
    if (error || !user) return null;

    const profile = user.profile || {};

    try {
      const safeUid = safeFilterValue(user.id);
      const safeUemail = safeFilterValue(user.email || clean);
      let sessionQuery = supabase.from('chat_sessions').select('*');
      if (safeUid && safeUemail) {
        sessionQuery = sessionQuery.or(`user_id.eq.${safeUid},user_email.eq.${safeUemail}`);
      } else if (safeUid) {
        sessionQuery = sessionQuery.eq('user_id', safeUid);
      } else if (safeUemail) {
        sessionQuery = sessionQuery.eq('user_email', safeUemail);
      }
      const { data: sessions } = await sessionQuery.order('updated_at', { ascending: false });

      const sessionMap = new Map<string, any>();

      if (Array.isArray(profile.chatSessions)) {
        for (const s of profile.chatSessions) {
          if (s && s.id) {
            sessionMap.set(String(s.id), {
              ...s,
              id: String(s.id),
              messages: Array.isArray(s.messages) ? s.messages : []
            });
          }
        }
      }

      if (sessions && Array.isArray(sessions)) {
        for (const s of sessions) {
          if (s && s.id) {
            const sid = String(s.id);
            const existing = sessionMap.get(sid);
            const existingCount = existing?.messages?.length || 0;
            const newCount = Array.isArray(s.messages) ? s.messages.length : 0;
            if (!existing || newCount >= existingCount) {
              sessionMap.set(sid, {
                id: sid,
                title: s.title || existing?.title || 'Consultation',
                category: s.category || existing?.category || 'General',
                messages: Array.isArray(s.messages) ? s.messages : (existing?.messages || []),
                folderId: s.folder_id || existing?.folderId,
                createdAt: s.created_at || existing?.createdAt,
                lastUpdated: s.updated_at || existing?.lastUpdated
              });
            }
          }
        }
      }

      profile.chatSessions = Array.from(sessionMap.values()).sort(
        (a, b) => new Date(b.lastUpdated || b.createdAt || 0).getTime() - new Date(a.lastUpdated || a.createdAt || 0).getTime()
      );
    } catch (_) {}

    return {
      id: user.id,
      email: user.email || clean,
      name: user.name || profile.name || 'CA Client',
      passwordHash: 'secured_session',
      profile
    };
  } catch (err) {
    console.warn('[Direct User Query Error]', err);
    return null;
  }
}

export default async function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const url = req.url || "";
  const queryAction = typeof req.query?.action === "string" ? req.query.action : "";
  const action = queryAction || (
    url.includes("signed-in-users") ? "signed-in-users" :
    url.includes("chat-session") ? "chat-session" :
    url.includes("draft") ? "draft" :
    url.includes("sync") ? "sync" : "data"
  );

  try {
    // 0. Public Community Signed-In Users Social Proof (Sanitized: no emails or raw user IDs exposed)
    if (action === "signed-in-users") {
      try {
        const { data: users, count } = await supabase
          .from('users')
          .select('name, email, profile, updated_at', { count: 'exact' })
          .order('updated_at', { ascending: false })
          .limit(20);

        const realUsers = (users || [])
          .map((u: any) => {
            const avatar = u.profile?.avatarUrl || u.profile?.picture || '';
            const name = u.name || u.profile?.name || (u.email ? u.email.split('@')[0] : 'Member');
            let role = u.profile?.designation || 'CA & Finance Executive';
            if (name.toLowerCase().includes('tarun') || (u.email && u.email.toLowerCase().includes('tarunsuthar'))) {
              role = 'Founder and CEO';
            }
            return {
              name,
              avatarUrl: avatar,
              role
            };
          })
          .filter((u: any) => Boolean(u.avatarUrl));

        return res.status(200).json({
          success: true,
          users: realUsers,
          totalCount: count || (users ? users.length : 0)
        });
      } catch (err: any) {
        return res.status(200).json({
          success: false,
          users: [],
          totalCount: 0
        });
      }
    }

    // 1. Fetch User Data
    if (action === "data" || req.method === "GET") {
      const identifier = ((req.query?.id || req.query?.email || "") as string).trim().slice(0, 255);
      if (!identifier) {
        return res.status(400).json({ success: false, error: "Missing required query parameter: id or email" });
      }
      const userData = await getUserDirect(identifier);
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
      const safeUserId = typeof id === "string" ? safeFilterValue(id) : `user-${Date.now()}`;
      const safeEmail = typeof email === "string" ? safeFilterValue(email.trim()) : (profile?.email ? safeFilterValue(profile.email) : "");
      const safeName = typeof name === "string" ? name.trim().slice(0, 120) : (profile?.name || "CA Client");
      const safeProfile = sanitizeObject(profile && typeof profile === "object" ? profile : {});
      const now = new Date().toISOString();

      // Upsert to users table
      const { error: upsertErr } = await supabase.from('users').upsert({
        id: safeUserId,
        email: safeEmail,
        name: safeName,
        profile: safeProfile,
        updated_at: now
      });

      if (upsertErr) {
        console.warn('[User Sync Upsert Notice]', upsertErr.message);
      }

      // Sync chat sessions
      if (Array.isArray(safeProfile.chatSessions) && safeProfile.chatSessions.length > 0) {
        try {
          const records = safeProfile.chatSessions.map((s: any) => ({
            id: String(s.id),
            user_id: safeUserId,
            user_email: safeEmail,
            title: s.title || 'Consultation',
            category: s.category || 'General',
            messages: s.messages || [],
            folder_id: s.folderId || null,
            created_at: s.createdAt || now,
            updated_at: s.lastUpdated || now
          }));
          await supabase.from('chat_sessions').upsert(records);
        } catch (_) {}
      }

      return res.status(200).json({ success: true, message: "User state synchronized successfully." });
    }

    // 3. Single Chat Session (Save / Delete)
    if (action === "chat-session") {
      if (req.method === "DELETE") {
        const sessionId = safeFilterValue(req.query?.id || req.body?.id || "");
        if (!sessionId) {
          return res.status(400).json({ success: false, error: "Invalid session ID." });
        }
        await supabase.from('chat_sessions').delete().eq('id', sessionId);
        return res.status(200).json({ success: true, message: "Session deleted." });
      }

      // POST: Save
      const { userId, email, session } = req.body || {};
      if (!userId || !session?.id) {
        return res.status(400).json({ success: false, error: "Missing userId or session.id" });
      }
      const now = new Date().toISOString();
      const safeUserId = safeFilterValue(userId);
      const safeEmail = typeof email === "string" ? safeFilterValue(email.trim()) : "";

      await supabase.from('chat_sessions').upsert({
        id: safeFilterValue(session.id),
        user_id: safeUserId,
        user_email: safeEmail,
        title: session.title || 'Consultation',
        category: session.category || 'General',
        messages: sanitizeObject(session.messages || []),
        folder_id: session.folderId || null,
        created_at: session.createdAt || now,
        updated_at: session.lastUpdated || now
      });

      return res.status(200).json({ success: true, message: "Session saved." });
    }

    // 4. Single Draft Document Save
    if (action === "draft" && req.method === "POST") {
      const { userId, email, draft } = req.body || {};
      if (!userId || !draft?.id) {
        return res.status(400).json({ success: false, error: "Missing userId or draft.id" });
      }
      const now = new Date().toISOString();
      const safeUserId = safeFilterValue(userId);
      const safeEmail = typeof email === "string" ? safeFilterValue(email.trim()) : "";

      await supabase.from('draft_documents').upsert({
        id: safeFilterValue(draft.id),
        user_id: safeUserId,
        user_email: safeEmail,
        title: String(draft.title || 'Statutory Draft').slice(0, 255),
        type: String(draft.type || 'Legal').slice(0, 64),
        content: String(draft.content || ''),
        history: sanitizeObject(draft.history || []),
        updated_at: now
      });

      return res.status(200).json({ success: true, message: "Draft saved." });
    }

    return res.status(405).json({ success: false, error: `Method ${req.method} not allowed` });
  } catch (err: any) {
    console.error('[API User Handler Error]', err);
    return res.status(500).json({ 
      success: false, 
      error: "Internal user handler error" 
    });
  }
}
