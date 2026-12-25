import { UserAccount, UserProfile, SubscriptionTier } from '../types';
import { supabase, logOut as supabaseLogOut } from '../utils/supabase';
import { syncService } from './syncService';

const DB_KEY_USERS = 'pca_users';
const DB_KEY_SESSION = 'pca_current_user';
const SALT = "pca_v2_core_salt_738491";

// In-memory only signed session token (paired with HttpOnly cookie set by server)
let inMemorySessionToken: string | null = null;

export function setInMemorySessionToken(token: string | null | undefined): void {
  inMemorySessionToken = token && typeof token === 'string' && token.trim() ? token.trim() : null;
}

export function getInMemorySessionToken(): string | null {
  return inMemorySessionToken;
}

export function getAuthHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
    ...extra
  };
  if (inMemorySessionToken) {
    headers['Authorization'] = `Bearer ${inMemorySessionToken}`;
  }
  return headers;
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function hashPassword(password: string): Promise<string> {
  const salted = password + SALT;
  const msgBuffer = new TextEncoder().encode(salted);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export function ensureProfileDefaults(profile: any): UserProfile {
  if (!profile) profile = {};
  return {
    ...profile,
    name: profile.name !== undefined && profile.name !== null ? profile.name : 'CA Client',
    email: profile.email || '',
    designation: profile.designation !== undefined && profile.designation !== null ? profile.designation : 'Strategic Assessee',
    companyName: profile.companyName || '',
    businessAddress: profile.businessAddress || '',
    industryType: profile.industryType || '',
    phoneNumber: profile.phoneNumber || '',
    avatarUrl: profile.avatarUrl || '',
    monthlyIncome: typeof profile.monthlyIncome === 'number' ? profile.monthlyIncome : (profile.monthlyIncome ? Number(profile.monthlyIncome) || 0 : 0),
    monthlyExpenses: typeof profile.monthlyExpenses === 'number' ? profile.monthlyExpenses : (profile.monthlyExpenses ? Number(profile.monthlyExpenses) || 0 : 0),
    riskAppetite: profile.riskAppetite || 'Moderate',
    chatSessions: Array.isArray(profile.chatSessions) ? profile.chatSessions : [],
    chatFolders: Array.isArray(profile.chatFolders) ? profile.chatFolders : [],
    drafts: Array.isArray(profile.drafts) ? profile.drafts : [],
    documents: Array.isArray(profile.documents) ? profile.documents : [],
    memoryBank: Array.isArray(profile.memoryBank) ? profile.memoryBank : [],
    linkedAccounts: Array.isArray(profile.linkedAccounts) ? profile.linkedAccounts : [],
    goals: Array.isArray(profile.goals) ? profile.goals : [],
    transactions: Array.isArray(profile.transactions) ? profile.transactions : [],
    vault: Array.isArray(profile.vault) ? profile.vault : [],
    complianceTracks: Array.isArray(profile.complianceTracks) ? profile.complianceTracks : ['Income Tax', 'GST'],
    investmentPreferences: Array.isArray(profile.investmentPreferences) ? profile.investmentPreferences : [],
    assets: {
      cash: Number(profile.assets?.cash) || 0,
      equity: Number(profile.assets?.equity) || 0,
      realEstate: Number(profile.assets?.realEstate) || 0,
      emergencyFund: Number(profile.assets?.emergencyFund) || 0,
      gold: Number(profile.assets?.gold) || 0,
      mutualFunds: Number(profile.assets?.mutualFunds) || 0,
      bonds: Number(profile.assets?.bonds) || 0,
      crypto: Number(profile.assets?.crypto) || 0,
      epf_ppf: Number(profile.assets?.epf_ppf) || 0,
      ...(profile.assets || {})
    },
    liabilities: {
      homeLoan: Number(profile.liabilities?.homeLoan) || 0,
      personalLoan: Number(profile.liabilities?.personalLoan) || 0,
      creditCard: Number(profile.liabilities?.creditCard) || 0,
      autoLoan: Number(profile.liabilities?.autoLoan) || 0,
      educationLoan: Number(profile.liabilities?.educationLoan) || 0,
      businessLoan: Number(profile.liabilities?.businessLoan) || 0,
      ...(profile.liabilities || {})
    },
    subscription: profile.subscription || { tier: 'free', messageCount: 0 },
    preferredModel: (
      !profile.preferredModel ||
      [
        "inclusionai/ling-3.1-flash",
        "inclusionai/ling-3.0-flash-fin",
        "google/gemma-4-31b-it:free",
        "google/gemma-4-26b-a4b-it:free",
        "nvidia/nemotron-3-super-120b-a12b:free",
        "thinkingmachines/inkling-small:free"
      ].includes(profile.preferredModel)
    )
      ? "openrouter/free"
      : profile.preferredModel,
    preferredModelCustomized: Boolean(profile.preferredModelCustomized)
  };
}

export function ensureUserDefaults(user: UserAccount | null): UserAccount | null {
  if (!user) return null;
  return {
    ...user,
    profile: ensureProfileDefaults(user.profile)
  };
}

function deepHydrate(obj: any, seen = new WeakSet()): any {
  if (obj === null || typeof obj !== 'object') {
    if (typeof obj === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(obj)) {
      const d = new Date(obj);
      return isNaN(d.getTime()) ? obj : d;
    }
    return obj;
  }

  if (seen.has(obj)) return obj;
  seen.add(obj);

  if (Array.isArray(obj)) return obj.map(v => deepHydrate(v, seen));

  const result: any = {};
  for (const key of Object.keys(obj)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    result[key] = deepHydrate(obj[key], seen);
  }

  if (result && result.profile) {
    result.profile = ensureProfileDefaults(result.profile);
  }

  return result;
}

/**
 * Purges non-essential cache keys when localStorage approaches quota limits
 */
function purgeTransientLocalCaches(): void {
  try {
    localStorage.removeItem(DB_KEY_USERS);
    localStorage.removeItem('intel_hub_news');
    localStorage.removeItem('startup_opportunities_data');
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith('personal_ca_autosave_') || k.startsWith('pca_intel_news_cache'))) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
  } catch (_) {}
}

