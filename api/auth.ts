import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {
  issueSessionToken,
  setSessionCookie,
  clearSessionCookie,
  applyStrictCors
} from '../server/securityGuard.ts';

function readEnvKey(key: string): string {
  if (process.env[key]) return process.env[key]!.trim();
  try {
    for (const f of ['.env.local', '.env']) {
      const p = path.resolve(process.cwd(), f);
      if (fs.existsSync(p)) {
        const content = fs.readFileSync(p, 'utf-8');
        const match = content.match(new RegExp(`^${key}=(.*)$`, 'm'));
        if (match && match[1]) {
          const val = match[1].trim().replace(/^['"](.*)['"]$/, '$1');
          if (val) return val;
        }
      }
    }
  } catch (_) {}
  return '';
}

// --- Supabase Client (Self-contained, zero external local imports) ---
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://hogwuxhdarcezbiwkklv.supabase.co';
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_rBhMrVgXUtwq1xiCyI38pQ_HLfP_1Db';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

function isValidEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  const clean = email.trim();
  return clean.length <= 254 && EMAIL_REGEX.test(clean);
}

function safeFilterValue(val: any): string {
  return String(val || '').replace(/[^a-zA-Z0-9@._-]/g, '').slice(0, 100);
}

const SALT = "pca_v2_core_salt_738491";
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password + SALT).digest('hex');
}

// --- Auth0 Config Helper ---
const getAuth0Config = () => {
  const domain = (process.env.AUTH0_DOMAIN || process.env.VITE_AUTH0_DOMAIN || process.env.AUTH0_ISSUER_BASE_URL || readEnvKey('AUTH0_DOMAIN') || "personalca.us.auth0.com").trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
  const clientId = (process.env.AUTH0_CLIENT_ID || process.env.VITE_AUTH0_CLIENT_ID || readEnvKey('AUTH0_CLIENT_ID') || "g37VNN8COisGhHkby3loAPmkNYUOTUGU").trim();
  const clientSecret = (process.env.AUTH0_CLIENT_SECRET || process.env.AUTH0_SECRET || readEnvKey('AUTH0_CLIENT_SECRET') || readEnvKey('AUTH0_SECRET')).trim();
  const audience = (process.env.AUTH0_AUDIENCE || readEnvKey('AUTH0_AUDIENCE')).trim();
  return {
    domain,
    clientId,
    clientSecret,
    audience,
    configured: Boolean(domain && clientId)
  };
};

const pkceSessions = new Map<string, { verifier: string; redirectUri: string; createdAt: number }>();

// --- Profile Defaults Helper ---
function createInitialProfile(id: string, email: string, name: string, avatarUrl = '') {
  return {
    id,
    email,
    name,
    phoneNumber: '',
    designation: 'Strategic Assessee',
    companyName: '',
    businessAddress: '',
    industryType: '',
    avatarUrl,
    monthlyIncome: 0,
    monthlyExpenses: 0,
    assets: { cash: 0, equity: 0, realEstate: 0, emergencyFund: 0, gold: 0, mutualFunds: 0, bonds: 0, crypto: 0, epf_ppf: 0 },
    liabilities: { homeLoan: 0, personalLoan: 0, creditCard: 0, autoLoan: 0, educationLoan: 0, businessLoan: 0 },
    transactions: [],
    riskAppetite: 'Moderate',
    goals: [],
    investmentPreferences: [],
    complianceTracks: ['Income Tax', 'GST'],
    documents: [],
    drafts: [],
    linkedAccounts: [],
    chatFolders: [],
    chatSessions: [],
    currentSessionId: null,
    memoryBank: [],
    vault: [],
    preferredModel: 'openrouter/free',
    subscription: { tier: 'free', messageCount: 0 }
  };
}

