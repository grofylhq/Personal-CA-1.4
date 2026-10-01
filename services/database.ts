import { UserAccount, UserProfile, SubscriptionTier } from '../types';
import { supabase, logOut as supabaseLogOut } from '../utils/supabase';
import { syncService } from './syncService';

const DB_KEY_USERS = 'pca_users';
const DB_KEY_SESSION = 'pca_current_user';
const SALT = "pca_v2_core_salt_738491";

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
    name: profile.name || 'CA Client',
    email: profile.email || '',
    designation: profile.designation || 'Strategic Assessee',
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
    preferredModel: profile.preferredModel || "inclusionai/ling-3.0-flash-fin:free"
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

export const authAPI = {
  login: async (email: string, password: string): Promise<UserAccount> => {
    await delay(400);
    const cleanEmail = email.toLowerCase().trim();
    const hashedPassword = await hashPassword(password);

    let authUserId: string | null = null;
    let authErrorMsg: string | null = null;

    // 1. Authenticate via Supabase GoTrue Auth
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password
      });

      if (!authError && authData?.user) {
        authUserId = authData.user.id;
      } else if (authError) {
        authErrorMsg = authError.message;
        console.warn('[Supabase Auth] signInWithPassword notice:', authError.message, authError.status);
      }
    } catch (netErr: any) {
      console.warn('[Supabase Auth] Network warning during signInWithPassword:', netErr);
    }

    // 2. Query public.users table in Supabase
    try {
      let query = supabase.from('users').select('*');
      if (authUserId) {
        query = query.or(`id.eq.${authUserId},email.eq.${cleanEmail}`);
      } else {
        query = query.eq('email', cleanEmail);
      }

      const { data: dbUser, error: dbError } = await query.maybeSingle();

      if (!dbError && dbUser) {
        const isPasswordMatch = 
          authUserId !== null || 
          (Boolean(dbUser.password_hash) && dbUser.password_hash === hashedPassword) || 
          (Boolean(dbUser.passwordHash) && dbUser.passwordHash === hashedPassword);

        if (isPasswordMatch) {
          // If authenticated via Supabase GoTrue Auth and password_hash wasn't set, update it now
          if (authUserId !== null && !dbUser.password_hash) {
            try {
              await supabase.from('users').update({ 
                password_hash: hashedPassword, 
                updated_at: new Date().toISOString() 
              }).eq('id', dbUser.id);
            } catch {}
          }

          const userAccount: UserAccount = {
            id: dbUser.id || authUserId || crypto.randomUUID(),
            email: cleanEmail,
            passwordHash: hashedPassword,
            name: dbUser.name || 'CA Client',
            profile: ensureProfileDefaults(dbUser.profile || { name: dbUser.name, email: cleanEmail })
          };

          // Cache locally
          const usersRaw = localStorage.getItem(DB_KEY_USERS);
          const users: UserAccount[] = usersRaw ? JSON.parse(usersRaw) : [];
          const existingIdx = users.findIndex(u => u.email.toLowerCase() === cleanEmail);
          if (existingIdx !== -1) {
            users[existingIdx] = userAccount;
          } else {
            users.push(userAccount);
          }
          localStorage.setItem(DB_KEY_USERS, JSON.stringify(users));
          localStorage.setItem(DB_KEY_SESSION, JSON.stringify(userAccount));
          return deepHydrate(userAccount);
        }
      } else if (authUserId) {
        // User is authenticated in Supabase Auth but profile row is missing: create it
        const newProfile = ensureProfileDefaults({ email: cleanEmail, name: 'CA Client' });
        const userAccount: UserAccount = {
          id: authUserId,
          email: cleanEmail,
          passwordHash: hashedPassword,
          name: 'CA Client',
          profile: newProfile
        };

        try {
          await supabase.from('users').upsert({
            id: authUserId,
            email: cleanEmail,
            name: 'CA Client',
            password_hash: hashedPassword,
            profile: newProfile,
            updated_at: new Date().toISOString()
          });
        } catch (saveErr) {
          console.warn('[Supabase Auth] Profile creation warning:', saveErr);
        }

        localStorage.setItem(DB_KEY_SESSION, JSON.stringify(userAccount));
        return deepHydrate(userAccount);
      }
    } catch (err) {
      console.warn('[Supabase Auth] User verification error:', err);
    }

    // 3. Fallback to local offline cache
    const usersRaw = localStorage.getItem(DB_KEY_USERS);
    const users: UserAccount[] = usersRaw ? JSON.parse(usersRaw) : [];
    const localUser = users.find(u => u.email.toLowerCase() === cleanEmail && u.passwordHash === hashedPassword);
    if (localUser) {
      const hydratedUser = deepHydrate(localUser);
      localStorage.setItem(DB_KEY_SESSION, JSON.stringify(hydratedUser));
      return hydratedUser;
    }

    throw new Error(authErrorMsg || 'Invalid email or access key. Please verify your credentials.');
  },

  register: async (email: string, password: string, name: string): Promise<UserAccount> => {
    await delay(600);
    const cleanEmail = email.toLowerCase().trim();
    const cleanName = name.trim();
    const hashedPassword = await hashPassword(password);

    let authUserId: string = crypto.randomUUID();

    // 1. Register with Supabase GoTrue Auth
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { name: cleanName }
        }
      });

      if (authError) {
        // If already registered in auth, let the user know
        if (authError.message.toLowerCase().includes('already registered')) {
          throw new Error('An account with this email already exists in Supabase. Please switch to Sign In.');
        }
        console.warn('[Supabase Auth] signUp warning:', authError.message);
      }

      if (authData?.user?.id) {
        authUserId = authData.user.id;
      }
    } catch (err: any) {
      if (err.message && err.message.includes('already exists')) {
        throw err;
      }
      console.warn('[Supabase Auth] signUp call exception:', err);
    }

    // 2. Initialize default profile
    const newProfile: UserProfile = {
      id: authUserId,
      email: cleanEmail,
      name: cleanName,
      phoneNumber: '',
      designation: 'Executive',
      companyName: '',
      businessAddress: '',
      industryType: '',
      avatarUrl: '',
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

    const newAccount: UserAccount = {
      id: authUserId,
      email: cleanEmail,
      passwordHash: hashedPassword,
      name: cleanName,
      profile: newProfile
    };

    // 3. Save to Supabase public.users table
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

    // 4. Cache locally
    const usersRaw = localStorage.getItem(DB_KEY_USERS);
    const users: UserAccount[] = usersRaw ? JSON.parse(usersRaw) : [];
    users.push(newAccount);
    localStorage.setItem(DB_KEY_USERS, JSON.stringify(users));
    localStorage.setItem(DB_KEY_SESSION, JSON.stringify(newAccount));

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

  getAccountByEmailOrId: async (email: string, id?: string): Promise<UserAccount | null> => {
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
          name: data.name || 'CA Client',
          passwordHash: data.password_hash || data.passwordHash || '',
          profile: ensureProfileDefaults(data.profile || { name: data.name, email: cleanEmail })
        };
        localStorage.setItem(DB_KEY_SESSION, JSON.stringify(account));
        return deepHydrate(account);
      }
    } catch (err) {
      console.warn('[Supabase Auth] getAccountByEmailOrId error:', err);
    }
    return null;
  },

  logout: async () => {
    localStorage.removeItem(DB_KEY_SESSION);
    await supabaseLogOut();
    await delay(100);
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
      const usersRaw = localStorage.getItem(DB_KEY_USERS);
      const users: UserAccount[] = usersRaw ? JSON.parse(usersRaw) : [];
      const idx = users.findIndex(u => u.id === accountId);

      let existingProfile = updates as UserProfile;
      if (idx !== -1) {
        existingProfile = users[idx].profile;
      }
      const updatedProfile = { ...existingProfile, ...updates };

      const updatedUser: UserAccount = {
        id: accountId,
        email: updatedProfile.email || 'user@ca.app',
        passwordHash: 'saved_hashed',
        name: updates.name || updatedProfile.name || 'CA User',
        profile: updatedProfile
      };

      // Sync to Supabase: Dual-channel (Direct Client SDK + Server-side Proxy)
      try {
        await supabase.from('users').upsert({
          id: accountId,
          email: updatedProfile.email,
          name: updatedProfile.name,
          profile: updatedProfile,
          updated_at: new Date().toISOString()
        });
      } catch (err) {
        console.warn('[Supabase Direct] Profile sync notice:', err);
      }

      try {
        fetch('/api/user/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: accountId,
            email: updatedProfile.email,
            name: updatedProfile.name,
            profile: updatedProfile
          })
        }).catch(() => {});
      } catch (err) {
        console.warn('[Backend Supabase Proxy] Notice:', err);
      }

      if (idx !== -1) {
        users[idx] = updatedUser;
      } else {
        users.push(updatedUser);
      }
      localStorage.setItem(DB_KEY_USERS, JSON.stringify(users));
      
      const activeSession = authAPI.getSession();
      if (activeSession && activeSession.id === accountId) {
        localStorage.setItem(DB_KEY_SESSION, JSON.stringify(updatedUser));
      }

      syncService.publish('PROFILE_UPDATED', updatedProfile, 'userAPI');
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
    if (res.ok) {
      return await res.json();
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

    const data = await res.json();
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