/**
 * Compacts a UserAccount clone strictly for browser localStorage caching
 * while leaving in-memory React state and Supabase Cloud payloads 100% untouched.
 */
function buildCompactedSessionAccount(account: UserAccount, aggressive = false): UserAccount {
  const p = account.profile || ({} as UserProfile);
  const activeSessionId = p.currentSessionId;
  const maxSessions = aggressive ? 8 : 25;
  const maxMessagesPerSession = aggressive ? 15 : 40;

  const compactedSessions = Array.isArray(p.chatSessions)
    ? p.chatSessions.slice(0, maxSessions).map((s, sIdx) => {
        const isActive = s.id === activeSessionId || sIdx === 0;
        const msgs = Array.isArray(s.messages) ? s.messages : [];
        const slicedMsgs = msgs.slice(-(isActive ? maxMessagesPerSession * 2 : maxMessagesPerSession));
        return {
          ...s,
          messages: slicedMsgs.map((m, mIdx) => {
            const isRecentActiveMsg = isActive && mIdx >= slicedMsgs.length - 4;
            return {
              ...m,
              thought: !aggressive && isRecentActiveMsg ? m.thought : undefined,
              draft: m.draft
                ? {
                    ...m.draft,
                    history: undefined,
                    content:
                      aggressive && typeof m.draft.content === 'string' && m.draft.content.length > 15000
                        ? m.draft.content.slice(0, 15000)
                        : m.draft.content
                  }
                : undefined
            };
          })
        };
      })
    : [];

  const compactedDrafts = Array.isArray(p.drafts)
    ? p.drafts.slice(0, aggressive ? 10 : 30).map(d => ({
        ...d,
        history: undefined,
        content:
          aggressive && typeof d.content === 'string' && d.content.length > 20000
            ? d.content.slice(0, 20000)
            : d.content
      }))
    : [];

  const compactedDocs = Array.isArray(p.documents)
    ? p.documents.slice(0, aggressive ? 15 : 40).map(doc => ({
        ...doc,
        content:
          typeof doc.content === 'string' && doc.content.length > (aggressive ? 4000 : 25000)
            ? doc.content.slice(0, aggressive ? 4000 : 25000)
            : doc.content
      }))
    : [];

  const compactedVault = Array.isArray(p.vault)
    ? p.vault.map((v: any) => ({
        ...v,
        fileData: typeof v?.fileData === 'string' && v.fileData.length > 20000 ? undefined : v?.fileData,
        content: typeof v?.content === 'string' && v.content.length > 20000 ? v.content.slice(0, 20000) : v?.content
      }))
    : [];

  return {
    ...account,
    profile: {
      ...p,
      avatarUrl:
        aggressive && typeof p.avatarUrl === 'string' && p.avatarUrl.startsWith('data:') && p.avatarUrl.length > 30000
          ? ''
          : p.avatarUrl,
      chatSessions: compactedSessions,
      drafts: compactedDrafts,
      documents: compactedDocs,
      vault: compactedVault
    }
  };
}

