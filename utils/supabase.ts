import { createClient } from '@supabase/supabase-js';

const defaultUrl = 'https://hogwuxhdarcezbiwkklv.supabase.co';
const defaultKey = 'sb_publishable_rBhMrVgXUtwq1xiCyI38pQ_HLfP_1Db';

const getEnvVar = (key: string): string => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
      return import.meta.env[key];
    }
  } catch {}
  try {
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key]!;
    }
  } catch {}
  return '';
};

export const supabaseUrl = 
  getEnvVar('VITE_SUPABASE_URL') || 
  getEnvVar('NEXT_PUBLIC_SUPABASE_URL') || 
  defaultUrl;

export const supabaseKey = 
  getEnvVar('VITE_SUPABASE_PUBLISHABLE_KEY') || 
  getEnvVar('VITE_SUPABASE_ANON_KEY') || 
  getEnvVar('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY') || 
  defaultKey;

export const supabase = createClient(supabaseUrl, supabaseKey);

// Supabase Google Auth helper
export const signInWithGoogle = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin
    }
  });
  if (error) throw error;
  return data;
};

// Supabase Sign Out helper
export const logOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) console.error('[Supabase Auth] Sign out error:', error);
};
