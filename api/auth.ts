import { 
  authenticateUserWithSupabase, 
  registerUserWithSupabase, 
  resetUserPasswordInSupabase,
  authenticateOrRegisterAuth0User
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
  const action = req.query?.action || (
    url.includes("register") ? "register" :
    url.includes("reset") ? "reset-password" :
    url.includes("callback") ? "callback" :
    url.includes("auth0/url") ? "auth0/url" :
    url.includes("auth0") ? "auth0" : "login"
  );

  // Handle Auth0 URL discovery (GET)
  if (action === "auth0/url" || (action === "auth0" && req.method === "GET")) {
    const config = getAuth0Config();
    const host = typeof req.headers.host === 'string' ? req.headers.host : 'localhost:3000';
    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const redirectUri = (req.query.redirect_uri as string) || `${protocol}://${host}/auth/callback`;

    const params = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid profile email",
      state: redirectUri
    });
    if (req.query?.screen_hint) params.set("screen_hint", String(req.query.screen_hint));
    if (req.query?.prompt) params.set("prompt", String(req.query.prompt));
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

  // Handle Auth0 Callback (GET)
  if (action === "callback") {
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
                if (window.opener) {
                  window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', provider: 'auth0', user: ${safeUserJson} }, '*');
                  setTimeout(function() { window.close(); }, 500);
                } else {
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

  // Handle direct Auth0 token/user verification (POST)
  if (action === "auth0" && req.method === "POST") {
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
        const userinfo = await userinfoRes.json();
        targetEmail = userinfo.email || targetEmail;
        targetName = userinfo.name || userinfo.nickname || targetName;
        targetAvatar = userinfo.picture || targetAvatar;
        targetSub = userinfo.sub || targetSub;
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

  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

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
