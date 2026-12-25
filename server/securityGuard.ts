import crypto from 'crypto';

// ==============================================================================
// Ephemeral dev fallback secret (never hardcoded; set SESSION_SECRET on Vercel)
// ==============================================================================
let ephemeralSessionSecret: string | null = null;

function getSessionSecret(): string {
  const configured = (
    process.env.SESSION_SECRET ||
    process.env.AUTH0_SECRET ||
    ''
  ).trim();
  if (configured.length >= 16) return configured;

  if (!ephemeralSessionSecret) {
    ephemeralSessionSecret = crypto.randomBytes(32).toString('hex');
    if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
      console.warn(
        '[SecurityGuard] SESSION_SECRET is not set. Using ephemeral in-memory secret; configure SESSION_SECRET in Vercel Environment Variables so sessions persist across serverless instances.'
      );
    }
  }
  return ephemeralSessionSecret;
}

// ==============================================================================
// 1. Server-Only Secret Loaders (Never read VITE_*, NEXT_PUBLIC_*, or client input)
// ==============================================================================
export function getServerOpenRouterKey(): string {
  const key = (process.env.OPENROUTER_API_KEY || '').trim();
  if (!key || key === 'your_openrouter_key_here') return '';
  return key;
}

export function getServerGeminiKey(): string {
  const key = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    ''
  ).trim();
  if (!key || key.startsWith('sk-or-') || key.startsWith('sk-')) return '';
  return key;
}

export function redactSecrets(input: string): string {
  if (!input) return '';
  let out = String(input);
  const secrets = [
    process.env.OPENROUTER_API_KEY,
    process.env.GEMINI_API_KEY,
    process.env.GOOGLE_API_KEY,
    process.env.AUTH0_CLIENT_SECRET,
    process.env.AUTH0_SECRET,
    process.env.SESSION_SECRET,
    process.env.TREG_TOKEN,
  ];
  for (const s of secrets) {
    if (s && s.trim().length > 6) {
      const escaped = s.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      out = out.replace(new RegExp(escaped, 'g'), '[REDACTED]');
    }
  }
  return out
    .replace(/sk-or-v1-[A-Za-z0-9_-]{12,}/g, '[REDACTED_OPENROUTER_KEY]')
    .replace(/AIzaSy[A-Za-z0-9_-]{16,}/g, '[REDACTED_GEMINI_KEY]')
    .replace(/Bearer\s+[A-Za-z0-9._-]{16,}/gi, 'Bearer [REDACTED]')
    .replace(/(?:authorization|x-openrouter-key|x-goog-api-key|api-key)\s*:\s*[^\s,;]+/gi, '[REDACTED_HEADER]');
}

// ==============================================================================
// 2. OpenRouter Bounded Retry & Fail-Fast Cooldown Gate
// ==============================================================================
export const MAX_OPENROUTER_ATTEMPTS = 2;

const FATAL_STATUS_CODES = new Set([401, 402, 403, 429]);

let openRouterCooldownUntil = 0;
let openRouterLastFatalStatus = 0;

export function isFatalOpenRouterStatus(status: number): boolean {
  return FATAL_STATUS_CODES.has(status);
}

export function isOpenRouterInCooldown(): boolean {
  return Date.now() < openRouterCooldownUntil;
}

export function recordOpenRouterFatalStatus(status: number): void {
  openRouterLastFatalStatus = status;
  if (status === 401 || status === 402 || status === 403) {
    // Key invalid/disabled/insufficient credits — pause calls for 5 minutes
    openRouterCooldownUntil = Date.now() + 5 * 60 * 1000;
  } else if (status === 429) {
    // Rate limited — pause calls for 30 seconds on this worker
    openRouterCooldownUntil = Date.now() + 30 * 1000;
  }
}

export function recordOpenRouterSuccess(): void {
  openRouterCooldownUntil = 0;
  openRouterLastFatalStatus = 0;
}

export function getOpenRouterCooldownStatus(): { inCooldown: boolean; lastStatus: number } {
  return {
    inCooldown: Date.now() < openRouterCooldownUntil,
    lastStatus: openRouterLastFatalStatus,
  };
}

// ==============================================================================
// 3. HMAC-SHA256 Signed Session Tokens & Cookie Helpers
// ==============================================================================
export const SESSION_COOKIE_NAME = 'pca_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface VerifiedSession {
  userId: string;
  email: string;
  exp: number;
}

export function issueSessionToken(user: { id?: string; email?: string }): string | null {
  const email = String(user?.email || '').trim().toLowerCase();
  const userId = String(user?.id || '').trim();
  if (!userId && !email) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  const payload = {
    sub: userId || email,
    email,
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sigB64 = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sigB64}`;
}

export function setSessionCookie(res: any, token: string): void {
  if (!token || !res || typeof res.setHeader !== 'function') return;
  const cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${SESSION_TTL_SECONDS}`;
  appendSetCookie(res, cookie);
}

