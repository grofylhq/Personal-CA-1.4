import React, { useState, useEffect } from 'react';
import { UserAccount } from '../types';
import { authAPI } from '../services/database';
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

  const [mousePos, setMousePos] = useState({ x: 50, y: 40 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    const x = Math.round((clientX / Math.max(innerWidth, 1)) * 100);
    const y = Math.round((clientY / Math.max(innerHeight, 1)) * 100);
    setMousePos({ x, y });
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!e.touches[0]) return;
    const { clientX, clientY } = e.touches[0];
    const { innerWidth, innerHeight } = window;
    const x = Math.round((clientX / Math.max(innerWidth, 1)) * 100);
    const y = Math.round((clientY / Math.max(innerHeight, 1)) * 100);
    setMousePos({ x, y });
  };

  return (
    <div 
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
      className="relative min-h-screen w-full bg-slate-50 dark:bg-[#050505] text-slate-900 dark:text-slate-100 flex flex-col font-sans overflow-x-hidden overflow-y-auto selection:bg-brand-500/30 selection:text-slate-900 dark:selection:text-white transition-colors duration-300"
    >
      {/* Interactive Gradient Background Canvas */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {/* Base Ambient Mesh */}
        <div className="absolute inset-0 bg-slate-50 dark:bg-[#050505] transition-colors duration-300" />

        {/* Dynamic Theme-Adapted Gradient Spotlight */}
        <div 
          className="absolute inset-0 transition-all duration-300 ease-out opacity-90 dark:opacity-80"
          style={{
            background: isDark
              ? `
                radial-gradient(850px circle at ${mousePos.x}% ${mousePos.y}%, rgba(20, 184, 166, 0.22), transparent 48%),
                radial-gradient(750px circle at ${100 - mousePos.x * 0.8}% ${100 - mousePos.y * 0.8}%, rgba(99, 102, 241, 0.18), transparent 50%),
                radial-gradient(650px circle at ${mousePos.x * 0.6 + 20}% ${100 - mousePos.y * 0.6}%, rgba(14, 165, 233, 0.14), transparent 45%),
                radial-gradient(550px circle at 50% 50%, rgba(13, 148, 136, 0.12), transparent 50%)
              `
              : `
                radial-gradient(850px circle at ${mousePos.x}% ${mousePos.y}%, rgba(20, 184, 166, 0.16), transparent 52%),
                radial-gradient(750px circle at ${100 - mousePos.x * 0.8}% ${100 - mousePos.y * 0.8}%, rgba(99, 102, 241, 0.12), transparent 55%),
                radial-gradient(650px circle at ${mousePos.x * 0.6 + 20}% ${100 - mousePos.y * 0.6}%, rgba(45, 212, 191, 0.14), transparent 50%),
                radial-gradient(550px circle at 50% 50%, rgba(204, 251, 241, 0.6), transparent 60%)
              `
          }}
        />

        {/* Floating Glowing Gradient Orbs */}
        <div 
          className={`absolute w-[500px] h-[500px] rounded-full blur-[130px] pointer-events-none transition-transform duration-700 ease-out ${
            isDark 
              ? 'bg-gradient-to-tr from-brand-500/20 via-teal-400/15 to-transparent' 
              : 'bg-gradient-to-tr from-brand-300/30 via-teal-200/25 to-transparent'
          }`}
          style={{
            top: `${Math.max(15, Math.min(70, mousePos.y * 0.7))}%`,
            left: `${Math.max(15, Math.min(70, mousePos.x * 0.7))}%`,
            transform: 'translate(-50%, -50%)'
          }}
        />

        <div 
          className={`absolute w-[600px] h-[600px] rounded-full blur-[140px] pointer-events-none transition-transform duration-1000 ease-out ${
            isDark 
              ? 'bg-gradient-to-br from-indigo-600/18 via-sky-500/12 to-purple-600/15' 
              : 'bg-gradient-to-br from-indigo-300/20 via-sky-200/20 to-purple-200/15'
          }`}
          style={{
            top: `${Math.max(25, Math.min(75, 100 - mousePos.y * 0.6))}%`,
            left: `${Math.max(25, Math.min(80, 100 - mousePos.x * 0.6))}%`,
            transform: 'translate(-50%, -50%)'
          }}
        />

        {/* Architectural Dot Grid Overlay */}
        <div 
          className="absolute inset-0 opacity-[0.25] dark:opacity-[0.35] bg-[radial-gradient(#94a3b8_1px,transparent_1px)] dark:bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" 
        />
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

        <div className="flex items-center gap-3">
          <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-600 dark:text-brand-400 text-[10px] font-bold uppercase tracking-widest backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-500 dark:bg-brand-400 animate-pulse"></span>
            <span>Secured Cloud Core</span>
          </div>

          <button
            type="button"
            onClick={handleToggleTheme}
            className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/80 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/10 transition-all shadow-sm backdrop-blur-md cursor-pointer"
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-slate-700" />}
          </button>
        </div>
      </header>

      {/* Main Authentication Card Container */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8 sm:px-6 w-full max-w-md mx-auto">
        {/* Soft Ambient Halo behind Form Card */}
        <div 
          className="absolute w-[360px] h-[360px] rounded-full blur-[90px] bg-brand-500/15 dark:bg-brand-500/15 pointer-events-none transition-transform duration-500"
          style={{
            transform: `translate(${(mousePos.x - 50) * 0.25}px, ${(mousePos.y - 50) * 0.25}px)`
          }}
        />

        {/* Form Card */}
        <div className="w-full bg-white/90 dark:bg-[#0c1017]/85 backdrop-blur-2xl rounded-[2rem] p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.06)] dark:shadow-[0_25px_70px_rgba(0,0,0,0.6)] border border-slate-200/90 dark:border-white/10 relative overflow-hidden transition-all duration-300">
          {/* Top Border Spotlight */}
          <div 
            className="absolute top-0 left-0 right-0 h-[2px] opacity-70 transition-all duration-200 pointer-events-none"
            style={{
              background: `radial-gradient(350px circle at ${mousePos.x}% 0%, rgba(20, 184, 166, 0.7), transparent 70%)`
            }}
          />

          {/* Mode Switcher */}
          <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-white/5 rounded-2xl mb-6 border border-slate-200/80 dark:border-white/5 transition-colors">
            <button 
              type="button"
              onClick={() => !isLoading && setAuthMode('signin')}
              className={`py-2.5 text-[11px] font-bold uppercase tracking-wider rounded-xl transition-all ${
                authMode === 'signin' 
                  ? 'bg-white dark:bg-white/15 text-slate-900 dark:text-white shadow-sm border border-slate-200/70 dark:border-white/10' 
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button 
              type="button"
              onClick={() => !isLoading && setAuthMode('signup')}
              className={`py-2.5 text-[11px] font-bold uppercase tracking-wider rounded-xl transition-all ${
                authMode === 'signup' 
                  ? 'bg-white dark:bg-white/15 text-slate-900 dark:text-white shadow-sm border border-slate-200/70 dark:border-white/10' 
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Register
            </button>
          </div>

          <div className="mb-6 text-center">
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white tracking-tight">
              {authMode === 'signin' && 'Welcome Back.'}
              {authMode === 'signup' && 'Create Account.'}
              {authMode === 'forgot_password' && 'Recover Key.'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
              {authMode === 'signin' && 'Sign in to access your statutory financial intelligence.'}
              {authMode === 'signup' && 'Deploy your personal CA cloud identity.'}
              {authMode === 'forgot_password' && 'Enter your email to receive key reset steps.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {authMode === 'signup' && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest ml-1">
                  Full / Legal Entity Name
                </label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors z-10">
                    <UserPlus size={16} />
                  </div>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-12 bg-slate-50/90 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl pl-11 pr-4 text-sm font-semibold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    placeholder="e.g. Tarun Suthar"
                    disabled={isLoading}
                    autoComplete="name"
                    required
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest ml-1">
                Email Address
              </label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors z-10">
                  <Mail size={16} />
                </div>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 bg-slate-50/90 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl pl-11 pr-4 text-sm font-semibold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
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
                  <label className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest">
                    Access Key (Password)
                  </label>
                  {authMode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => setAuthMode('forgot_password')}
                      className="text-[10px] font-bold text-brand-600 dark:text-brand-400 hover:underline transition-colors"
                    >
                      Forgot Key?
                    </button>
                  )}
                </div>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors z-10">
                    <Lock size={16} />
                  </div>
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-12 bg-slate-50/90 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl pl-11 pr-11 text-sm font-semibold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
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
              <div className="flex items-start gap-3 p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 rounded-xl text-rose-700 dark:text-rose-300 text-xs font-semibold animate-slide-up">
                <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-500 dark:text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            {successMessage && (
              <div className="flex items-start gap-3 p-3.5 bg-brand-50 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-800/50 rounded-xl text-brand-800 dark:text-brand-300 text-xs font-semibold animate-slide-up">
                <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-brand-600 dark:text-brand-400" />
                <span>{successMessage}</span>
              </div>
            )}

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-brand-500 dark:hover:bg-brand-400 dark:text-slate-950 font-display font-bold text-xs uppercase tracking-[0.2em] shadow-lg shadow-slate-900/10 dark:shadow-brand-500/20 hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 flex items-center justify-center gap-2.5 disabled:opacity-80 disabled:cursor-wait group relative overflow-hidden mt-4 cursor-pointer"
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
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => setAuthMode('signin')}
                className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
              >
                ← Return to Sign In
              </button>
            </div>
          )}

          <div className="mt-7 pt-5 border-t border-slate-100 dark:border-white/10 flex items-center justify-center gap-2 text-slate-500 dark:text-slate-400 text-[11px] font-medium">
            <Zap size={13} className="text-brand-500 shrink-0" />
            <span>Supabase Cloud Auth & Row Level Security</span>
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