// --- Direct User Retrieval Helper ---
async function getUserDirect(identifier: string) {
  if (!identifier) return null;
  const clean = identifier.toLowerCase().trim();
  try {
    let query = supabase.from('users').select('*');
    if (clean.includes('@')) {
      query = query.eq('email', clean);
    } else {
      query = query.eq('id', identifier.trim());
    }

    const { data: user, error } = await query.maybeSingle();
    if (error || !user) return null;

    const profile = user.profile || {};

    // Pull and merge chat sessions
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

// --- Auth0 User Sync Helper ---
async function syncAuth0User(params: { email: string; name?: string; avatarUrl?: string; auth0Sub?: string }) {
  const cleanEmail = (params.email || '').toLowerCase().trim();
  const cleanName = (params.name || '').trim() || cleanEmail.split('@')[0] || 'CA Client';
  const avatarUrl = params.avatarUrl || '';

  if (!isValidEmail(cleanEmail)) {
    return { success: false, error: 'Valid email address is required.' };
  }

  try {
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (existingUser) {
      const existingProfile = existingUser.profile || {};
      const updatedProfile = {
        ...existingProfile,
        name: existingProfile.name || cleanName,
        avatarUrl: existingProfile.avatarUrl || avatarUrl,
        email: cleanEmail
      };

      await supabase
        .from('users')
        .update({
          name: existingUser.name || cleanName,
          profile: updatedProfile,
          updated_at: new Date().toISOString()
        })
        .eq('id', existingUser.id);

      const fullUser = await getUserDirect(existingUser.id);
      return { 
        success: true, 
        user: fullUser || { id: existingUser.id, email: cleanEmail, name: cleanName, profile: updatedProfile } 
      };
    }

    const newUserId = crypto.randomUUID();
    const now = new Date().toISOString();
    const initialProfile = createInitialProfile(newUserId, cleanEmail, cleanName, avatarUrl);

    await supabase.from('users').upsert({
      id: newUserId,
      email: cleanEmail,
      name: cleanName,
      password_hash: hashPassword(params.auth0Sub || 'auth0_user_session'),
      profile: initialProfile,
      created_at: now,
      updated_at: now
    });

    const fullUser = await getUserDirect(newUserId);
    return {
      success: true,
      user: fullUser || {
        id: newUserId,
        email: cleanEmail,
        name: cleanName,
        profile: initialProfile
      }
    };
  } catch (err: any) {
    console.error('[Auth0 Sync Error]', err);
    return { success: false, error: err?.message || 'Failed to sync Auth0 user to database.' };
  }
}

// --- Google User Sync Helper ---
async function syncGoogleUser(params: { email: string; name?: string; avatarUrl?: string; googleSub?: string }) {
  const cleanEmail = (params.email || '').toLowerCase().trim();
  const cleanName = (params.name || '').trim() || cleanEmail.split('@')[0] || 'CA Client';
  const avatarUrl = params.avatarUrl || '';

  if (!isValidEmail(cleanEmail)) {
    return { success: false, error: 'Valid email address is required.' };
  }

  try {
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (existingUser) {
      const existingProfile = existingUser.profile || {};
      const updatedProfile = {
        ...existingProfile,
        name: existingProfile.name || cleanName,
        avatarUrl: existingProfile.avatarUrl || avatarUrl,
        email: cleanEmail
      };

      await supabase
        .from('users')
        .update({
          name: existingUser.name || cleanName,
          profile: updatedProfile,
          updated_at: new Date().toISOString()
        })
        .eq('id', existingUser.id);

      const fullUser = await getUserDirect(existingUser.id);
      return { 
        success: true, 
        user: fullUser || { id: existingUser.id, email: cleanEmail, name: cleanName, profile: updatedProfile } 
      };
    }

    const newUserId = crypto.randomUUID();
    const now = new Date().toISOString();
    const initialProfile = createInitialProfile(newUserId, cleanEmail, cleanName, avatarUrl);

    await supabase.from('users').upsert({
      id: newUserId,
      email: cleanEmail,
      name: cleanName,
      password_hash: hashPassword(params.googleSub || 'google_oauth_session'),
      profile: initialProfile,
      created_at: now,
      updated_at: now
    });

    const fullUser = await getUserDirect(newUserId);
    return {
      success: true,
      user: fullUser || {
        id: newUserId,
        email: cleanEmail,
        name: cleanName,
        profile: initialProfile
      }
    };
  } catch (err: any) {
    console.error('[Google Sync Error]', err);
    return { success: false, error: err?.message || 'Failed to sync Google user to database.' };
  }
}

// --- Credentials Login Helper ---
async function loginWithCredentials(email: string, pass: string) {
  const cleanEmail = (email || '').toLowerCase().trim();
  if (!isValidEmail(cleanEmail)) {
    return { success: false, error: 'Please enter a valid email address.' };
  }
  if (!pass) {
    return { success: false, error: 'Access key (password) is required.' };
  }

  const hashedPassword = hashPassword(pass);
  let authUserId: string | null = null;

  try {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: pass
    });
    if (!authError && authData?.user) {
      authUserId = authData.user.id;
    }
  } catch (_) {}

  let dbUser: any = null;
  try {
    const safeAid = safeFilterValue(authUserId);
    const safeEm = safeFilterValue(cleanEmail);
    let query = supabase.from('users').select('*');
    if (safeAid && safeEm) {
      query = query.or(`id.eq.${safeAid},email.eq.${safeEm}`);
    } else if (safeAid) {
      query = query.eq('id', safeAid);
    } else {
      query = query.eq('email', safeEm);
    }
    const { data } = await query.maybeSingle();
    if (data) dbUser = data;
  } catch (_) {}

  if (!dbUser && !authUserId) {
    return { success: false, error: 'No account found with this email. Please register first.' };
  }

  if (dbUser) {
    const isPasswordMatch = 
      authUserId !== null || 
      (Boolean(dbUser.password_hash) && dbUser.password_hash === hashedPassword) ||
      (Boolean(dbUser.passwordHash) && dbUser.passwordHash === hashedPassword);

    if (!isPasswordMatch) {
      return { success: false, error: 'Incorrect access key. Please verify your credentials or reset your key.' };
    }
  }

  const fullUser = await getUserDirect(dbUser ? dbUser.id : authUserId!);
  if (!fullUser) {
    return { success: false, error: 'Failed to retrieve user profile from database.' };
  }

  return { success: true, user: fullUser };
}

