import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

// --- Supabase Client (Self-contained, zero external local imports) ---
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://hogwuxhdarcezbiwkklv.supabase.co';
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_rBhMrVgXUtwq1xiCyI38pQ_HLfP_1Db';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const SALT = "pca_v2_core_salt_738491";
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password + SALT).digest('hex');
}

// --- Auth0 Config Helper ---
const getAuth0Config = () => {
  const domain = (process.env.AUTH0_DOMAIN || process.env.VITE_AUTH0_DOMAIN || process.env.AUTH0_ISSUER_BASE_URL || "personalca.us.auth0.com").trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
  const clientId = (process.env.AUTH0_CLIENT_ID || process.env.VITE_AUTH0_CLIENT_ID || "g37VNN8COisGhHkby3loAPmkNYUOTUGU").trim();
  const clientSecret = (process.env.AUTH0_CLIENT_SECRET || process.env.AUTH0_SECRET || "X72mKCAINvdJcn79ubByu5Ym-bqOWGEr3h0fNU8AcfwxpCTYfx5utUqSmzZ13w_2").trim();
  const audience = (process.env.AUTH0_AUDIENCE || "").trim();
  return {
    domain,
    clientId,
    clientSecret,
    audience,
    configured: Boolean(domain && clientId)
  };
};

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
      const { data: sessions } = await supabase
        .from('chat_sessions')
        .select('*')
        .or(`user_id.eq.${user.id},user_email.eq.${user.email || clean}`)
        .order('updated_at', { ascending: false });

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
      passwordHash: user.password_hash || 'secured_session',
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

  if (!cleanEmail || !cleanEmail.includes('@')) {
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

  if (!cleanEmail || !cleanEmail.includes('@')) {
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
  if (!cleanEmail || !cleanEmail.includes('@')) {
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
    let query = supabase.from('users').select('*');
    if (authUserId) {
      query = query.or(`id.eq.${authUserId},email.eq.${cleanEmail}`);
    } else {
      query = query.eq('email', cleanEmail);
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

  if (!cleanEmail || !cleanEmail.includes('@')) {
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
  if (!cleanEmail || !cleanEmail.includes('@')) {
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
  // CORS & Security Headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  try {
    const url = req.url || "";
    const queryAction = typeof req.query?.action === "string" ? req.query.action : "";

    const isGoogleConfig = queryAction.includes("google-config") || queryAction.includes("google/config") || url.includes("google/config");
    const isGoogle = !isGoogleConfig && (queryAction.includes("google") || url.includes("google"));
    const isAuth0Url = queryAction.includes("auth0/url") || queryAction.includes("auth0-url") || url.includes("auth0/url");
    const isAuth0Callback = queryAction.includes("callback") || url.includes("callback");
    const isAuth0Post = !isAuth0Url && !isAuth0Callback && (queryAction.includes("auth0") || url.includes("auth0"));
    const isRegister = queryAction.includes("register") || url.includes("register");
    const isReset = queryAction.includes("reset") || url.includes("reset");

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
        const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || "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").trim();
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
      return res.status(result.success ? 200 : 400).json(result);
    }

    // 3. Auth0 URL Discovery (GET)
    if (isAuth0Url || (isAuth0Post && req.method === "GET")) {
      const config = getAuth0Config();
      const host = typeof req.headers.host === 'string' ? req.headers.host : 'localhost:3000';
      const protocol = req.headers['x-forwarded-proto'] || 'https';
      const redirectUri = (req.query?.redirect_uri as string) || `${protocol}://${host}/auth/callback`;

      const params = new URLSearchParams({
        client_id: config.clientId,
        redirect_uri: redirectUri,
        response_type: "code",
        scope: "openid profile email",
        state: redirectUri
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
                  window.opener.postMessage({ type: 'OAUTH_AUTH_ERROR', message: ${JSON.stringify(errMsg)} }, '*');
                  setTimeout(function() { window.close(); }, 2000);
                }
              </script>
            </body>
          </html>
        `);
      }

      if (!code) {
        return res.redirect('/');
      }

      const config = getAuth0Config();
      const host = typeof req.headers.host === 'string' ? req.headers.host : 'localhost:3000';
      const protocol = req.headers['x-forwarded-proto'] || 'https';
      const redirectUri = (typeof state === 'string' && state.startsWith('http')) ? state : `${protocol}://${host}/auth/callback`;

      let email = '';
      let name = '';
      let avatarUrl = '';
      let auth0Sub = '';
      let tokenError = '';

      if (config.configured && config.clientSecret) {
        const tokenRes = await fetch(`https://${config.domain}/oauth/token`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            grant_type: 'authorization_code',
            client_id: config.clientId,
            client_secret: config.clientSecret,
            code: String(code),
            redirect_uri: redirectUri
          })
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
        }
      }

      if (!email) {
        const failureNotice = tokenError || 'Please configure AUTH0_CLIENT_SECRET in your environment.';
        res.setHeader("Content-Type", "text/html");
        return res.send(`
          <!DOCTYPE html>
          <html>
            <body style="font-family: system-ui, sans-serif; text-align: center; padding: 40px; background: #030305; color: #f59e0b;">
              <h3>Auth0 Exchange Error</h3>
              <p>${failureNotice.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>
              <script>
                if (window.opener) {
                  window.opener.postMessage({ type: 'OAUTH_AUTH_ERROR', message: ${JSON.stringify(failureNotice)} }, '*');
                  setTimeout(function() { window.close(); }, 3000);
                }
              </script>
            </body>
          </html>
        `);
      }

      const userResult = await syncAuth0User({ email, name, avatarUrl, auth0Sub });
      const safeUserJson = JSON.stringify(userResult.user || { email, name });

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
                if (window.opener) {
                  window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', provider: 'auth0', user: userObj }, '*');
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
      return res.status(result.success ? 200 : 400).json(result);
    }

    // 6. Email / Password Routes (POST)
    if (req.method !== "POST") {
      return res.status(405).json({ success: false, error: `Method ${req.method} not allowed` });
    }

    const { email, password, newPassword, name } = req.body || {};

    if (isRegister) {
      const result = await registerWithCredentials(email, password, name);
      return res.status(result.success ? 200 : 400).json(result);
    }

    if (isReset) {
      const targetPass = newPassword || password;
      const result = await resetPasswordWithCredentials(email, targetPass);
      return res.status(result.success ? 200 : 400).json(result);
    }

    // Default: Sign In
    const result = await loginWithCredentials(email, password);
    return res.status(result.success ? 200 : 401).json(result);

  } catch (globalErr: any) {
    console.error('[API Auth Uncaught Error]', globalErr);
    return res.status(500).json({
      success: false,
      error: globalErr?.message || "Internal authentication server error"
    });
  }
}