export function clearSessionCookie(res: any): void {
  if (!res || typeof res.setHeader !== 'function') return;
  const cookie = `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`;
  appendSetCookie(res, cookie);
}

function appendSetCookie(res: any, cookieValue: string): void {
  const existing = typeof res.getHeader === 'function' ? res.getHeader('Set-Cookie') : undefined;
  if (!existing) {
    res.setHeader('Set-Cookie', cookieValue);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, cookieValue]);
  } else {
    res.setHeader('Set-Cookie', [String(existing), cookieValue]);
  }
}

function parseCookies(cookieHeader: unknown): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (typeof cookieHeader !== 'string' || !cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try {
      cookies[k] = decodeURIComponent(v);
    } catch {
      cookies[k] = v;
    }
  }
  return cookies;
}

export function verifySessionToken(token: string | undefined | null): VerifiedSession | null {
  if (!token || typeof token !== 'string') return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx === token.length - 1) return null;
  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);
  if (!payloadB64 || !sigB64 || sigB64.includes('.')) return null;

  try {
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(payloadB64)
      .digest();
    const actualSig = Buffer.from(sigB64, 'base64url');
    if (expectedSig.length !== actualSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, actualSig)) return null;

    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!payload || typeof payload !== 'object') return null;
    const nowSec = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== 'number' || payload.exp < nowSec) return null;
    const userId = typeof payload.sub === 'string' ? payload.sub.trim() : '';
    const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    if (!userId && !email) return null;
    return { userId: userId || email, email, exp: payload.exp };
  } catch {
    return null;
  }
}

export function verifySessionFromRequest(req: any): {
  session: VerifiedSession | null;
  viaCookie: boolean;
} {
  const authHeader = req?.headers?.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    // Never treat an OpenRouter / Gemini API key as a session token
    if (bearer && !bearer.startsWith('sk-or-') && !bearer.startsWith('AIzaSy')) {
      const verified = verifySessionToken(bearer);
      if (verified) return { session: verified, viaCookie: false };
    }
  }

  const cookies = parseCookies(req?.headers?.cookie);
  const cookieToken = cookies[SESSION_COOKIE_NAME];
  if (cookieToken) {
    const verified = verifySessionToken(cookieToken);
    if (verified) return { session: verified, viaCookie: true };
  }

  return { session: null, viaCookie: false };
}

// ==============================================================================
// 4. Strict Origin / CORS Helper (No Wildcard "*" on Authenticated Endpoints)
// ==============================================================================
function getAllowedOrigins(req: any): Set<string> {
  const allowed = new Set<string>();

  const envOrigins = (process.env.ALLOWED_ORIGINS || '').split(',');
  for (const o of envOrigins) {
    const trimmed = o.trim().replace(/\/$/, '');
    if (trimmed) allowed.add(trimmed);
  }

  const appUrl = (process.env.APP_URL || '').trim().replace(/\/$/, '');
  if (appUrl) allowed.add(appUrl);

  const vercelUrl = (process.env.VERCEL_URL || '').trim();
  if (vercelUrl) {
    const host = vercelUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
    if (host) allowed.add(`https://${host}`);
  }

  const rawHost =
    (typeof req?.headers?.['x-forwarded-host'] === 'string'
      ? req.headers['x-forwarded-host'].split(',')[0].trim()
      : '') ||
    (typeof req?.headers?.host === 'string' ? req.headers.host.trim() : '');

  if (rawHost) {
    allowed.add(`https://${rawHost}`);
    if (
      rawHost.startsWith('localhost') ||
      rawHost.startsWith('127.0.0.1') ||
      process.env.NODE_ENV !== 'production'
    ) {
      allowed.add(`http://${rawHost}`);
    }
  }

  return allowed;
}

export function isOriginAllowed(req: any, origin: string | undefined): boolean {
  if (!origin) return true; // Same-origin server-to-server or non-CORS request
  const normalized = origin.trim().replace(/\/$/, '');
  const allowed = getAllowedOrigins(req);
  if (allowed.has(normalized)) return true;

  // Allow localhost in non-production environments
  if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
    try {
      const parsed = new URL(normalized);
      if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
}

export function applyStrictCors(
  req: any,
  res: any,
  methods = 'POST,OPTIONS'
): boolean {
  const origin = typeof req?.headers?.origin === 'string' ? req.headers.origin.trim() : undefined;

  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', methods);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (!origin) {
    // Do NOT emit Access-Control-Allow-Origin: * on authenticated routes
    return true;
  }

  if (!isOriginAllowed(req, origin)) {
    return false;
  }

  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  return true;
}

// ==============================================================================
// 5. In-Memory Sliding-Window Rate Limiter (Per-User & Per-IP)
// ==============================================================================
interface RateBucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateBucket>();