/**
 * Quota-safe persistence for the active user session in browser localStorage.
 * Eliminates duplicate `pca_users` storage and falls back to progressive compaction
 * if the 5MB browser storage limit is reached.
 */
export function safeSaveSessionAccount(account: UserAccount): void {
  if (typeof window === 'undefined' || !window.localStorage) return;

  try {
    // Always remove legacy duplicate `pca_users` array to reclaim ~50% quota
    localStorage.removeItem(DB_KEY_USERS);
  } catch (_) {}

  // Tier 1: Direct save if payload is within safe threshold (< 2.2 MB)
  try {
    const raw = JSON.stringify(account);
    if (raw.length <= 2_200_000) {
      localStorage.setItem(DB_KEY_SESSION, raw);
      return;
    }
  } catch (_) {
    // Proceed to Tier 2 compaction
  }

  // Tier 2: Purge transient caches & save standard compacted session
  try {
    purgeTransientLocalCaches();
    const compacted = buildCompactedSessionAccount(account, false);
    localStorage.setItem(DB_KEY_SESSION, JSON.stringify(compacted));
    return;
  } catch (_) {
    // Proceed to Tier 3 aggressive compaction
  }

  // Tier 3: Aggressive compaction
  try {
    const aggressiveCompacted = buildCompactedSessionAccount(account, true);
    localStorage.setItem(DB_KEY_SESSION, JSON.stringify(aggressiveCompacted));
    return;
  } catch (_) {
    // Final fallback: Minimal core identity & financial numbers so session never breaks
    try {
      const minimalAccount: UserAccount = {
        ...account,
        profile: ensureProfileDefaults({
          ...account.profile,
          avatarUrl:
            typeof account.profile?.avatarUrl === 'string' && account.profile.avatarUrl.startsWith('data:')
              ? ''
              : account.profile?.avatarUrl,
          chatSessions: (account.profile?.chatSessions || []).slice(0, 2).map(s => ({
            ...s,
            messages: (s.messages || []).slice(-6).map(m => ({ ...m, thought: undefined, draft: undefined }))
          })),
          drafts: [],
          documents: [],
          vault: []
        })
      };
      localStorage.setItem(DB_KEY_SESSION, JSON.stringify(minimalAccount));
    } catch (finalErr) {
      console.warn('[Storage] Browser localStorage is completely full; session remains active in memory & Supabase Cloud.', finalErr);
    }
  }
}