// --- Credentials Register Helper ---
async function registerWithCredentials(email: string, pass: string, name: string) {
  const cleanEmail = (email || '').toLowerCase().trim();
  const cleanName = (name || '').trim();

  if (!isValidEmail(cleanEmail)) {
    return { success: false, error: 'Please enter a valid email address.' };
  }
  if (!pass || pass.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters for security.' };
  }
  if (!cleanName) {
    return { success: false, error: 'Legal / Entity Name is required for registration.' };
  }

  const hashedPassword = hashPassword(pass);
  let authUserId: string = crypto.randomUUID();

  try {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: cleanEmail,
      password: pass,
      options: { data: { name: cleanName } }
    });
    if (authError && authError.message.toLowerCase().includes('already registered')) {
      return { success: false, error: 'An account with this email already exists. Please switch to Sign In.' };
    }
    if (authData?.user?.id) {
      authUserId = authData.user.id;
    }
  } catch (_) {}

  const initialProfile = createInitialProfile(authUserId, cleanEmail, cleanName);
  const now = new Date().toISOString();

  await supabase.from('users').upsert({
    id: authUserId,
    email: cleanEmail,
    name: cleanName,
    password_hash: hashedPassword,
    profile: initialProfile,
    created_at: now,
    updated_at: now
  });

  const fullUser = await getUserDirect(authUserId);
  return {
    success: true,
    user: fullUser || { id: authUserId, email: cleanEmail, name: cleanName, profile: initialProfile }
  };
}

