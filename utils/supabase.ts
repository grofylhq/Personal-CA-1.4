import { createClient } from '@supabase/supabase-js';

const defaultUrl = 'https://hogwuxhdarcezbiwkklv.supabase.co';
const defaultKey = 'sb_publishable_rBhMrVgXUtwq1xiCyI38pQ_HLfP_1Db';

export const supabaseUrl =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SUPABASE_URL) ||
  (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_URL) ||
  (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_SUPABASE_URL) ||
  defaultUrl;

export const supabaseKey =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SUPABASE_PUBLISHABLE_KEY) ||
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SUPABASE_ANON_KEY) ||
  (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_PUBLISHABLE_KEY) ||
  (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_ANON_KEY) ||
  (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ||
  defaultKey;

export const supabase = createClient(supabaseUrl, supabaseKey);

// Supabase Sign Out helper
export const logOut = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) console.error('[Supabase Auth] Sign out error:', error);
  } catch (err) {
    console.error('[Supabase Auth] Sign out exception:', err);
  }
};