export const authAPI = {
  login: async (email: string, password: string): Promise<UserAccount> => {
    const cleanEmail = email.toLowerCase().trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }
    if (!password) {
      throw new Error('Access key (password) is required.');
    }

    // 1. Authenticate via backend /api/auth/login (verifies against Supabase Cloud)
    let serverResponded = false;
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password })
      });
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json().catch(() => null);
        if (data && typeof data === 'object') {
          serverResponded = true;
          if (!res.ok || !data.success) {
            throw new Error(data.error || 'Authentication failed. Please check your credentials.');
          }

          if (data.user) {
            if (data.sessionToken) setInMemorySessionToken(data.sessionToken);
            try {
              await supabase.auth.signInWithPassword({ email: cleanEmail, password });
            } catch (_) {}

            const userAccount: UserAccount = {
              id: data.user.id,
              email: data.user.email || cleanEmail,
              name: data.user.name || 'CA Client',
              passwordHash: 'secured_session',
              profile: ensureProfileDefaults(data.user.profile)
            };

            safeSaveSessionAccount(userAccount);
            return deepHydrate(userAccount);
          }
        }
      }
    } catch (err: any) {
      // If server responded with an error or standard validation message, rethrow immediately!
      if (serverResponded || (err.message && !err.message.includes('Failed to fetch'))) {
        throw err;
      }
      console.warn('[Auth Client] Server endpoint unavailable, falling back to direct Supabase SDK:', err);
    }

    // 2. Direct client fallback ONLY if backend route was completely unreachable (network offline)
    const hashedPassword = await hashPassword(password);
    let authUserId: string | null = null;
    let isGoTrueAuth = false;

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password
      });
      if (!authError && authData?.user) {
        authUserId = authData.user.id;
        isGoTrueAuth = true;
      }
    } catch (_) {}

    let query = supabase.from('users').select('*');
    if (authUserId) {
      query = query.or(`id.eq.${authUserId},email.eq.${cleanEmail}`);
    } else {
      query = query.eq('email', cleanEmail);
    }
    const { data: dbUser, error: dbError } = await query.maybeSingle();

    if (!dbError && dbUser) {
      const isPasswordMatch = 
        isGoTrueAuth || 
        (Boolean(dbUser.password_hash) && dbUser.password_hash === hashedPassword) || 
        (Boolean(dbUser.passwordHash) && dbUser.passwordHash === hashedPassword);

      if (!isPasswordMatch) {
        throw new Error('Incorrect access key. Please verify your credentials or reset your key.');
      }

      // Fetch user's chat sessions from chat_sessions table to ensure zero data loss across devices
      let sessions = Array.isArray(dbUser.profile?.chatSessions) ? dbUser.profile.chatSessions : [];
      try {
        const { data: tableSessions } = await supabase
          .from('chat_sessions')
          .select('*')
          .or(`user_id.eq.${dbUser.id},user_email.eq.${cleanEmail}`)
          .order('updated_at', { ascending: false });

        if (tableSessions && tableSessions.length > 0) {
          const sessionMap = new Map();
          sessions.forEach((s: any) => sessionMap.set(String(s.id), s));
          tableSessions.forEach((ts: any) => {
            const sid = String(ts.id);
            const cur = sessionMap.get(sid);
            if (!cur || (ts.messages?.length || 0) >= (cur.messages?.length || 0)) {
              sessionMap.set(sid, {
                id: sid,
                title: ts.title,
                category: ts.category,
                messages: ts.messages || [],
                folderId: ts.folder_id,
                createdAt: ts.created_at,
                lastUpdated: ts.updated_at
              });
            }
          });
          sessions = Array.from(sessionMap.values());
        }
      } catch (_) {}

      const userProfile = ensureProfileDefaults({
        ...(dbUser.profile || {}),
        chatSessions: sessions,
        email: cleanEmail,
        name: dbUser.name || 'CA Client'
      });

      const userAccount: UserAccount = {
        id: dbUser.id || authUserId || crypto.randomUUID(),
        email: cleanEmail,
        passwordHash: 'secured_session',
        name: dbUser.name || 'CA Client',
        profile: userProfile
      };

      safeSaveSessionAccount(userAccount);
      return deepHydrate(userAccount);
    }

    // User does NOT exist in Supabase at all
    throw new Error('No account found with this email. Please register first.');
  },

  register: async (email: string, password: string, name: string): Promise<UserAccount> => {
    const cleanEmail = email.toLowerCase().trim();
    const cleanName = name.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters for security.');
    }
    if (!cleanName) {
      throw new Error('Legal / Entity Name is required for registration.');
    }

    // 1. Try server-side registration
    let serverResponded = false;
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password, name: cleanName })
      });
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json().catch(() => null);
        if (data && typeof data === 'object') {
          serverResponded = true;
          if (!res.ok || !data.success) {
            throw new Error(data.error || 'Registration failed.');
          }

          if (data.user) {
            if (data.sessionToken) setInMemorySessionToken(data.sessionToken);
            try {
              await supabase.auth.signInWithPassword({ email: cleanEmail, password });
            } catch (_) {}

            const userAccount: UserAccount = {
              id: data.user.id,
              email: data.user.email || cleanEmail,
              name: data.user.name || cleanName,
              passwordHash: 'secured_session',
              profile: ensureProfileDefaults(data.user.profile)
            };

            safeSaveSessionAccount(userAccount);
            return deepHydrate(userAccount);
          }
        }
      }
    } catch (err: any) {
      if (serverResponded || (err.message && !err.message.includes('Failed to fetch'))) {
        throw err;
      }
      console.warn('[Auth Client] Server register offline, trying direct Supabase:', err);
    }

    // 2. Direct client fallback ONLY if backend route was completely unreachable
    const hashedPassword = await hashPassword(password);
    let authUserId: string = crypto.randomUUID();

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: { data: { name: cleanName } }
      });
      if (authError && authError.message.toLowerCase().includes('already registered')) {
        throw new Error('An account with this email already exists in Supabase. Please switch to Sign In.');
      }
      if (authData?.user?.id) {
        authUserId = authData.user.id;
      }
    } catch (err: any) {
      if (err.message && err.message.includes('already exists')) throw err;
    }

    const newProfile = ensureProfileDefaults({
      id: authUserId,
      email: cleanEmail,
      name: cleanName
    });

    const newAccount: UserAccount = {
      id: authUserId,
      email: cleanEmail,
      passwordHash: 'secured_session',
      name: cleanName,
      profile: newProfile
    };

    try {
      await supabase.from('users').upsert({
        id: authUserId,
        email: cleanEmail,
        name: cleanName,
        password_hash: hashedPassword,
        profile: newProfile,
        updated_at: new Date().toISOString()
      });
    } catch (dbErr) {
      console.warn('[Supabase Auth] Save profile error:', dbErr);
    }

    safeSaveSessionAccount(newAccount);
    return deepHydrate(newAccount);
  },

  sendMagicLink: async (email: string): Promise<{ success: boolean; message: string }> => {
    const cleanEmail = email.toLowerCase().trim();
    if (!cleanEmail) {
      throw new Error('Please enter a valid email address.');
    }

    const { error } = await supabase.auth.signInWithOtp({
      email: cleanEmail,
      options: {
        emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined
      }
    });

    if (error) {
      throw new Error(error.message || 'Failed to send Supabase Magic Link');
    }

    return {
      success: true,
      message: `A secure authentication link has been dispatched to ${cleanEmail}. Check your inbox to sign in instantly.`
    };
  },

  resetPassword: async (email: string): Promise<{ success: boolean; message: string }> => {
    const cleanEmail = email.toLowerCase().trim();
    if (!cleanEmail) {
      throw new Error('Please enter a valid email address.');
    }

    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: typeof window !== 'undefined' ? `${window.location.origin}` : undefined
    });

    if (error) {
      throw new Error(error.message || 'Failed to initiate password reset via Supabase');
    }

    return {
      success: true,
      message: `Password reset instructions have been dispatched to ${cleanEmail}. Follow the link in the email to update your access credentials.`
    };
  },

  resetPasswordAndLogin: async (email: string, newPassword: string): Promise<UserAccount> => {
    const cleanEmail = email.toLowerCase().trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }
    if (!newPassword || newPassword.length < 6) {
      throw new Error('New access key must be at least 6 characters.');
    }

    // 1. Try server-side reset
    let serverResponded = false;
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, newPassword })
      });
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json().catch(() => null);
        if (data && typeof data === 'object') {
          serverResponded = true;
          if (!res.ok || !data.success) {
            throw new Error(data.error || 'Failed to reset access key.');
          }

          if (data.user) {
            if (data.sessionToken) setInMemorySessionToken(data.sessionToken);
            try {
              await supabase.auth.signInWithPassword({ email: cleanEmail, password: newPassword });
            } catch (_) {}

            const userAccount: UserAccount = {
              id: data.user.id,
              email: data.user.email || cleanEmail,
              name: data.user.name || 'CA Client',
              passwordHash: 'secured_session',
              profile: ensureProfileDefaults(data.user.profile)
            };

            safeSaveSessionAccount(userAccount);
            return deepHydrate(userAccount);
          }
        }
      }
    } catch (err: any) {
      if (serverResponded || (err.message && !err.message.includes('Failed to fetch'))) {
        throw err;
      }
      console.warn('[Auth Client] Server reset offline, trying direct Supabase:', err);
    }

    // 2. Direct client fallback ONLY if backend is offline
    const hashedPassword = await hashPassword(newPassword);
    const { data: dbUser, error: queryErr } = await supabase
      .from('users')
      .select('*')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (!dbUser || queryErr) {
      throw new Error('No account found with this email. Please register first.');
    }

    await supabase.from('users').update({
      password_hash: hashedPassword,
      updated_at: new Date().toISOString()
    }).eq('id', dbUser.id);

    // Fetch user's chat sessions from chat_sessions table to ensure zero data loss
    let sessions = Array.isArray(dbUser.profile?.chatSessions) ? dbUser.profile.chatSessions : [];
    try {
      const { data: tableSessions } = await supabase
        .from('chat_sessions')
        .select('*')
        .or(`user_id.eq.${dbUser.id},user_email.eq.${cleanEmail}`)
        .order('updated_at', { ascending: false });

      if (tableSessions && tableSessions.length > 0) {
        const sessionMap = new Map();
        sessions.forEach((s: any) => sessionMap.set(String(s.id), s));
        tableSessions.forEach((ts: any) => {
          const sid = String(ts.id);
          const cur = sessionMap.get(sid);
          if (!cur || (ts.messages?.length || 0) >= (cur.messages?.length || 0)) {
            sessionMap.set(sid, {
              id: sid,
              title: ts.title,
              category: ts.category,
              messages: ts.messages || [],
              folderId: ts.folder_id,
              createdAt: ts.created_at,
              lastUpdated: ts.updated_at
            });
          }
        });
        sessions = Array.from(sessionMap.values());
      }
    } catch (_) {}

    const userProfile = ensureProfileDefaults({
      ...(dbUser.profile || {}),
      chatSessions: sessions,
      email: cleanEmail,
      name: dbUser.name || 'CA Client'
    });

    const userAccount: UserAccount = {
      id: dbUser.id,
      email: cleanEmail,
      passwordHash: 'secured_session',
      name: dbUser.name || 'CA Client',
      profile: userProfile
    };

    safeSaveSessionAccount(userAccount);
    return deepHydrate(userAccount);
  },

  verifyOtp: async (email: string, token: string): Promise<UserAccount> => {
    const cleanEmail = email.toLowerCase().trim();
    const cleanToken = token.trim();
    if (!cleanEmail || !cleanToken) {
      throw new Error('Email and 6-digit confirmation code are required.');
    }
    const { data, error } = await supabase.auth.verifyOtp({
      email: cleanEmail,
      token: cleanToken,
      type: 'email'
    });
    if (error) {
      throw new Error(error.message || 'Invalid or expired authentication code.');
    }
    const userAccount = await authAPI.getAccountByEmailOrId(cleanEmail, data?.user?.id);
    if (!userAccount) {
      throw new Error('User profile not found in Supabase.');
    }
    return userAccount;
  },

  getAccountByEmailOrId: async (email: string, id?: string, metadata?: any): Promise<UserAccount | null> => {
    try {
      const cleanEmail = email.toLowerCase().trim();
      let query = supabase.from('users').select('*');
      if (id) {
        query = query.or(`id.eq.${id},email.eq.${cleanEmail}`);
      } else {
        query = query.eq('email', cleanEmail);
      }

      const { data } = await query.maybeSingle();
      if (data) {
        const account: UserAccount = {
          id: data.id || id || crypto.randomUUID(),
          email: data.email || cleanEmail,
          name: data.name || (metadata && (metadata.full_name || metadata.name)) || 'CA Client',
          passwordHash: data.password_hash || data.passwordHash || '',
          profile: ensureProfileDefaults({
            ...(data.profile || {}),
            name: data.name || (metadata && (metadata.full_name || metadata.name)) || data.profile?.name,
            avatarUrl: (metadata && (metadata.avatar_url || metadata.picture)) || data.profile?.avatarUrl,
            email: cleanEmail
          })
        };
        safeSaveSessionAccount(account);
        return deepHydrate(account);
      } else if (metadata) {
        // If user logged in with OAuth (e.g. Google) but row was not queried yet
        const newAccount: UserAccount = {
          id: id || crypto.randomUUID(),
          email: cleanEmail,
          name: metadata.full_name || metadata.name || 'CA Client',
          passwordHash: 'oauth_session',
          profile: ensureProfileDefaults({
            name: metadata.full_name || metadata.name || 'CA Client',
            avatarUrl: metadata.avatar_url || metadata.picture || '',
            email: cleanEmail
          })
        };
        safeSaveSessionAccount(newAccount);
        return deepHydrate(newAccount);
      }
    } catch (err) {
      console.warn('[Supabase Auth] getAccountByEmailOrId error:', err);
    }
    return null;
  },

  logout: async () => {
    setInMemorySessionToken(null);
    localStorage.removeItem(DB_KEY_SESSION);
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    } catch (_) {}
    await supabaseLogOut();
    await delay(100);
  },

  loginWithAuth0: async (
    auth0User: { id?: string; email: string; name?: string; avatarUrl?: string; picture?: string; sub?: string; profile?: any },
    sessionToken?: string
  ): Promise<UserAccount> => {
    if (sessionToken) setInMemorySessionToken(sessionToken);
    const cleanEmail = (auth0User.email || '').toLowerCase().trim();
    const cleanName = (auth0User.name || '').trim() || cleanEmail.split('@')[0] || 'CA Client';
    const avatarUrl = auth0User.avatarUrl || auth0User.picture || '';

    // If backend or Auth0 returned a user with profile
    if (auth0User.profile) {
      const fullAccount: UserAccount = {
        id: auth0User.id || crypto.randomUUID(),
        email: cleanEmail,
        name: auth0User.name || cleanName,
        passwordHash: 'auth0_session',
        profile: ensureProfileDefaults({
          ...auth0User.profile,
          name: auth0User.profile.name || cleanName,
          avatarUrl: auth0User.profile.avatarUrl || avatarUrl,
          email: cleanEmail
        })
      };
      safeSaveSessionAccount(fullAccount);
      return deepHydrate(fullAccount);
    }

    // Query or create in Supabase
    const existing = await authAPI.getAccountByEmailOrId(cleanEmail, auth0User.id, {
      full_name: cleanName,
      avatar_url: avatarUrl
    });
    if (existing) {
      return existing;
    }

    const fallbackAccount: UserAccount = {
      id: auth0User.id || crypto.randomUUID(),
      email: cleanEmail,
      name: cleanName,
      passwordHash: 'auth0_session',
      profile: ensureProfileDefaults({
        name: cleanName,
        avatarUrl,
        email: cleanEmail
      })
    };
    safeSaveSessionAccount(fallbackAccount);
    return deepHydrate(fallbackAccount);
  },

  getSession: (): UserAccount | null => {
    try {
      const saved = localStorage.getItem(DB_KEY_SESSION);
      if (!saved) return null;
      return deepHydrate(JSON.parse(saved));
    } catch (e) {
      console.error("Session Retrieval Fault:", e);
      localStorage.removeItem(DB_KEY_SESSION);
      return null;
    }
  }
};