// --- Credentials Password Reset Helper ---
async function resetPasswordWithCredentials(email: string, newPass: string) {
  const cleanEmail = (email || '').toLowerCase().trim();
  if (!isValidEmail(cleanEmail)) {
    return { success: false, error: 'Please enter a valid email address.' };
  }
  if (!newPass || newPass.length < 6) {
    return { success: false, error: 'Access key must be at least 6 characters for security.' };
  }

  const { data: dbUser } = await supabase
    .from('users')
    .select('*')
    .eq('email', cleanEmail)
    .maybeSingle();

  if (!dbUser) {
    return { success: false, error: 'No account found with this email. Please register first.' };
  }

  const hashedPassword = hashPassword(newPass);

  await supabase.from('users').update({
    password_hash: hashedPassword,
    updated_at: new Date().toISOString()
  }).eq('id', dbUser.id);

  const fullUser = await getUserDirect(dbUser.id);
  return { success: true, user: fullUser };
}

// ==============================================================================
// Serverless HTTP Handler for /api/auth
// ==============================================================================
export default async function handler(req: any, res: any) {
  const originOk = applyStrictCors(req, res, "GET,POST,OPTIONS");

  if (req.method === "OPTIONS") {
    return res.status(originOk ? 200 : 403).end();
  }

  if (!originOk) {
    return res.status(403).json({ success: false, error: "Cross-origin request blocked." });
  }

  try {
    const url = req.url || "";
    const queryAction = typeof req.query?.action === "string" ? req.query.action : "";

    const isLogout = queryAction.includes("logout") || url.includes("logout");
    const isGoogleConfig = queryAction.includes("google-config") || queryAction.includes("google/config") || url.includes("google/config");
    const isGoogle = !isGoogleConfig && (queryAction.includes("google") || url.includes("google"));
    const isAuth0Url = queryAction.includes("auth0/url") || queryAction.includes("auth0-url") || url.includes("auth0/url");
    const isAuth0Callback = queryAction.includes("callback") || url.includes("callback");
    const isAuth0Post = !isAuth0Url && !isAuth0Callback && (queryAction.includes("auth0") || url.includes("auth0"));
    const isRegister = queryAction.includes("register") || url.includes("register");
    const isReset = queryAction.includes("reset") || url.includes("reset");

    if (isLogout && req.method === "POST") {
      clearSessionCookie(res);
      return res.status(200).json({ success: true });
    }

    // 1. Google OAuth Config Discovery (GET)
    if (isGoogleConfig || (url.includes("google") && req.method === "GET")) {
      const clientId = (process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || "274217074714-64m8up8rh6br39upq91i1n2bmjifikhn.apps.googleusercontent.com").trim();
      return res.status(200).json({ success: true, clientId });
    }

    // 2. Google OAuth Authentication (POST)
    if (isGoogle && req.method === "POST") {
      const { idToken, code, redirectUri } = req.body || {};
      let email = '';
      let name = '';
      let avatarUrl = '';
      let googleSub = '';

      if (code) {
        const clientId = (process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || "274217074714-64m8up8rh6br39upq91i1n2bmjifikhn.apps.googleusercontent.com").trim();
        const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || "").trim();
        if (!clientSecret) {
          return res.status(400).json({
            success: false,
            error: "Google client secret is not configured on the server. Please authenticate using Google ID Token."
          });
        }
        const effectiveRedirect = redirectUri || (typeof req.headers.origin === 'string' ? req.headers.origin : 'https://personalca.vercel.app');

        const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            code: String(code),
            client_id: clientId,
            client_secret: clientSecret,
            redirect_uri: effectiveRedirect,
            grant_type: "authorization_code"
          })
        });

        const tokenData = await tokenRes.json().catch(() => ({}));
        if (!tokenRes.ok || !tokenData.access_token) {
          return res.status(400).json({ 
            success: false, 
            error: tokenData.error_description || tokenData.error || "Google authorization code exchange failed." 
          });
        }

        const userinfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${tokenData.access_token}` }
        });
        const userinfo = await userinfoRes.json().catch(() => ({}));
        if (userinfo.email) {
          email = userinfo.email;
          name = userinfo.name || userinfo.given_name || email.split('@')[0];
          avatarUrl = userinfo.picture || "";
          googleSub = userinfo.sub || "";
        }
      } else if (idToken) {
        const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(String(idToken))}`);
        const tokenInfo = await verifyRes.json().catch(() => ({}));
        if (!verifyRes.ok || !tokenInfo.email) {
          return res.status(401).json({ 
            success: false, 
            error: tokenInfo.error_description || "Invalid Google authorization token." 
          });
        }
        email = tokenInfo.email;
        name = tokenInfo.name || tokenInfo.given_name || email.split('@')[0];
        avatarUrl = tokenInfo.picture || "";
        googleSub = tokenInfo.sub || "";
      } else {
        return res.status(400).json({ success: false, error: "Google authorization token or code is required." });
      }

      const result = await syncGoogleUser({ email, name, avatarUrl, googleSub });
      if (result.success && result.user) {
        const token = issueSessionToken(result.user);
        if (token) setSessionCookie(res, token);
        return res.status(200).json({ ...result, ...(token ? { sessionToken: token } : {}) });
      }
      return res.status(400).json(result);
    }

    // 3. Auth0 URL Discovery (GET)
    if (isAuth0Url || (isAuth0Post && req.method === "GET")) {
      const config = getAuth0Config();
      const host = typeof req.headers.host === 'string' ? req.headers.host : 'localhost:3000';
      const protocol = req.headers['x-forwarded-proto'] || 'https';
      const redirectUri = (req.query?.redirect_uri as string) || `${protocol}://${host}/auth/callback`;

      // Purge expired PKCE sessions older than 15 minutes
      const now = Date.now();
      for (const [k, v] of pkceSessions.entries()) {
        if (now - v.createdAt > 15 * 60 * 1000) {
          pkceSessions.delete(k);
        }
      }

      // Generate PKCE code verifier and code challenge (S256)
      const stateId = crypto.randomBytes(16).toString('hex');
      const verifier = crypto.randomBytes(32).toString('base64url');
      const codeChallenge = crypto.createHash('sha256').update(verifier).digest('base64url');

      pkceSessions.set(stateId, {
        verifier,
        redirectUri,
        createdAt: now
      });

      // Always use Authorization Code Flow with PKCE (S256) for modern Auth0 New Universal Login experience
      const nonce = crypto.randomBytes(16).toString('hex');
      const prompt = (req.query?.prompt as string) || "login";
      const params = new URLSearchParams({
        client_id: config.clientId,
        redirect_uri: redirectUri,
        response_type: "code",
        scope: "openid profile email",
        state: stateId,
        nonce: nonce,
        prompt: prompt,
        code_challenge: codeChallenge,
        code_challenge_method: "S256"
      });
      if (config.audience) params.set("audience", config.audience);

      return res.status(200).json({
        success: true,
        configured: config.configured,
        url: `https://${config.domain}/authorize?${params.toString()}`,
        domain: config.domain,
        clientId: config.clientId,
        redirectUri
      });
    }

    // 4. Auth0 Callback (GET)
    if (isAuth0Callback) {
      const { code, state, error, error_description } = req.query || {};
      if (error) {
        const errMsg = String(error_description || error || "Authentication declined");
        res.setHeader("Content-Type", "text/html");
        return res.send(`
          <!DOCTYPE html>
          <html>
            <body style="font-family: system-ui, sans-serif; text-align: center; padding: 40px; background: #030305; color: #ef4444;">
              <h3>Authentication Declined</h3>
              <p>${errMsg.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>
              <script>
                if (window.opener) {
                  window.opener.postMessage({ type: 'OAUTH_AUTH_ERROR', message: ${JSON.stringify(errMsg)} }, window.location.origin);
                  setTimeout(function() { window.close(); }, 2000);
                }
              </script>
            </body>
          </html>
        `);
      }

      // If no authorization code in query, Auth0 may have redirected with hash fragment (#access_token=...&id_token=...)
      // We serve a client-side receiver page that parses the hash fragment and completes authentication
      if (!code) {
        res.setHeader("Content-Type", "text/html");
        return res.send(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Authenticating with Auth0...</title>
              <style>
                body { font-family: system-ui, -apple-system, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; background-color: #030305; color: #ffffff; }
                .spinner { border: 3px solid rgba(255,255,255,0.1); border-top: 3px solid #06b6d4; border-radius: 50%; width: 36px; height: 36px; animation: spin 1s linear infinite; margin-bottom: 20px; }
                @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
              </style>
            </head>
            <body>
              <div class="spinner"></div>
              <div id="status" style="font-size: 14px; color: #94a3b8;">Completing secure Auth0 authentication...</div>
              <script>
                (async function() {
                  const statusEl = document.getElementById('status');
                  try {
                    const hash = window.location.hash.substring(1);
                    const params = new URLSearchParams(hash);
                    const idToken = params.get('id_token');
                    const accessToken = params.get('access_token');
                    const err = params.get('error') || params.get('error_description');

                    if (err) {
                      throw new Error(err);
                    }

                    if (idToken || accessToken) {
                      let email = '';
                      let name = '';
                      let avatarUrl = '';
                      let sub = '';

                      if (idToken) {
                        try {
                          const base64Url = idToken.split('.')[1];
                          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                          const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
                            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                          }).join(''));
                          const payload = JSON.parse(jsonPayload);
                          email = payload.email || '';
                          name = payload.name || payload.nickname || (email ? email.split('@')[0] : '');
                          avatarUrl = payload.picture || '';
                          sub = payload.sub || '';
                        } catch (_) {}
                      }

                      // Synchronize Auth0 user profile with backend
                      const syncRes = await fetch('/api/auth/auth0', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email, name, avatarUrl, sub, accessToken })
                      });
                      const syncData = await syncRes.json();
                      const user = syncData.user || { id: sub || ('auth0-' + Date.now()), email, name, avatarUrl };
                      const sessionToken = syncData.sessionToken || '';

                      if (window.opener) {
                        window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', user: user, sessionToken: sessionToken }, window.location.origin);
                        statusEl.innerText = 'Authentication verified! Closing window...';
                        setTimeout(function() { window.close(); }, 600);
                      } else {
                        window.location.href = '/';
                      }
                      return;
                    }

                    // If neither code nor hash tokens exist, navigate to root
                    window.location.href = '/';
                  } catch (err) {
                    if (window.opener) {
                      window.opener.postMessage({ type: 'OAUTH_AUTH_ERROR', message: err.message }, window.location.origin);
                    }
                    statusEl.innerText = 'Authentication error: ' + err.message;
                    setTimeout(function() { window.close(); }, 3000);
                  }
                })();
              </script>
            </body>
          </html>
        `);
      }

      const config = getAuth0Config();
      const host = typeof req.headers.host === 'string' ? req.headers.host : 'localhost:3000';
      const protocol = req.headers['x-forwarded-proto'] || 'https';
      const defaultRedirect = `${protocol}://${host}/auth/callback`;

      const stateStr = typeof state === 'string' ? state : '';
      const pkceSession = pkceSessions.get(stateStr);
      if (pkceSession) {
        pkceSessions.delete(stateStr);
      }

      const redirectUri = pkceSession?.redirectUri || (stateStr.startsWith('http') ? stateStr : defaultRedirect);
      const verifier = pkceSession?.verifier;

      let email = '';
      let name = '';
      let avatarUrl = '';
      let auth0Sub = '';
      let tokenError = '';

      if (config.configured) {
        const tokenRequestBody: Record<string, any> = {
          grant_type: 'authorization_code',
          client_id: config.clientId,
          code: String(code),
          redirect_uri: redirectUri
        };

        if (verifier) {
          tokenRequestBody.code_verifier = verifier;
        }

        if (config.clientSecret) {
          tokenRequestBody.client_secret = config.clientSecret;
        }

        const tokenRes = await fetch(`https://${config.domain}/oauth/token`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(tokenRequestBody)
        });

        const tokenData = await tokenRes.json().catch(() => ({}));
        if (tokenRes.ok && tokenData.access_token) {
          const userinfoRes = await fetch(`https://${config.domain}/userinfo`, {
            headers: { Authorization: `Bearer ${tokenData.access_token}` }
          });
          const userinfo = await userinfoRes.json().catch(() => ({}));
          if (userinfo.email) {
            email = userinfo.email;
            name = userinfo.name || userinfo.nickname || email.split('@')[0];
            avatarUrl = userinfo.picture || '';
            auth0Sub = userinfo.sub || '';
          }
        } else {
          tokenError = tokenData.error_description || tokenData.error || 'Token exchange failed';
          console.error('[Auth0] Token exchange failure:', tokenData);
        }
      }

      if (!email) {
        const failureNotice = tokenError || 'Auth0 token exchange failed. Please verify your Auth0 application settings or AUTH0_CLIENT_SECRET.';
        res.setHeader("Content-Type", "text/html");
        return res.send(`
          <!DOCTYPE html>
          <html>
            <head><title>Auth0 Authentication Notice</title></head>
            <body style="font-family: system-ui, -apple-system, sans-serif; text-align: center; padding: 40px; background: #030305; color: #f59e0b; max-width: 600px; margin: 0 auto;">
              <div style="font-size: 36px; margin-bottom: 12px;">🔒</div>
              <h3 style="color: #ffffff; margin-bottom: 8px;">Auth0 Exchange Incomplete</h3>
              <p style="color: #fbbf24; font-size: 14px; margin-bottom: 24px;">${failureNotice.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>
              <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 20px; text-align: left; font-size: 13px; color: #cbd5e1; line-height: 1.6;">
                <strong style="color: #38bdf8;">How to resolve this in Auth0:</strong><br/>
                1. Open your Auth0 Application Settings:<br/>
                &nbsp;&nbsp;&bull; <a href="https://manage.auth0.com/#/applications/${config.clientId}/settings" target="_blank" style="color: #60a5fa; text-decoration: underline;">https://manage.auth0.com/#/applications/${config.clientId}/settings</a><br/>
                2. <strong>Option A (SPA / No Secret Needed):</strong><br/>
                &nbsp;&nbsp;&bull; Set <em>Application Type</em> to <strong>Single Page Application</strong>.<br/>
                3. <strong>Option B (Regular Web Application):</strong><br/>
                &nbsp;&nbsp;&bull; Copy the <em>Client Secret</em> from your Auth0 Dashboard and set <code>AUTH0_CLIENT_SECRET</code>.<br/>
                4. Ensure <strong>Allowed Callback URLs</strong> includes:<br/>
                &nbsp;&nbsp;&bull; <code>${redirectUri}</code>
              </div>
              <script>
                if (window.opener) {
                  window.opener.postMessage({ type: 'OAUTH_AUTH_ERROR', message: ${JSON.stringify(failureNotice)} }, window.location.origin);
                  setTimeout(function() { window.close(); }, 8000);
                }
              </script>
            </body>
          </html>
        `);
      }

      const userResult = await syncAuth0User({ email, name, avatarUrl, auth0Sub });
      const auth0SessionToken = userResult.user ? issueSessionToken(userResult.user) : null;
      if (auth0SessionToken) setSessionCookie(res, auth0SessionToken);

      const safeUserJson = JSON.stringify(userResult.user || { email, name });
      const safeTokenJson = JSON.stringify(auth0SessionToken || '');

      res.setHeader("Content-Type", "text/html");
      return res.send(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Authentication Successful</title>
            <style>
              body { font-family: system-ui, -apple-system, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; background-color: #030305; color: #ffffff; }
              .spinner { border: 3px solid rgba(255,255,255,0.1); border-top: 3px solid #06b6d4; border-radius: 50%; width: 36px; height: 36px; animation: spin 1s linear infinite; margin-bottom: 20px; }
              @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            </style>
          </head>
          <body>
            <div class="spinner"></div>
            <h3 style="margin: 0 0 8px 0; font-size: 18px;">Authentication Successful</h3>
            <p style="margin: 0; font-size: 13px; color: #94a3b8;">Connecting to your Personal CA session. Closing window...</p>
            <script>
              (function() {
                var userObj = ${safeUserJson};
                var sessionToken = ${safeTokenJson};
                if (window.opener) {
                  window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', provider: 'auth0', user: userObj, sessionToken: sessionToken }, window.location.origin);
                  setTimeout(function() { window.close(); }, 500);
                } else {
                  try {
                    var sessionAccount = {
                      id: userObj.id || "auth0-" + Date.now(),
                      email: userObj.email || "",
                      name: userObj.name || "CA Client",
                      passwordHash: "auth0_session",
                      profile: userObj.profile || { email: userObj.email, name: userObj.name }
                    };
                    localStorage.setItem('pca_current_user', JSON.stringify(sessionAccount));
                  } catch (e) {}
                  window.location.href = '/';
                }
              })();
            </script>
          </body>
        </html>
      `);
    }

    // 5. Auth0 Direct Verification (POST)
    if (isAuth0Post && req.method === "POST") {
      const { email, name, avatarUrl, sub, accessToken } = req.body || {};
      const config = getAuth0Config();
      let targetEmail = email;
      let targetName = name;
      let targetAvatar = avatarUrl;
      let targetSub = sub;

      if (accessToken && config.domain) {
        const userinfoRes = await fetch(`https://${config.domain}/userinfo`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (userinfoRes.ok) {
          const userinfo = await userinfoRes.json().catch(() => null);
          if (userinfo) {
            targetEmail = userinfo.email || targetEmail;
            targetName = userinfo.name || userinfo.nickname || targetName;
            targetAvatar = userinfo.picture || targetAvatar;
            targetSub = userinfo.sub || targetSub;
          }
        }
      }

      if (!targetEmail) {
        return res.status(400).json({ success: false, error: "Valid email is required from Auth0 profile." });
      }

      const result = await syncAuth0User({
        email: targetEmail,
        name: targetName,
        avatarUrl: targetAvatar,
        auth0Sub: targetSub
      });
      if (result.success && result.user) {
        const token = issueSessionToken(result.user);
        if (token) setSessionCookie(res, token);
        return res.status(200).json({ ...result, ...(token ? { sessionToken: token } : {}) });
      }
      return res.status(400).json(result);
    }

    // 6. Email / Password Routes (POST)
    if (req.method !== "POST") {
      return res.status(405).json({ success: false, error: `Method ${req.method} not allowed` });
    }

    const { email, password, newPassword, name } = req.body || {};

    if (isRegister) {
      const result = await registerWithCredentials(email, password, name);
      if (result.success && result.user) {
        const token = issueSessionToken(result.user);
        if (token) setSessionCookie(res, token);
        return res.status(200).json({ ...result, ...(token ? { sessionToken: token } : {}) });
      }
      return res.status(400).json(result);
    }

    if (isReset) {
      const targetPass = newPassword || password;
      const result = await resetPasswordWithCredentials(email, targetPass);
      if (result.success && result.user) {
        const token = issueSessionToken(result.user);
        if (token) setSessionCookie(res, token);
        return res.status(200).json({ ...result, ...(token ? { sessionToken: token } : {}) });
      }
      return res.status(400).json(result);
    }

    // Default: Sign In
    const result = await loginWithCredentials(email, password);
    if (result.success && result.user) {
      const token = issueSessionToken(result.user);
      if (token) setSessionCookie(res, token);
      return res.status(200).json({ ...result, ...(token ? { sessionToken: token } : {}) });
    }
    return res.status(401).json(result);

  } catch (globalErr: any) {
    console.error('[API Auth Uncaught Error]', globalErr);
    return res.status(500).json({
      success: false,
      error: globalErr?.message || "Internal authentication server error"
    });
  }
}
