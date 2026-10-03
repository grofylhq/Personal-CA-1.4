import { 
  authenticateUserWithSupabase, 
  registerUserWithSupabase, 
  resetUserPasswordInSupabase,
  authenticateOrRegisterAuth0User,
  authenticateOrRegisterGoogleUser
} from "../server/supabaseDb.ts";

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

export default async function handler(req: any, res: any) {
  // CORS & Security Headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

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
    return res.json({ success: true, clientId });
  }

  // 2. Google OAuth Authentication (POST)
  if (isGoogle && req.method === "POST") {
    try {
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

      const result = await authenticateOrRegisterGoogleUser({
        email,
        name,
        avatarUrl,
        googleSub
      });

      return res.status(result.success ? 200 : 400).json(result);
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || "Google authentication service error" });
    }
  }

  // 3. Handle Auth0 URL discovery (GET)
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

    return res.json({
      success: true,
      configured: config.configured,
      url: `https://${config.domain}/authorize?${params.toString()}`,
      domain: config.domain,
      clientId: config.clientId,
      redirectUri
    });
  }

  // 4. Handle Auth0 Callback (GET)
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

    try {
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

      const userResult = await authenticateOrRegisterAuth0User({
        email,
        name,
        avatarUrl,
        auth0Sub
      });

      const safeUserJson = JSON.stringify(userResult.user || { email, name });
      res.setHeader("Content-Type", "text/html");
      return res.send(`
        <!DOCTYPE html>
        <html>
          <head><title>Authentication Successful</title></head>
          <body style="font-family: system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; background-color: #030305; color: #ffffff;">
            <h3>Authentication Successful</h3>
            <p style="color: #94a3b8; font-size: 13px;">Connecting session... Closing window.</p>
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
    } catch (err: any) {
      res.setHeader("Content-Type", "text/html");
      return res.status(500).send(`
        <!DOCTYPE html>
        <html>
          <body style="font-family: system-ui, sans-serif; text-align: center; padding: 40px; background: #030305; color: #ef4444;">
            <h3>Authentication Error</h3>
            <p>${String(err?.message || 'Error').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>
          </body>
        </html>
      `);
    }
  }

  // 5. Handle direct Auth0 token/user verification (POST)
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

    const result = await authenticateOrRegisterAuth0User({
      email: targetEmail,
      name: targetName,
      avatarUrl: targetAvatar,
      auth0Sub: targetSub
    });
    return res.json(result);
  }

  // 6. Email / Password Actions (POST)
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  const { email, password, newPassword, name } = req.body || {};

  try {
    if (isRegister) {
      if (!email || !password) {
        return res.status(400).json({ success: false, error: "Email and access key are required." });
      }
      const result = await registerUserWithSupabase(String(email), String(password), String(name || ""));
      return res.status(result.success ? 200 : 400).json(result);
    } 
    
    if (isReset) {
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