export const userAPI = {
  updateProfile: async (accountId: string, updates: Partial<UserProfile>): Promise<UserAccount> => {
    try {
      const activeSession = authAPI.getSession();
      const currentEmail = (
        updates.email || 
        (activeSession && (activeSession.email || activeSession.profile?.email)) || 
        ''
      ).toLowerCase().trim();
      const currentName = updates.name || (activeSession && (activeSession.name || activeSession.profile?.name)) || 'CA Client';

      let existingProfile = updates as UserProfile;
      if (activeSession?.profile && (!activeSession.id || activeSession.id === accountId)) {
        existingProfile = activeSession.profile;
      } else {
        try {
          const usersRaw = localStorage.getItem(DB_KEY_USERS);
          if (usersRaw) {
            const users: UserAccount[] = JSON.parse(usersRaw);
            const idx = users.findIndex(u => u.id === accountId);
            if (idx !== -1 && users[idx]?.profile) {
              existingProfile = users[idx].profile;
            }
            localStorage.removeItem(DB_KEY_USERS);
          }
        } catch (_) {}
      }

      const safeProfile = ensureProfileDefaults({
        ...existingProfile,
        ...updates,
        email: currentEmail,
        name: currentName,
        id: accountId
      });

      const updatedUser: UserAccount = {
        id: accountId,
        email: currentEmail,
        passwordHash: 'secured_session',
        name: currentName,
        profile: safeProfile
      };

      // 1. Direct client SDK upsert to Supabase (full uncompacted profile)
      try {
        await supabase.from('users').upsert({
          id: accountId,
          email: currentEmail,
          name: currentName,
          profile: safeProfile,
          updated_at: new Date().toISOString()
        });
      } catch (err) {
        console.warn('[Supabase Direct] Profile sync notice:', err);
      }

      // 2. Server-side backend deep-sync to all tables (full uncompacted profile)
      try {
        await fetch('/api/user/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: accountId,
            email: currentEmail,
            name: currentName,
            profile: safeProfile
          })
        });
      } catch (err) {
        console.warn('[Backend Supabase Proxy] Sync notice:', err);
      }

      // 3. Quota-safe local session persistence (eliminates duplicate pca_users storage)
      safeSaveSessionAccount(updatedUser);

      syncService.publish('PROFILE_UPDATED', safeProfile, 'userAPI');
      return deepHydrate(updatedUser);
    } catch (err) {
      console.error("Profile update failed", err);
      throw err;
    }
  },

  upgradeSubscription: async (accountId: string, tier: SubscriptionTier): Promise<UserAccount> => {
    return userAPI.updateProfile(accountId, {
      subscription: {
        tier,
        messageCount: 0,
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      }
    });
  }
};

