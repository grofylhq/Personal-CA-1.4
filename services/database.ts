import { UserAccount, UserProfile, SubscriptionTier } from '../types';
import { supabase, signInWithGoogle as supabaseGoogleSignIn, logOut as supabaseLogOut } from '../utils/supabase';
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
    subscription: profile.subscription || { tier: 'free', messageCount: 0 }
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
    await delay(600);
    const cleanEmail = email.toLowerCase().trim();
    const hashedPassword = await hashPassword(password);

    // 1. Try Supabase User Lookup
    try {
      // Also establish Supabase Auth session if possible
      try {
        await supabase.auth.signInWithPassword({ email: cleanEmail, password });
      } catch (authErr) {
        // Continue to table check
      }

      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (!error && data && (data.password_hash === hashedPassword || data.passwordHash === hashedPassword || !data.password_hash)) {
        const userAccount: UserAccount = {
          id: data.id || data.uid,
          email: cleanEmail,
          passwordHash: hashedPassword,
          name: data.name || 'CA User',
          profile: data.profile || {}
        };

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
    } catch (err) {
      console.warn('[Supabase Auth] Cloud login query warning:', err);
    }

    // 2. Local Fallback authentication
    const usersRaw = localStorage.getItem(DB_KEY_USERS);
    const users: UserAccount[] = usersRaw ? JSON.parse(usersRaw) : [];
    
    const user = users.find(u => u.email.toLowerCase() === cleanEmail && u.passwordHash === hashedPassword);
    if (!user) {
      throw new Error('Invalid Credentials / Identity Node Mismatch');
    }
    
    const hydratedUser = deepHydrate(user);
    localStorage.setItem(DB_KEY_SESSION, JSON.stringify(hydratedUser));
    return hydratedUser;
  },

  loginWithGoogle: async (): Promise<UserAccount> => {
    try {
      await supabaseGoogleSignIn();
      const cleanEmail = 'investor.demo@gmail.com';
      const accountId = 'google_user_' + Date.now();

      // Initialize default profile
      let userProfile: UserProfile = {
        id: accountId,
        email: cleanEmail,
        name: 'Google User',
        phoneNumber: '',
        designation: 'Strategic Investor',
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

      // Check if profile exists in Supabase
      try {
        const { data } = await supabase.from('users').select('*').eq('id', accountId).maybeSingle();
        if (data && data.profile) {
          userProfile = ensureProfileDefaults(data.profile);
        } else {
          try {
            await supabase.from('users').upsert({
              id: accountId,
              email: cleanEmail,
              name: 'Google User',
              password_hash: 'google_supabase_linked',
              profile: userProfile,
              updated_at: new Date().toISOString()
            });
          } catch (writeErr) {
            console.warn('[Supabase Auth] Cloud profile write warning:', writeErr);
          }
        }
      } catch (readErr) {
        console.warn('[Supabase Auth] Cloud profile read warning:', readErr);
      }

      const userAccount: UserAccount = {
        id: accountId,
        email: cleanEmail,
        passwordHash: 'google_supabase_linked',
        name: 'Google User',
        profile: userProfile
      };

      localStorage.setItem(DB_KEY_SESSION, JSON.stringify(userAccount));
      return deepHydrate(userAccount);
    } catch (err: any) {
      console.error('[Supabase Auth] loginWithGoogle error:', err);
      throw new Error(err.message || 'Google Authentication Failed');
    }
  },

  register: async (email: string, password: string, name: string): Promise<UserAccount> => {
    await delay(800);
    const cleanEmail = email.toLowerCase().trim();
    const hashedPassword = await hashPassword(password);
    const accountId = crypto.randomUUID();

    const newProfile: UserProfile = {
      id: accountId,
      email: cleanEmail,
      name: name.trim(),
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
      id: accountId,
      email: cleanEmail,
      passwordHash: hashedPassword,
      name: name.trim(),
      profile: newProfile
    };

    // Save to Supabase (Both Supabase Auth and public.users table)
    try {
      try {
        await supabase.auth.signUp({
          email: cleanEmail,
          password: password,
          options: {
            data: { name: name.trim() }
          }
        });
      } catch (authErr) {
        console.warn('[Supabase Auth] auth.signUp warning:', authErr);
      }

      await supabase.from('users').upsert({
        id: accountId,
        email: cleanEmail,
        name: name.trim(),
        password_hash: hashedPassword,
        profile: newProfile,
        updated_at: new Date().toISOString()
      });
    } catch (err) {
      console.warn('[Supabase Auth] Save profile error:', err);
    }

    // Local fallback persistence
    const usersRaw = localStorage.getItem(DB_KEY_USERS);
    const users: UserAccount[] = usersRaw ? JSON.parse(usersRaw) : [];
    users.push(newAccount);
    localStorage.setItem(DB_KEY_USERS, JSON.stringify(users));
    localStorage.setItem(DB_KEY_SESSION, JSON.stringify(newAccount));

    return deepHydrate(newAccount);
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

      // Sync to Supabase
      try {
        await supabase.from('users').upsert({
          id: accountId,
          email: updatedProfile.email,
          name: updatedProfile.name,
          profile: updatedProfile,
          updated_at: new Date().toISOString()
        });
      } catch (err) {
        console.warn('[Supabase] Profile sync warning:', err);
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
