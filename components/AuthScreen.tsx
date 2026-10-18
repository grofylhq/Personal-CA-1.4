import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserAccount } from '../types';
import { authAPI } from '../services/database';
import { StructureFlowCollection } from "@designcodeio/threeui";
import "@designcodeio/threeui/style.css";
import { 
  Mail, Lock, ArrowRight, UserPlus, KeyRound,
  Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, 
  ShieldCheck, Zap, ChevronLeft, Sun, Moon, Sparkles
} from 'lucide-react';

interface AuthScreenProps {
  onLogin: (account: UserAccount) => void;
  onBack?: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

type AuthMode = 'signin' | 'signup' | 'forgot_password' | 'otp';

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, onBack, theme, onToggleTheme }) => {
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Local theme state fallback if not passed directly
  const [internalTheme, setInternalTheme] = useState<'light' | 'dark'>(() => {
    if (theme) return theme;
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark';
    }
    return (localStorage.getItem('theme') as 'light' | 'dark') || 'dark';
  });

  const activeTheme = theme || internalTheme;

  useEffect(() => {
    const handleAuthMessage = async (event: MessageEvent) => {
      try {
        const parsedOrigin = new URL(event.origin);
        const host = parsedOrigin.hostname.toLowerCase();
        const isTrustedOrigin =
          event.origin === window.location.origin ||
          host === 'localhost' ||
          host === '127.0.0.1' ||
          host === 'personalca.vercel.app' ||
          host.endsWith('.vercel.app') ||
          host.endsWith('.run.app');
        if (!isTrustedOrigin) {
          return;
        }
      } catch {
        return;
      }

      if (event.data?.type === 'OAUTH_AUTH_SUCCESS' && event.data?.user) {
        setIsLoading(true);
        setError('');
        try {
          const userAccount = await authAPI.loginWithAuth0(event.data.user);
          setSuccessMessage('Auth0 authentication verified! Loading session...');
          setTimeout(() => {
            onLogin(userAccount);
          }, 400);
        } catch (err: any) {
          setError(err.message || 'Failed to complete Auth0 session login.');
        } finally {
          setIsLoading(false);
        }
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        setError(event.data.message || 'Auth0 authentication was declined.');
        setIsLoading(false);
      }
    };

    window.addEventListener('message', handleAuthMessage);
    return () => window.removeEventListener('message', handleAuthMessage);
  }, [onLogin]);

  const handleAuth0Login = async () => {
    setError('');
    setSuccessMessage('');
    setIsLoading(true);
    try {
      const redirectUri = `${window.location.origin}/auth/callback`;
      const res = await fetch(`/api/auth/auth0/url?redirect_uri=${encodeURIComponent(redirectUri)}`);
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const text = await res.text().catch(() => '');
        throw new Error(text && text.length < 120 ? text : 'Auth0 service returned an invalid response format.');
      }
      const data = await res.json();

      if (!data.configured || !data.url) {
        setError('Auth0 is not yet configured. Please set AUTH0_DOMAIN and AUTH0_CLIENT_ID in your environment variables.');
        setIsLoading(false);
        return;
      }

      const width = 500;
      const height = 650;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;

      const popup = window.open(
        data.url,
        'auth0_login_popup',
        `width=${width},height=${height},left=${left},top=${top},status=0,toolbar=0,menubar=0`
      );

      if (!popup) {
        setError('Popup was blocked by your browser. Please allow popups for this site to sign in with Auth0.');
        setIsLoading(false);
      } else {
        setSuccessMessage('Auth0 login window opened. Please complete authentication in the popup.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to initiate Auth0 authentication.');
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setError('');
    setSuccessMessage('');
  }, [authMode]);

  const handleSendOtp = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please provide a valid email address to receive authentication code.');
      return;
    }
    setIsLoading(true);
    setError('');
    setSuccessMessage('');
    try {
      const res = await authAPI.sendMagicLink(cleanEmail);
      setIsOtpSent(true);
      setSuccessMessage(res.message || `Authentication code sent to ${cleanEmail}. Enter code below to sign in.`);
    } catch (err: any) {
      setError(err.message || 'Failed to dispatch email code. Please check your email address.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    
    if (!cleanEmail) {
      setError('Please provide a valid email address.');
      return;
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a standard valid email format.');
      return;
    }

    if (authMode === 'otp') {
      if (!isOtpSent) {
        await handleSendOtp();
        return;
      }
      if (!otpCode || otpCode.trim().length < 6) {
        setError('Please enter the 6-digit confirmation code from your email.');
        return;
      }
      setIsLoading(true);
      try {
        const user = await authAPI.verifyOtp(cleanEmail, otpCode.trim());
        onLogin(user);
      } catch (err: any) {
        setError(err.message || 'Invalid or expired authentication code.');
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (authMode === 'signin' || authMode === 'signup' || authMode === 'forgot_password') {
      if (!password) {
        setError(authMode === 'forgot_password' ? 'Please enter a new access key.' : 'Access key (password) is required.');
        return;
      }
      if (password.length < 6) {
        setError('Access key must be at least 6 characters.');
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
        // Direct seamless access key reset & immediate login
        const user = await authAPI.resetPasswordAndLogin(cleanEmail, password);
        setSuccessMessage('Access key successfully updated. Signing you in...');
        setTimeout(() => {
          onLogin(user);
        }, 500);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication error. Please verify credentials.');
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

        {/* Form Card (Liquid Glass & Glassmorphism with Apple Spring entrance) */}
        <motion.div 
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 28, mass: 0.9 }}
          className="w-full backdrop-blur-2xl sm:backdrop-blur-3xl bg-white/75 dark:bg-white/[0.03] rounded-[2rem] p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.06),inset_0_1px_1px_0_rgba(255,255,255,0.8)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.2),inset_0_0_20px_0_rgba(255,255,255,0.02),0_30px_70px_rgba(0,0,0,0.7)] border border-white/60 dark:border-white/[0.12] hover:border-slate-300 dark:hover:border-white/20 relative overflow-hidden transition-all duration-300"
        >
          {/* Liquid Glass Internal Highlight Sheen */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/50 via-white/10 to-transparent dark:from-white/[0.08] dark:via-white/[0.01] dark:to-transparent pointer-events-none rounded-[2rem]" />

          {/* Top Border Subtle Highlight */}
          <div 
            className="absolute top-0 left-0 right-0 h-[2px] opacity-80 pointer-events-none"
            style={{
              background: `radial-gradient(350px circle at 50% 0%, rgba(6, 182, 212, 0.8), rgba(99, 102, 241, 0.4), transparent 70%)`
            }}
          />

          {/* Mode Switcher with Apple Sliding Pill */}
          <div className="relative z-10 grid grid-cols-3 p-1 bg-slate-900/[0.04] dark:bg-white/[0.04] backdrop-blur-xl rounded-2xl mb-4 border border-slate-200/60 dark:border-white/[0.08] shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] transition-colors">
            {(['signin', 'signup', 'forgot_password'] as const).map((mode) => {
              const isActive = authMode === mode;
              const label = mode === 'signin' ? 'Sign In' : mode === 'signup' ? 'Register' : 'Reset Key';
              return (
                <button 
                  key={mode}
                  type="button"
                  onClick={() => { if (!isLoading) { setAuthMode(mode); setError(''); } }}
                  className={`relative z-10 py-2 text-[10px] font-mono font-bold uppercase tracking-wider rounded-xl transition-colors duration-200 cursor-pointer flex items-center justify-center ${
                    isActive 
                      ? 'text-slate-900 dark:text-white' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeAuthModeIndicator"
                      className="absolute inset-0 bg-white/95 dark:bg-white/15 rounded-xl shadow-xs border border-slate-200/80 dark:border-white/10 backdrop-blur-md"
                      transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Quick SSO with Auth0 */}
          <div className="relative z-10 mb-5">
            <button
              type="button"
              onClick={handleAuth0Login}
              disabled={isLoading}
              className="w-full h-11 rounded-xl bg-white/90 dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-slate-800 dark:text-white border border-slate-200 dark:border-white/15 text-xs font-semibold flex items-center justify-center gap-2.5 transition-all shadow-xs hover:shadow active:scale-[0.99] disabled:opacity-60 cursor-pointer group"
            >
              <svg className="w-4 h-4 shrink-0 text-[#EB5424] group-hover:scale-105 transition-transform" viewBox="0 0 24 24" fill="currentColor">
                <path d="M21.98 12c0-2.35-.87-4.5-2.31-6.14l-3.1 3.55c.78.89 1.25 2.05 1.25 3.32 0 2.82-2.29 5.11-5.11 5.11s-5.11-2.29-5.11-5.11c0-1.27.47-2.43 1.25-3.32l-3.1-3.55C4.41 7.5 3.54 9.65 3.54 12c0 4.81 3.73 8.74 8.46 8.98V12h9.98zm-9.98-9C7.27 3 3.54 6.93 3.54 11.74l3.1 3.55C7.42 13.02 8.89 11.5 10.71 11.5c1.47 0 2.76.62 3.66 1.62l3.1-3.55C15.93 7.82 14.07 3 12 3z"/>
              </svg>
              <span>Continue with Auth0</span>
            </button>

            <div className="relative flex items-center justify-center my-3.5">
              <div className="border-t border-slate-200 dark:border-white/10 w-full"></div>
              <span className="bg-white/80 dark:bg-[#0c0c0e] px-2 text-[9px] font-mono text-slate-400 dark:text-slate-500 uppercase tracking-widest relative z-10 shrink-0">
                Or with access key
              </span>
            </div>
          </div>

          <div className="relative z-10 mb-6 text-center">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 dark:bg-cyan-400/10 border border-cyan-500/20 text-[10px] font-mono font-bold text-cyan-700 dark:text-cyan-300 uppercase tracking-widest mb-2">
              Statutory Substrate v0.1
            </div>
            <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-950 dark:text-white tracking-tight">
              {authMode === 'signin' && 'Welcome Back.'}
              {authMode === 'signup' && 'Create Account.'}
              {authMode === 'forgot_password' && 'Reset Access Key.'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#8F9098] mt-1 font-medium">
              {authMode === 'signin' && 'Sign in to access your statutory financial intelligence.'}
              {authMode === 'signup' && 'Deploy your personal CA cloud identity.'}
              {authMode === 'forgot_password' && 'Enter your registered email and choose a new access key to sign in immediately.'}
            </p>
          </div>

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

            <div className="space-y-1.5">
              <div className="flex justify-between items-center ml-1">
                <label className="text-[10px] font-mono font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-widest">
                  {authMode === 'forgot_password' ? 'New Access Key (Password)' : 'Access Key (Password)'}
                </label>
                {authMode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => { setAuthMode('forgot_password'); setError(''); }}
                    className="text-[10px] font-mono font-bold text-cyan-600 dark:text-cyan-400 hover:underline transition-colors cursor-pointer"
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
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
                  disabled={isLoading}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-700 dark:text-rose-300 text-xs font-semibold backdrop-blur-md space-y-2">
                <div className="flex items-start gap-2.5">
                  <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-500 dark:text-rose-400" />
                  <span>{error}</span>
                </div>
                {error.includes('already exists') && (
                  <div className="flex items-center gap-2 pt-1 border-t border-rose-500/20 text-[11px] font-mono">
                    <button
                      type="button"
                      onClick={() => { setAuthMode('signin'); setError(''); }}
                      className="px-2.5 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-800 dark:text-rose-200 font-bold underline transition-colors cursor-pointer"
                    >
                      Sign In with this email →
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAuthMode('forgot_password'); setError(''); }}
                      className="px-2.5 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-800 dark:text-rose-200 font-bold underline transition-colors cursor-pointer"
                    >
                      Reset Key →
                    </button>
                  </div>
                )}
                {error.includes('Incorrect access key') && (
                  <div className="flex items-center gap-2 pt-1 border-t border-rose-500/20 text-[11px] font-mono">
                    <span>Forgot your key?</span>
                    <button
                      type="button"
                      onClick={() => { setAuthMode('forgot_password'); setError(''); }}
                      className="px-2.5 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-800 dark:text-rose-200 font-bold underline transition-colors cursor-pointer"
                    >
                      Reset Access Key Now →
                    </button>
                  </div>
                )}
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
                  {authMode === 'forgot_password' && 'Update Key & Sign In'}
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </span>
              )}
            </button>
          </form>

          {authMode === 'forgot_password' && (
            <div className="relative z-10 mt-4 text-center">
              <button
                type="button"
                onClick={() => { setAuthMode('signin'); setError(''); }}
                className="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
              >
                ← Return to Sign In
              </button>
            </div>
          )}

          <div className="relative z-10 mt-7 pt-5 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-center gap-2 text-slate-600 dark:text-zinc-400 text-[11px] font-mono">
            <Zap size={13} className="text-cyan-600 dark:text-cyan-400 shrink-0" />
            <span>Supabase Cloud Auth &amp; Row Level Security</span>
          </div>
        </motion.div>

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