function pruneOldEntries(now: number, maxWindowMs: number): void {
  if (rateBuckets.size < 2000) return;
  for (const [k, bucket] of rateBuckets.entries()) {
    const active = bucket.timestamps.filter((t) => now - t < maxWindowMs);
    if (active.length === 0) {
      rateBuckets.delete(k);
    } else {
      bucket.timestamps = active;
    }
  }
}

export function getClientIp(req: any): string {
  const fwd = req?.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  const realIp = req?.headers?.['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return req?.socket?.remoteAddress || 'unknown';
}

export function checkRateLimit(params: {
  bucketName: string;
  key: string;
  windowMs: number;
  maxRequests: number;
}): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  pruneOldEntries(now, params.windowMs);

  const compositeKey = `${params.bucketName}:${params.key}`;
  const entry = rateBuckets.get(compositeKey) || { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((t) => now - t < params.windowMs);

  if (entry.timestamps.length >= params.maxRequests) {
    const oldest = entry.timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + params.windowMs - now) / 1000));
    rateBuckets.set(compositeKey, entry);
    return { allowed: false, retryAfterSec };
  }

  entry.timestamps.push(now);
  rateBuckets.set(compositeKey, entry);
  return { allowed: true, retryAfterSec: 0 };
}

/**
 * Combined guard for AI endpoints (Vercel serverless & Express):
 * 1. Strict Origin / CORS check
 * 2. Signed session verification (401 if missing/invalid)
 * 3. Per-user + per-IP sliding-window rate limit (429 if exceeded)
 */
export function guardAiEndpoint(
  req: any,
  res: any,
  options: {
    bucketName: string;
    windowMs?: number;
    maxPerUser?: number;
    maxPerIp?: number;
    methods?: string;
  }
): { allowed: boolean; session: VerifiedSession | null } {
  const methods = options.methods || 'POST,OPTIONS';
  const originOk = applyStrictCors(req, res, methods);

  if (req.method === 'OPTIONS') {
    res.status(originOk ? 200 : 403).end();
    return { allowed: false, session: null };
  }

  if (!originOk) {
    res.status(403).json({
      success: false,
      error: 'Cross-origin request blocked.',
    });
    return { allowed: false, session: null };
  }

  if (req.method !== 'POST') {
    res.status(405).json({ success: false, error: 'Method not allowed' });
    return { allowed: false, session: null };
  }

  const { session, viaCookie } = verifySessionFromRequest(req);
  if (!session) {
    res.status(401).json({
      success: false,
      code: 'AUTH_REQUIRED',
      error: 'Please sign in to use AI advisory features.',
    });
    return { allowed: false, session: null };
  }

  // CSRF check for cookie-authenticated mutations
  if (viaCookie) {
    const origin = typeof req?.headers?.origin === 'string' ? req.headers.origin.trim() : undefined;
    const xrw = req?.headers?.['x-requested-with'];
    if (origin && !isOriginAllowed(req, origin)) {
      res.status(403).json({ success: false, error: 'Invalid request origin.' });
      return { allowed: false, session: null };
    }
    if (!origin && !xrw) {
      // Allow same-origin fetches where browser omits Origin header only when Referer matches host
      const referer = typeof req?.headers?.referer === 'string' ? req.headers.referer : '';
      if (referer) {
        try {
          if (!isOriginAllowed(req, new URL(referer).origin)) {
            res.status(403).json({ success: false, error: 'Invalid request referer.' });
            return { allowed: false, session: null };
          }
        } catch {
          res.status(403).json({ success: false, error: 'Invalid request referer.' });
          return { allowed: false, session: null };
        }
      }
    }
  }

  const windowMs = options.windowMs ?? 60_000;
  const ip = getClientIp(req);

  const userLimit = checkRateLimit({
    bucketName: `${options.bucketName}:user`,
    key: session.userId,
    windowMs,
    maxRequests: options.maxPerUser ?? 15,
  });

  if (!userLimit.allowed) {
    res.setHeader('Retry-After', String(userLimit.retryAfterSec));
    res.status(429).json({
      success: false,
      code: 'RATE_LIMITED',
      error: `Too many requests. Please wait ${userLimit.retryAfterSec} seconds and try again.`,
    });
    return { allowed: false, session: null };
  }

  const ipLimit = checkRateLimit({
    bucketName: `${options.bucketName}:ip`,
    key: ip,
    windowMs,
    maxRequests: options.maxPerIp ?? 30,
  });

  if (!ipLimit.allowed) {
    res.setHeader('Retry-After', String(ipLimit.retryAfterSec));
    res.status(429).json({
      success: false,
      code: 'RATE_LIMITED',
      error: `Rate limit reached for this network. Please retry in ${ipLimit.retryAfterSec} seconds.`,
    });
    return { allowed: false, session: null };
  }

  return { allowed: true, session };
}
