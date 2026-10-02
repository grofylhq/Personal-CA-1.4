import React, { useState, useEffect } from 'react';
import { UserAccount } from '../types';
import { authAPI } from '../services/database';
import { StructureFlowCollection } from "@designcodeio/threeui";
import "@designcodeio/threeui/style.css";
import { 
  Mail, Lock, ArrowRight, UserPlus, 
  Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, 
  ShieldCheck, Zap, ChevronLeft, Sun, Moon
} from 'lucide-react';

interface AuthScreenProps {
  onLogin: (account: UserAccount) => void;
  onBack?: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

type AuthMode = 'signin' | 'signup' | 'forgot_password';

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, onBack, theme, onToggleTheme }) => {
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Local theme state fallback if not passed directly
  const [internalTheme, setInternalTheme] = useState<'light' | 'dark'>(() => {
    if (theme) return theme;
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark';
    }
    return (localStorage.getItem('theme') as 'light' | 'dark') || 'dark';
  });

  const activeTheme = theme || internalTheme;
  const isDark = activeTheme === 'dark';

  const handleToggleTheme = () => {
    if (onToggleTheme) {
      onToggleTheme();
    } else {
      const nextTheme = activeTheme === 'dark' ? 'light' : 'dark';
      setInternalTheme(nextTheme);
      if (nextTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      localStorage.setItem('theme', nextTheme);
    }
  };

  useEffect(() => {
    setError('');
    setSuccessMessage('');
  }, [authMode]);

  // Ensure Google Identity Services script is available
  useEffect(() => {
    if (typeof window !== 'undefined' && !(window as any).google?.accounts) {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  }, []);

  const handleGoogleSignIn = async () => {
    setError('');
    setSuccessMessage('');
    setIsGoogleLoading(true);

    try {
      const googleClientId = "274217074714-64m8up8rh6br39upq91i1n2bmjifikhn.apps.googleusercontent.com";
      const g = (window as any).google;

      if (g?.accounts?.oauth2) {
        const client = g.accounts.oauth2.initCodeClient({
          client_id: googleClientId,
          scope: 'openid email profile',
          ux_mode: 'popup',
          callback: async (response: any) => {
            if (response.code) {
              try {
                const user = await authAPI.loginWithGoogle({ code: response.code });
                onLogin(user);
              } catch (err: any) {
                setError(err.message || 'Google authentication failed.');
              } finally {
                setIsGoogleLoading(false);
              }
            } else if (response.error) {
              setIsGoogleLoading(false);
              if (response.error !== 'popup_closed_by_user') {
                setError('Google sign-in popup closed or failed.');
              }
            }
          },
          error_callback: (err: any) => {
            console.warn('[GIS] Popup error:', err);
            setIsGoogleLoading(false);
            authAPI.loginWithGoogle().catch(e => setError(e.message));
          }
        });
        client.requestCode();
        return;
      }

      // Direct Supabase OAuth redirect fallback
      await authAPI.loginWithGoogle();
    } catch (err: any) {
      setError(err.message || 'Failed to authenticate with Google.');
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    
    const cleanEmail = email.trim();
    const cleanName = name.trim();
    
    if (!cleanEmail) {
      setError('Please provide a valid email address.');
      return;
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a standard valid email format.');
      return;
    }

    if (authMode === 'signin' || authMode === 'signup') {
      if (!password) {
        setError('Access key (password) is required.');
        return;
      }
      if (authMode === 'signup' && password.length < 8) {
        setError('Password must be at least 8 characters for security.');
        return;
      }
    }
    
    if (authMode === 'signup' && !cleanName) {
      setError('Legal / Entity Name is required for registration.');
      return;
    }

    setIsLoading(true);

    try {
      if (authMode === 'signin') {
        const user = await authAPI.login(cleanEmail, password);
        onLogin(user);
      } else if (authMode === 'signup') {
        const user = await authAPI.register(cleanEmail, password, cleanName);
        onLogin(user);
      } else if (authMode === 'forgot_password') {
        const res = await authAPI.resetPassword(cleanEmail);
        setSuccessMessage(res.message);
      }
    } catch (err: any) {
      setError(err.message || 'Supabase authentication failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className="relative min-h-screen w-full bg-slate-50 dark:bg-[#050505] text-slate-900 dark:text-slate-100 flex flex-col font-sans overflow-x-hidden overflow-y-auto selection:bg-brand-500/30 selection:text-slate-900 dark:selection:text-white transition-colors duration-300"
    >
      {/* Background Canvas with StructureFlowCollection Fluid Field */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {/* Base Ambient Mesh */}
        <div className="absolute inset-0 bg-slate-50 dark:bg-[#050505] transition-colors duration-300" />

        {/* StructureFlowCollection Fluid Field Shader Frame */}
        <div className="shader-frame absolute inset-0 w-full h-full pointer-events-none opacity-85 dark:opacity-95">
          <StructureFlowCollection
            variant="fluid-field"
            hue={0}
            saturation={0.93}
            brightness={1.04}
          />
        </div>
      </div>

      {/* Top App Theme Bar */}
      <header className="relative z-20 w-full px-6 py-4 flex items-center justify-between max-w-6xl mx-auto">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/70 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/10 text-xs font-semibold backdrop-blur-md transition-all shadow-sm group"
          >
            <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to Home</span>
          </button>
        ) : (
          <div className="text-xs font-display font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            Personal CA
          </div>
        )}
      </header>

      {/* Main Authentication Card Container */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8 sm:px-6 w-full max-w-md mx-auto">
        {/* Soft Ambient Halo behind Form Card */}
        <div className="absolute w-[400px] h-[400px] rounded-full blur-[100px] bg-gradient-to-tr from-cyan-500/15 via-indigo-500/10 to-transparent pointer-events-none" />

        {/* Form Card (Liquid Glass & Glassmorphism) */}
        <div className="w-full backdrop-blur-2xl sm:backdrop-blur-3xl bg-white/75 dark:bg-white/[0.03] rounded-[2rem] p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.06),inset_0_1px_1px_0_rgba(255,255,255,0.8)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.2),inset_0_0_20px_0_rgba(255,255,255,0.02),0_30px_70px_rgba(0,0,0,0.7)] border border-white/60 dark:border-white/[0.12] hover:border-slate-300 dark:hover:border-white/20 relative overflow-hidden transition-all duration-300">
          {/* Liquid Glass Internal Highlight Sheen */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/50 via-white/10 to-transparent dark:from-white/[0.08] dark:via-white/[0.01] dark:to-transparent pointer-events-none rounded-[2rem]" />

          {/* Top Border Subtle Highlight */}
          <div 
            className="absolute top-0 left-0 right-0 h-[2px] opacity-80 pointer-events-none"
            style={{
              background: `radial-gradient(350px circle at 50% 0%, rgba(6, 182, 212, 0.8), rgba(99, 102, 241, 0.4), transparent 70%)`
            }}
          />

          {/* Mode Switcher */}
          <div className="relative z-10 grid grid-cols-2 p-1 bg-slate-900/[0.04] dark:bg-white/[0.04] backdrop-blur-xl rounded-2xl mb-6 border border-slate-200/60 dark:border-white/[0.08] shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] transition-colors">
            <button 
              type="button"
              onClick={() => !isLoading && setAuthMode('signin')}
              className={`py-2.5 text-[11px] font-mono font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                authMode === 'signin' 
                  ? 'bg-white/95 dark:bg-white/15 text-slate-900 dark:text-white shadow-xs dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] border border-slate-200/80 dark:border-white/10 backdrop-blur-md' 
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button 
              type="button"
              onClick={() => !isLoading && setAuthMode('signup')}
              className={`py-2.5 text-[11px] font-mono font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                authMode === 'signup' 
                  ? 'bg-white/95 dark:bg-white/15 text-slate-900 dark:text-white shadow-xs dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] border border-slate-200/80 dark:border-white/10 backdrop-blur-md' 
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Register
            </button>
          </div>

          <div className="relative z-10 mb-6 text-center">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 dark:bg-cyan-400/10 border border-cyan-500/20 text-[10px] font-mono font-bold text-cyan-700 dark:text-cyan-300 uppercase tracking-widest mb-2">
              Statutory Substrate v0.1
            </div>
            <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-950 dark:text-white tracking-tight">
              {authMode === 'signin' && 'Welcome Back.'}
              {authMode === 'signup' && 'Create Account.'}
              {authMode === 'forgot_password' && 'Recover Key.'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#8F9098] mt-1 font-medium">
              {authMode === 'signin' && 'Sign in to access your statutory financial intelligence.'}
              {authMode === 'signup' && 'Deploy your personal CA cloud identity.'}
              {authMode === 'forgot_password' && 'Enter your email to receive key reset steps.'}
            </p>
          </div>

          {/* Google Sign-In Primary Action */}
          {authMode !== 'forgot_password' && (
            <div className="relative z-10 space-y-4 mb-5">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isLoading || isGoogleLoading}
                className="w-full h-12 rounded-xl bg-white dark:bg-white/[0.06] hover:bg-slate-50 dark:hover:bg-white/[0.1] text-slate-800 dark:text-white border border-slate-300 dark:border-white/15 font-sans text-xs font-semibold shadow-xs hover:shadow-md transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer group active:scale-[0.99] disabled:opacity-70 disabled:cursor-wait"
              >
                {isGoogleLoading ? (
                  <Loader2 size={16} className="animate-spin text-cyan-600 dark:text-cyan-400" />
                ) : (
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.15z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.29 21.43 7.37 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.17 0 9.99 0 12s.46 3.83 1.26 5.42l4.02-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.29 2.57 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                    />
                  </svg>
                )}
                <span>{isGoogleLoading ? 'Connecting with Google...' : 'Continue with Google'}</span>
              </button>

              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-slate-200/80 dark:border-white/10" />
                <span className="absolute px-3 bg-white/90 dark:bg-[#121214] text-[9px] font-mono font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-widest backdrop-blur-md rounded-full">
                  or continue with credentials
                </span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="relative z-10 space-y-4">
            {authMode === 'signup' && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-widest ml-1">
                  Full / Legal Entity Name
                </label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-cyan-600 dark:group-focus-within:text-cyan-400 transition-colors z-10">
                    <UserPlus size={16} />
                  </div>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-12 bg-white/70 dark:bg-white/[0.04] backdrop-blur-xl border border-slate-200/80 dark:border-white/10 rounded-xl pl-11 pr-4 text-sm font-semibold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-white/[0.08] focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500/60 dark:focus:border-cyan-400/60 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-zinc-500 shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]"
                    placeholder="e.g. Tarun Suthar"
                    disabled={isLoading}
                    autoComplete="name"
                    required
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-widest ml-1">
                Email Address
              </label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-cyan-600 dark:group-focus-within:text-cyan-400 transition-colors z-10">
                  <Mail size={16} />
                </div>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 bg-white/70 dark:bg-white/[0.04] backdrop-blur-xl border border-slate-200/80 dark:border-white/10 rounded-xl pl-11 pr-4 text-sm font-semibold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-white/[0.08] focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500/60 dark:focus:border-cyan-400/60 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-zinc-500 shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]"
                  placeholder="name@domain.com"
                  required
                  disabled={isLoading}
                  autoComplete="email"
                />
              </div>
            </div>

            {(authMode === 'signin' || authMode === 'signup') && (
              <div className="space-y-1.5">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-[10px] font-mono font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-widest">
                    Access Key (Password)
                  </label>
                  {authMode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => setAuthMode('forgot_password')}
                      className="text-[10px] font-mono font-bold text-cyan-600 dark:text-cyan-400 hover:underline transition-colors"
                    >
                      Forgot Key?
                    </button>
                  )}
                </div>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-cyan-600 dark:group-focus-within:text-cyan-400 transition-colors z-10">
                    <Lock size={16} />
                  </div>
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-12 bg-white/70 dark:bg-white/[0.04] backdrop-blur-xl border border-slate-200/80 dark:border-white/10 rounded-xl pl-11 pr-11 text-sm font-semibold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-white/[0.08] focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500/60 dark:focus:border-cyan-400/60 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-zinc-500 shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]"
                    placeholder="••••••••"
                    required
                    disabled={isLoading}
                    autoComplete={authMode === 'signin' ? "current-password" : "new-password"}
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
                    disabled={isLoading}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-3 p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-700 dark:text-rose-300 text-xs font-semibold backdrop-blur-md">
                <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-500 dark:text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            {successMessage && (
              <div className="flex items-start gap-3 p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs font-semibold backdrop-blur-md">
                <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                <span>{successMessage}</span>
              </div>
            )}

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-gradient-to-r dark:from-cyan-500/20 dark:to-indigo-500/20 dark:hover:from-cyan-500/30 dark:hover:to-indigo-500/30 border border-slate-900 dark:border-cyan-400/40 dark:text-cyan-200 font-mono text-xs font-bold uppercase tracking-[0.2em] shadow-lg dark:shadow-[0_0_20px_rgba(6,182,212,0.2)] hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 flex items-center justify-center gap-2.5 disabled:opacity-80 disabled:cursor-wait group relative overflow-hidden mt-4 cursor-pointer"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              {isLoading ? (
                <div className="flex items-center gap-2.5 relative z-10">
                  <Loader2 size={16} className="animate-spin" />
                  <span>Processing...</span>
                </div>
              ) : (
                <span className="flex items-center gap-2.5 relative z-10">
                  {authMode === 'signin' && 'Sign In to Core'}
                  {authMode === 'signup' && 'Deploy Cloud Account'}
                  {authMode === 'forgot_password' && 'Send Reset Key'}
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </span>
              )}
            </button>
          </form>

          {authMode === 'forgot_password' && (
            <div className="relative z-10 mt-4 text-center">
              <button
                type="button"
                onClick={() => setAuthMode('signin')}
                className="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400 hover:underline"
              >
                ← Return to Sign In
              </button>
            </div>
          )}

          <div className="relative z-10 mt-7 pt-5 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-center gap-2 text-slate-600 dark:text-zinc-400 text-[11px] font-mono">
            <Zap size={13} className="text-cyan-600 dark:text-cyan-400 shrink-0" />
            <span>Supabase Cloud Auth &amp; Row Level Security</span>
          </div>
        </div>

        {/* Security & Token Info */}
        <div className="mt-6 text-center flex flex-col items-center gap-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 text-[9px] font-bold uppercase tracking-widest border border-brand-500/20 backdrop-blur-sm">
            <ShieldCheck size={12} /> Encrypted Session
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 max-w-[280px] leading-relaxed">
            Enterprise-grade TLS encryption and token lifecycle managed by Supabase.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