/**
 * Checks connectivity and table health with Supabase backend
 */
export async function checkSupabaseHealth() {
  try {
    const res = await fetch('/api/supabase/status');
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json().catch(() => null);
      if (data) return data;
    }
  } catch {}
  return { isSupabaseActive: false, message: 'Backend unreachable' };
}

/**
 * Forces immediate synchronization of active user profile & all local records to Supabase
 */
export async function forceSyncAllDataToSupabase(): Promise<{ success: boolean; message: string; data?: any }> {
  const session = authAPI.getSession();
  if (!session) {
    return { success: false, message: 'No active user session to synchronize.' };
  }

  try {
    // 1. Client-side direct upsert
    await supabase.from('users').upsert({
      id: session.id,
      email: session.email,
      name: session.name,
      profile: session.profile,
      updated_at: new Date().toISOString()
    });

    // 2. Server-side backend deep-sync
    const res = await fetch('/api/user/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: session.id,
        email: session.email,
        name: session.name,
        profile: session.profile
      })
    });

    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await res.json().catch(() => null) : null;
    return {
      success: true,
      message: 'All application data successfully synchronized to Supabase Cloud.',
      data
    };
  } catch (err: any) {
    return {
      success: false,
      message: `Sync encountered an issue: ${err?.message || 'Network error'}`
    };
  }
}
