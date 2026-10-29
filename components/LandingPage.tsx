import React, { useState, useEffect } from 'react';
import { 
  Terminal, 
  ShieldCheck, 
  Cpu, 
  Layers, 
  ArrowUpRight, 
  Activity, 
  Code2, 
  Scale, 
  FileText, 
  Binary, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  Workflow, 
  ChevronRight, 
  ArrowRight, 
  Lock,
  Compass,
  Database,
  GitBranch,
  Shield,
  FileCheck2,
  ExternalLink,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Logo } from './Logo';
import { Scene } from './Scene';
import { PlasmaButtonShader } from './PlasmaButtonShader';
import { BlurReveal } from "@/components/ui/blur-reveal";
import { BorderBeam } from "@/components/ui/border-beam";
import { authAPI } from '../services/database';

export { Scene };

export interface CommunityMember {
  name: string;
  avatarUrl: string;
  role?: string;
}

const DEFAULT_REAL_MEMBERS: CommunityMember[] = [
  {
    name: "Tarun Suthar",
    avatarUrl: "https://lh3.googleusercontent.com/a/ACg8ocLQezotNLzQBkbDO2sqZnlRu6NkdCU9bAo3hN_RJTKCPGplgJI=s96-c",
    role: "Founder and CEO"
  },
  {
    name: "Grofyl",
    avatarUrl: "https://lh3.googleusercontent.com/a/ACg8ocKLc2M157Au4_uPBZ9i-eBu1psW4V8qH8W0-2DrgPrvHUXdfek=s96-c",
    role: "Corporate Finance"
  }
];

interface LandingPageProps {
  onGetStarted: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, theme, onToggleTheme }) => {
  // Mobile navigation drawer toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Real signed-in community users and dynamic count
  const [communityUsers, setCommunityUsers] = useState<CommunityMember[]>(DEFAULT_REAL_MEMBERS);
  const [totalUserCount, setTotalUserCount] = useState<number>(DEFAULT_REAL_MEMBERS.length);

  useEffect(() => {
    // 1. Fetch real signed-in users from backend / Supabase
    fetch('/api/community/signed-in-users')
      .then(res => res.json())
      .then(data => {
        if (data && data.success && Array.isArray(data.users) && data.users.length > 0) {
          const merged: CommunityMember[] = [...DEFAULT_REAL_MEMBERS];
          data.users.forEach((u: CommunityMember) => {
            const existing = merged.find(
              m => m.avatarUrl === u.avatarUrl || m.name.toLowerCase() === u.name.toLowerCase()
            );
            if (!existing) {
              merged.push(u);
            }
          });
          // Ensure Tarun Suthar is strictly displayed as "Founder and CEO"
          merged.forEach(m => {
            if (m.name.toLowerCase().includes('tarun')) {
              m.role = "Founder and CEO";
            }
          });
          setCommunityUsers(merged);
          if (typeof data.totalCount === 'number') {
            setTotalUserCount(Math.max(merged.length, data.totalCount));
          } else {
            setTotalUserCount(merged.length);
          }
        }
      })
      .catch(() => {});

    // 2. Also incorporate current active user session if signed in
    try {
      const activeSession = authAPI.getSession();
      const currentAvatar = activeSession?.profile?.avatarUrl;
      if (currentAvatar && typeof currentAvatar === 'string') {
        setCommunityUsers(prev => {
          if (prev.some(u => u.avatarUrl === currentAvatar)) return prev;
          const currentMember: CommunityMember = {
            name: activeSession.name || activeSession.profile?.name || 'You',
            avatarUrl: currentAvatar,
            role: activeSession.profile?.designation || 'Active Member'
          };
          const next = [...prev, currentMember];
          setTotalUserCount(next.length);
          return next;
        });
      }
    } catch (e) {}
  }, []);

  // Interactive state for the technical architecture layer inspector
  const [selectedLayer, setSelectedLayer] = useState<number>(1);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#f8fafc] text-slate-900 dark:bg-black dark:text-[#F5F5F5] font-sans selection:bg-brand-500 selection:text-white relative overflow-x-hidden transition-colors duration-200">
      
      {/* 3D Portal Field Shader Background */}
      <div 
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-65 dark:opacity-85 transition-opacity duration-700" 
        aria-hidden="true"
      >
        <Scene />
        {/* Atmospheric vignette ensuring optimal legibility of typography & liquid glass cards */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#f8fafc]/35 via-transparent to-[#f8fafc]/75 dark:from-black/40 dark:via-transparent dark:to-black/80 pointer-events-none" />
      </div>

      {/* Dynamic Subsurface Luminescent Plasma Orbs for Liquid Glass Refraction */}
      <div 
        className="hero-gradient pointer-events-none max-w-[90vw]" 
        style={{ top: '-140px', left: '10%', opacity: 0.45, background: 'radial-gradient(circle, rgba(13, 148, 136, 0.16) 0%, rgba(99, 102, 241, 0.12) 40%, transparent 70%)' }} 
      />
      <div 
        className="hero-gradient pointer-events-none max-w-[85vw]" 
        style={{ top: '35%', right: '-80px', width: '550px', height: '550px', opacity: 0.35, background: 'radial-gradient(circle, rgba(6, 182, 212, 0.18) 0%, rgba(139, 92, 246, 0.14) 40%, transparent 70%)' }} 
      />
      <div 
        className="hero-gradient pointer-events-none max-w-[85vw]" 
        style={{ top: '70%', left: '-100px', width: '500px', height: '500px', opacity: 0.3, background: 'radial-gradient(circle, rgba(99, 102, 241, 0.16) 0%, rgba(6, 182, 212, 0.08) 45%, transparent 70%)' }} 
      />

      {/* 1. Floating Liquid Glass Navigation Bar */}
      <header className="fixed top-3 sm:top-5 inset-x-0 mx-auto max-w-5xl z-50 px-3 sm:px-4">
        <nav className="backdrop-blur-2xl saturate-180 bg-white/65 dark:bg-white/[0.04] border border-white/60 dark:border-white/[0.14] px-4 sm:px-7 py-2.5 sm:py-3 rounded-full flex items-center justify-between shadow-[0_8px_32px_0_rgba(31,38,135,0.07),inset_0_1px_1px_0_rgba(255,255,255,0.7)] dark:shadow-[0_12px_40px_0_rgba(0,0,0,0.65),inset_0_1px_1px_0_rgba(255,255,255,0.22),inset_0_-1px_1px_0_rgba(255,255,255,0.05)] transition-all">
          
          {/* Left: Brand with Logo */}
          <div 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="cursor-pointer group flex items-center gap-2.5 select-none min-h-[40px]"
          >
            <Logo size={22} className="shrink-0" />
            <span className="text-xs font-mono font-bold tracking-[0.2em] sm:tracking-[0.25em] text-slate-900 dark:text-white uppercase group-hover:text-brand-600 dark:group-hover:text-cyan-300 transition-colors">
              PERSONAL CA
            </span>
          </div>

          {/* Center: Desktop Navigation Links (Hidden on mobile) */}
          <div className="hidden md:flex items-center gap-7">
            <button 
              onClick={() => scrollToSection('thesis')}
              className="text-xs font-mono text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white transition-colors duration-200 cursor-pointer min-h-[36px] flex items-center"
            >
              01 / Thesis
            </button>
            <button 
              onClick={() => scrollToSection('architecture')}
              className="text-xs font-mono text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white transition-colors duration-200 cursor-pointer min-h-[36px] flex items-center"
            >
              02 / Architecture
            </button>
            <button 
              onClick={() => scrollToSection('sandbox')}
              className="text-xs font-mono text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white transition-colors duration-200 cursor-pointer min-h-[36px] flex items-center"
            >
              03 / Research Preview
            </button>
          </div>

          {/* Right: Actions (Desktop + Mobile) */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Launch CTA with 3D WebGL Canvas Shader */}
            <button
              onClick={onGetStarted}
              className="relative text-xs px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full font-mono flex items-center gap-1.5 cursor-pointer overflow-hidden transition-all duration-[220ms] ease-[cubic-bezier(0.34,1.4,0.5,1)] hover:-translate-y-0.5 active:translate-y-0.5 active:scale-[0.98] min-h-[36px] bg-[#050b1a]/85 backdrop-blur-xl text-white border border-cyan-400/40 shadow-[0_0_20px_rgba(0,210,255,0.25),inset_0_1px_1px_rgba(255,255,255,0.25)] hover:shadow-[0_0_28px_rgba(0,210,255,0.45)] hover:border-cyan-300/70 group"
            >
              {/* Native 3D WebGL Canvas Shader (Without 3P "AETHER DRIVE" text) */}
              <div 
                className="shader-frame absolute inset-0 pointer-events-none rounded-full overflow-hidden opacity-90 transition-opacity duration-300 group-hover:opacity-100"
                aria-hidden="true"
              >
                <PlasmaButtonShader />
              </div>

              {/* Quantum Cyan Shimmer Accent */}
              <div 
                className="absolute inset-0 pointer-events-none rounded-full opacity-40 group-hover:opacity-65 transition-opacity duration-300 bg-gradient-to-r from-cyan-500/25 via-blue-500/20 to-indigo-500/25" 
                aria-hidden="true"
              />

              <span className="relative z-10 hidden xs:inline tracking-wider font-semibold text-[#e2f1ff] drop-shadow-[0_1px_8px_rgba(0,16,40,0.85)]">
                Launch Prototype
              </span>
              <span className="relative z-10 xs:hidden tracking-wider font-semibold text-[#e2f1ff] drop-shadow-[0_1px_8px_rgba(0,16,40,0.85)]">
                Prototype
              </span>
              <ArrowUpRight size={13} className="relative z-10 text-cyan-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
            </button>

            {/* Mobile Menu Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="md:hidden flex items-center justify-center w-9 h-9 rounded-full backdrop-blur-xl bg-white/60 dark:bg-white/[0.06] border border-white/60 dark:border-white/15 text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] transition-colors cursor-pointer active:scale-90"
            >
              {mobileMenuOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </nav>

        {/* Mobile Dropdown Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="md:hidden mt-2 backdrop-blur-3xl saturate-180 bg-white/80 dark:bg-black/65 border border-white/60 dark:border-white/20 rounded-3xl p-5 shadow-[0_20px_50px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.25)] flex flex-col gap-2 overflow-hidden"
            >
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => scrollToSection('thesis')}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors text-left min-h-[44px] group"
                >
                  <div className="flex flex-col gap-0.5 pr-3">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-600 dark:text-cyan-400 font-bold">01 / THESIS</span>
                    <span className="text-xs sm:text-sm font-mono text-slate-800 dark:text-zinc-200 group-hover:text-slate-950 dark:group-hover:text-white">The Foundational Principles behind our Engine</span>
                  </div>
                  <ChevronRight size={15} className="text-slate-400 dark:text-zinc-500 shrink-0" />
                </button>
                <button
                  onClick={() => scrollToSection('architecture')}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors text-left min-h-[44px] group"
                >
                  <div className="flex flex-col gap-0.5 pr-3">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-600 dark:text-cyan-400 font-bold">02 / ARCHITECTURE</span>
                    <span className="text-xs sm:text-sm font-mono text-slate-800 dark:text-zinc-200 group-hover:text-slate-950 dark:group-hover:text-white">A Vertically Integrated Stack for Indian Statutory Execution</span>
                  </div>
                  <ChevronRight size={15} className="text-slate-400 dark:text-zinc-500 shrink-0" />
                </button>
                <button
                  onClick={() => scrollToSection('sandbox')}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors text-left min-h-[44px] group"
                >
                  <div className="flex flex-col gap-0.5 pr-3">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-600 dark:text-cyan-400 font-bold">03 / RESEARCH PREVIEW</span>
                    <span className="text-xs sm:text-sm font-mono text-slate-800 dark:text-zinc-200 group-hover:text-slate-950 dark:group-hover:text-white">About the v0.1 Research Preview</span>
                  </div>
                  <ChevronRight size={15} className="text-slate-400 dark:text-zinc-500 shrink-0" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="w-full relative z-10">
        
        {/* 2. The Hero Manifesto: The Sovereign Intelligence North Star */}
        <section className="pt-28 sm:pt-40 md:pt-48 pb-16 sm:pb-24 md:pb-28 px-4 sm:px-6 max-w-6xl mx-auto relative text-center">
          
          {/* Stacked Profile Social Proof */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8 sm:mb-10 inline-flex items-center gap-2 max-w-full bg-transparent border-0 shadow-none p-0"
          >
            {/* Overlapping Real Signed-in Profile Photos (Left over Right stack) */}
            <div className="flex items-center -space-x-2.5 sm:-space-x-3 shrink-0">
              {communityUsers.slice(0, 6).map((user, idx) => {
                const displayName = user.name;
                const displayRole = displayName.toLowerCase().includes('tarun') ? 'Founder and CEO' : (user.role || 'Member');
                return (
                  <div
                    key={idx}
                    style={{ zIndex: 20 - idx }}
                    className="relative group/avatar hover:!z-30"
                  >
                    <img 
                      src={user.avatarUrl}
                      alt={displayName}
                      title={`${displayName} — ${displayRole}`}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover ring-[2.5px] sm:ring-[3px] ring-[#f8fafc] dark:ring-black cursor-pointer hover:scale-110 transition-transform duration-200 block"
                      loading="eager"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=0284c7&color=fff&size=100`;
                      }}
                    />
                  </div>
                );
              })}
            </div>

            {/* Show text and numbers only if users exceeds 6 */}
            {totalUserCount > 6 && (
              <div className="flex items-center gap-1.5 text-left pl-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0 hidden xs:inline-block" />
                <span className="text-xs sm:text-sm font-mono font-bold text-slate-700 dark:text-zinc-300 whitespace-nowrap">
                  +{totalUserCount}
                </span>
              </div>
            )}
          </motion.div>

          {/* Main Headline (H1) with BlurReveal */}
          <BlurReveal
            as="h1"
            delay={0.1}
            speedReveal={1.5}
            speedSegment={0.5}
            style={{ fontFamily: "'Britney', 'Britney-Variable', cursive", fontWeight: 330, fontVariationSettings: "'wght' 330" }}
            className="text-[45px] md:text-[65px] font-britney tracking-tight sm:tracking-[-0.03em] leading-[1.12] sm:leading-[1.04] max-w-5xl mx-auto text-slate-950 dark:text-white break-words"
          >
            Engineering the Sovereign Intelligence Layer for Indian Finance &amp; Law.
          </BlurReveal>

          {/* Visionary Subtext */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-sm sm:text-lg md:text-xl text-slate-600 dark:text-[#8F9098] max-w-3xl mx-auto mt-6 sm:mt-10 font-normal leading-relaxed text-center space-y-3 sm:space-y-4 px-2"
          >
            <p
              style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }}
              className="text-sm sm:text-base md:text-lg text-slate-700 dark:text-zinc-300 font-general font-normal leading-relaxed tracking-normal antialiased"
            >
              Generic AI guesses probabilities; high-stakes Indian finance, Tax and law require verified proof. We combine a native legal-financial language model with deterministic computation to automate complex statutory and compliance workflows from end to end.
            </p>
          </motion.div>

          {/* Dual Call-to-Action - Mobile optimized column / desktop row */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8 sm:mt-12 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 max-w-sm sm:max-w-none mx-auto w-full px-2 sm:px-0"
          >
            <motion.button 
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              onClick={() => scrollToSection('thesis')}
              className="px-6 sm:px-7 py-3.5 rounded-2xl backdrop-blur-2xl bg-slate-900/90 text-white hover:bg-slate-800 dark:bg-white/90 dark:text-black dark:hover:bg-white transition-all duration-200 shadow-[0_10px_30px_rgba(0,0,0,0.2),inset_0_1px_1px_rgba(255,255,255,0.35)] flex items-center justify-center gap-2 cursor-pointer text-sm font-sans active:scale-98 min-h-[48px]"
            >
              <span>Read the Architectural Thesis</span>
              <span className="font-mono text-xs">↓</span>
            </motion.button>
            <BorderBeam size="md" colorVariant="colorful" duration={3.5} borderWidth={2} borderRadius={16} className="rounded-2xl shadow-lg">
              <motion.button 
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                onClick={onGetStarted}
                className="w-full px-6 sm:px-7 py-3.5 rounded-2xl backdrop-blur-2xl saturate-180 bg-white/65 dark:bg-white/[0.06] border border-white/70 dark:border-white/20 text-slate-800 dark:text-white hover:bg-white/85 dark:hover:bg-white/[0.12] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer text-sm font-sans shadow-[0_8px_32px_rgba(0,0,0,0.12),inset_0_1px_1px_rgba(255,255,255,0.28)] min-h-[48px]"
              >
                <span>Interact with v0.1 Sandbox</span>
                <ArrowUpRight size={15} className="text-cyan-600 dark:text-cyan-400" />
              </motion.button>
            </BorderBeam>
          </motion.div>

        </section>

        {/* 4. The First-Principles Thesis (3 Glassmorphic Monoliths) */}
        <section id="thesis" className="py-16 sm:py-24 md:py-32 px-4 sm:px-6 max-w-6xl mx-auto border-t border-slate-200 dark:border-white/5 scroll-mt-20">
          
          {/* Section Header */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-2 sm:space-y-3 mb-10 sm:mb-14"
          >
            <div className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.2em] sm:tracking-[0.25em] text-cyan-600 dark:text-cyan-400 font-bold">
              01 / THESIS
            </div>
            <BlurReveal
              as="h2"
              inView={true}
              speedReveal={1.5}
              speedSegment={0.5}
              style={{ fontFamily: "'Satoshi', 'Satoshi-Variable', sans-serif" }}
              className="text-2xl sm:text-4xl md:text-5xl font-satoshi font-bold text-slate-950 dark:text-white tracking-tight leading-[1.15] antialiased"
            >
              The Foundational Principles behind our Engine
            </BlurReveal>
            <p className="text-slate-600 dark:text-zinc-400 text-sm sm:text-base md:text-lg max-w-2xl font-normal leading-relaxed tracking-normal antialiased">
              Why AI software wrappers are not enough and why Indian statutory compliance requires a new architectural paradigm.
            </p>
          </motion.div>

          {/* 3-Column Liquid Glass Monolith Grid with Apple Spring Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            
            {/* Monolith 1 */}
            <motion.div 
              initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, margin: "-40px" }}
              whileHover={{ y: -6, scale: 1.015 }}
              transition={{ type: "spring", stiffness: 350, damping: 24 }}
              className="p-5 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl backdrop-blur-2xl saturate-180 bg-gradient-to-br from-white/75 via-white/55 to-white/40 dark:from-white/[0.07] dark:via-white/[0.03] dark:to-white/[0.015] border border-white/70 dark:border-white/[0.14] hover:border-indigo-500/45 dark:hover:border-indigo-400/45 transition-all duration-300 relative group overflow-hidden shadow-[0_8px_32px_rgba(31,38,135,0.06),inset_0_1px_1px_rgba(255,255,255,0.8)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.22),inset_0_-1px_1px_0_rgba(255,255,255,0.04),0_20px_40px_rgba(0,0,0,0.6)] flex flex-col justify-between apple-sheen-sweep cursor-pointer"
            >
              <div className="space-y-3 sm:space-y-4">
                <div className="text-[10px] sm:text-[11px] font-mono font-bold tracking-widest text-indigo-600 dark:text-indigo-400 uppercase">
                  01 / THE CONTEXT PROBLEM
                </div>
                <h3
                  style={{ fontFamily: "'Satoshi', 'Satoshi-Variable', sans-serif" }}
                  className="text-lg sm:text-xl md:text-2xl font-bold font-satoshi text-slate-900 dark:text-white"
                >
                  The Information Exists. The Complete Context does not.
                </h3>
                <p
                  style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }}
                  className="text-xs sm:text-sm font-general text-slate-600 dark:text-zinc-300 leading-relaxed"
                >
                  Financial and legal information is spread across accounting systems softwares, invoices, filings, contracts, documents, regulations, judgments, and historical records. The challenge is not simply accessing the data - it is understanding the complete context required to make the right decision.
                </p>
              </div>
            </motion.div>

            {/* Monolith 2 */}
            <motion.div 
              initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, margin: "-40px" }}
              whileHover={{ y: -6, scale: 1.015 }}
              transition={{ type: "spring", stiffness: 350, damping: 24, delay: 0.05 }}
              className="p-5 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl backdrop-blur-2xl saturate-180 bg-gradient-to-br from-white/75 via-white/55 to-white/40 dark:from-white/[0.07] dark:via-white/[0.03] dark:to-white/[0.015] border border-white/70 dark:border-white/[0.14] hover:border-cyan-500/45 dark:hover:border-cyan-400/45 transition-all duration-300 relative group overflow-hidden shadow-[0_8px_32px_rgba(31,38,135,0.06),inset_0_1px_1px_rgba(255,255,255,0.8)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.22),inset_0_-1px_1px_0_rgba(255,255,255,0.04),0_20px_40px_rgba(0,0,0,0.6)] flex flex-col justify-between apple-sheen-sweep cursor-pointer"
            >
              <div className="space-y-3 sm:space-y-4">
                <div className="text-[10px] sm:text-[11px] font-mono font-bold tracking-widest text-cyan-700 dark:text-cyan-400 uppercase">
                  02 / THE REASONING PROBLEM
                </div>
                <h3
                  style={{ fontFamily: "'Satoshi', 'Satoshi-Variable', sans-serif" }}
                  className="text-lg sm:text-xl md:text-2xl font-bold font-satoshi text-slate-900 dark:text-white"
                >
                  Rules can be found. Applying them to reality is harder.
                </h3>
                <p
                  style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }}
                  className="text-xs sm:text-sm font-general text-slate-600 dark:text-zinc-300 leading-relaxed"
                >
                  Real-world financial and legal problems specifically the complex indian statues rarely fit neatly into predefined workflows. They require reasoning across facts, laws, exceptions, dates, calculations, precedents, and business circumstances to determine what actually applies when multiple laws are applicable and what should happen next.
                </p>
              </div>
            </motion.div>

            {/* Monolith 3 */}
            <motion.div 
              initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, margin: "-40px" }}
              whileHover={{ y: -6, scale: 1.015 }}
              transition={{ type: "spring", stiffness: 350, damping: 24, delay: 0.1 }}
              className="p-5 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl backdrop-blur-2xl saturate-180 bg-gradient-to-br from-white/75 via-white/55 to-white/40 dark:from-white/[0.07] dark:via-white/[0.03] dark:to-white/[0.015] border border-white/70 dark:border-white/[0.14] hover:border-violet-500/45 dark:hover:border-violet-400/45 transition-all duration-300 relative group overflow-hidden shadow-[0_8px_32px_rgba(31,38,135,0.06),inset_0_1px_1px_rgba(255,255,255,0.8)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.22),inset_0_-1px_1px_0_rgba(255,255,255,0.04),0_20px_40px_rgba(0,0,0,0.6)] flex flex-col justify-between apple-sheen-sweep cursor-pointer"
            >
              <div className="space-y-3 sm:space-y-4">
                <div className="text-[10px] sm:text-[11px] font-mono font-bold tracking-widest text-violet-600 dark:text-violet-400 uppercase">
                  03 / THE VERIFICATION PROBLEM
                </div>
                <h3
                  style={{ fontFamily: "'Satoshi', 'Satoshi-Variable', sans-serif" }}
                  className="text-lg sm:text-xl md:text-2xl font-bold font-satoshi text-slate-900 dark:text-white"
                >
                  In high-stakes finance and law, even 1% hallucination can have consequences.
                </h3>
                <p
                  style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }}
                  className="text-xs sm:text-sm font-general text-slate-600 dark:text-zinc-300 leading-relaxed"
                >
                  An incorrect provision, calculation, interpretation, or fact can lead to penalties, financial loss, or legal exposure. High-stakes intelligence therefore cannot simply produce an answer - it must be grounded in authoritative sources, accurate calculations, supporting evidence, and a traceable basis for its conclusion.
                </p>
              </div>
            </motion.div>

          </div>

        </section>

        {/* 5. The Deep-Tech Architecture: The 3-Layer System */}
        <section id="architecture" className="py-16 sm:py-24 md:py-32 px-4 sm:px-6 max-w-6xl mx-auto border-t border-slate-200 dark:border-white/5 scroll-mt-20">
          
          {/* Section Header */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-2 sm:space-y-3 mb-10 sm:mb-14"
          >
            <div className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.2em] sm:tracking-[0.25em] text-cyan-600 dark:text-cyan-400 font-bold">
              02 / ARCHITECTURE
            </div>
            <BlurReveal
              as="h2"
              inView={true}
              speedReveal={1.5}
              speedSegment={0.5}
              style={{ fontFamily: "'Satoshi', 'Satoshi-Variable', sans-serif" }}
              className="text-2xl sm:text-4xl md:text-5xl font-satoshi font-bold text-slate-950 dark:text-white tracking-tight"
            >
              A Vertically Integrated Stack for Indian Statutory Execution.
            </BlurReveal>
            <p className="text-slate-600 dark:text-[#8F9098] text-sm sm:text-base md:text-lg max-w-3xl">
              Decoupling language understanding from mathematical computation, statutory logic, and verified execution.
            </p>
          </motion.div>

          {/* Interactive Stack Visualizer & Panels */}
          <div className="space-y-4 sm:space-y-6">
            
            {/* Layer 01 (Top of Stack) */}
            <motion.div 
              initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, margin: "-40px" }}
              whileHover={{ y: -4, scale: 1.008 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              onClick={() => setSelectedLayer(1)}
              className={`p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl backdrop-blur-2xl saturate-180 border transition-all duration-300 relative overflow-hidden cursor-pointer ${
                selectedLayer === 1
                  ? 'bg-gradient-to-br from-white/85 via-white/70 to-indigo-50/40 dark:from-white/[0.08] dark:via-white/[0.04] dark:to-indigo-500/[0.06] border-indigo-500/50 dark:border-indigo-400/45 shadow-[0_12px_40px_rgba(99,102,241,0.12),inset_0_1px_1px_rgba(255,255,255,0.85)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.25),0_20px_50px_rgba(0,0,0,0.65)]'
                  : 'bg-white/55 dark:bg-white/[0.03] border-white/60 dark:border-white/[0.10] hover:bg-white/75 dark:hover:bg-white/[0.05] hover:border-slate-300 dark:hover:border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.05),inset_0_1px_1px_rgba(255,255,255,0.6)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.12),0_12px_32px_rgba(0,0,0,0.45)]'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 sm:gap-6">
                <div className="space-y-2 sm:space-y-3 max-w-xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] sm:text-[11px] font-mono text-indigo-700 dark:text-indigo-300 font-bold uppercase tracking-wider">
                    <span>LAYER 01 / THE FOUNDATION</span>
                  </div>
                  <h3
                    style={{ fontFamily: "'Satoshi', 'Satoshi-Variable', sans-serif" }}
                    className="text-xl sm:text-2xl md:text-3xl font-bold font-satoshi text-slate-900 dark:text-white"
                  >
                    Sovereign Domain Small Language Model
                  </h3>
                  <p
                    style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }}
                    className="text-xs sm:text-sm font-general text-slate-600 dark:text-zinc-300 leading-relaxed"
                  >
                    A Finance-Legal domain-specialized model engineered specifically for Indian finance, taxation, accounting, and legal reasoning.
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono text-slate-600 dark:text-zinc-300">
                  <div className="px-3 py-1.5 rounded-lg backdrop-blur-md bg-white/70 dark:bg-white/[0.06] border border-white/70 dark:border-white/15 flex items-center gap-1.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]">
                    <Cpu size={14} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span>Domain SLM</span>
                  </div>
                </div>
              </div>

              {/* Layer 01 Technical Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-200/70 dark:border-white/10">
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                  <span className="font-mono text-indigo-600 dark:text-indigo-400 font-semibold uppercase text-[10px] block">Dataset Corpus</span>
                  <span style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }} className="font-general">A curated corpus spanning decades of Indian jurisprudence and statutory material - including Supreme Court and High Court decisions, ITAT orders, MCA notifications, CBDT/GST materials, and ICAI accounting frameworks.</span>
                </div>
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                  <span className="font-mono text-indigo-600 dark:text-indigo-400 font-semibold uppercase text-[10px] block">Architecture</span>
                  <span style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }} className="font-general">Optimized for domain-specific reasoning rather than general-purpose generation, reducing irrelevant context and improving statutory grounding.</span>
                </div>
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300 sm:col-span-2 md:col-span-1">
                  <span className="font-mono text-indigo-600 dark:text-indigo-400 font-semibold uppercase text-[10px] block">Semantic Specialization</span>
                  <span style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }} className="font-general">Focused on legal comprehension, contextual interpretation, clause-level reasoning, and source-grounded outputs - without relying on the model for deterministic computation.</span>
                </div>
              </div>
            </motion.div>

            {/* Layer 02 (Middle of Stack) */}
            <motion.div 
              initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, margin: "-40px" }}
              whileHover={{ y: -4, scale: 1.008 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              onClick={() => setSelectedLayer(2)}
              className={`p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl backdrop-blur-2xl saturate-180 border transition-all duration-300 relative overflow-hidden cursor-pointer ${
                selectedLayer === 2
                  ? 'bg-gradient-to-br from-white/85 via-white/70 to-cyan-50/40 dark:from-white/[0.08] dark:via-white/[0.04] dark:to-cyan-500/[0.06] border-cyan-500/50 dark:border-cyan-400/45 shadow-[0_12px_40px_rgba(6,182,212,0.12),inset_0_1px_1px_rgba(255,255,255,0.85)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.25),0_20px_50px_rgba(0,0,0,0.65)]'
                  : 'bg-white/55 dark:bg-white/[0.03] border-white/60 dark:border-white/[0.10] hover:bg-white/75 dark:hover:bg-white/[0.05] hover:border-slate-300 dark:hover:border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.05),inset_0_1px_1px_rgba(255,255,255,0.6)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.12),0_12px_32px_rgba(0,0,0,0.45)]'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 sm:gap-6">
                <div className="space-y-2 sm:space-y-3 max-w-xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[10px] sm:text-[11px] font-mono text-cyan-700 dark:text-cyan-300 font-bold uppercase tracking-wider">
                    <span>LAYER 02 / THE LOGIC CORE</span>
                  </div>
                  <h3
                    style={{ fontFamily: "'Satoshi', 'Satoshi-Variable', sans-serif" }}
                    className="text-xl sm:text-2xl md:text-3xl font-bold font-satoshi text-slate-900 dark:text-white"
                  >
                    Deterministic Verification &amp; Symbolic Math Engine
                  </h3>
                  <p
                    style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }}
                    className="text-xs sm:text-sm font-general text-slate-600 dark:text-zinc-300 leading-relaxed"
                  >
                    A rule-execution layer that separates statutory computation from probabilistic language generation.
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono text-slate-600 dark:text-zinc-300">
                  <div className="px-3 py-1.5 rounded-lg backdrop-blur-md bg-white/70 dark:bg-white/[0.06] border border-white/70 dark:border-white/15 flex items-center gap-1.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]">
                    <Binary size={14} className="text-cyan-600 dark:text-cyan-400 shrink-0" />
                    <span>Symbolic Rule Prover</span>
                  </div>
                </div>
              </div>

              {/* Layer 02 Technical Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-200/70 dark:border-white/10">
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 font-semibold uppercase text-[10px] block">Invariant 01 — Arithmetic Isolation</span>
                  <span style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }} className="font-general">Language models never perform authoritative tax computation. Mathematical execution is isolated in deterministic systems.</span>
                </div>
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 font-semibold uppercase text-[10px] block">Invariant 02 — Rule Compilation</span>
                  <span style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }} className="font-general">Statutory provisions, rates, thresholds, and notifications are translated into machine-executable rules.</span>
                </div>
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300 sm:col-span-2 md:col-span-1">
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 font-semibold uppercase text-[10px] block">Invariant 03 — Deterministic Computation</span>
                  <span style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }} className="font-general">Surcharges, marginal relief, capital-gains calculations, depreciation schedules, and other statutory computations execute through deterministic logic.</span>
                </div>
              </div>
            </motion.div>

            {/* Layer 03 (Bottom of Stack) */}
            <motion.div 
              initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, margin: "-40px" }}
              whileHover={{ y: -4, scale: 1.008 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              onClick={() => setSelectedLayer(3)}
              className={`p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl backdrop-blur-2xl saturate-180 border transition-all duration-300 relative overflow-hidden cursor-pointer ${
                selectedLayer === 3
                  ? 'bg-gradient-to-br from-white/85 via-white/70 to-violet-50/40 dark:from-white/[0.08] dark:via-white/[0.04] dark:to-violet-500/[0.06] border-violet-500/50 dark:border-violet-400/45 shadow-[0_12px_40px_rgba(139,92,246,0.12),inset_0_1px_1px_rgba(255,255,255,0.85)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.25),0_20px_50px_rgba(0,0,0,0.65)]'
                  : 'bg-white/55 dark:bg-white/[0.03] border-white/60 dark:border-white/[0.10] hover:bg-white/75 dark:hover:bg-white/[0.05] hover:border-slate-300 dark:hover:border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.05),inset_0_1px_1px_rgba(255,255,255,0.6)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.12),0_12px_32px_rgba(0,0,0,0.45)]'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 sm:gap-6">
                <div className="space-y-2 sm:space-y-3 max-w-xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-[10px] sm:text-[11px] font-mono text-violet-700 dark:text-violet-300 font-bold uppercase tracking-wider">
                    <span>LAYER 03 / THE ACTION FABRIC</span>
                  </div>
                  <h3
                    style={{ fontFamily: "'Satoshi', 'Satoshi-Variable', sans-serif" }}
                    className="text-xl sm:text-2xl md:text-3xl font-bold font-satoshi text-slate-900 dark:text-white"
                  >
                    Autonomous Execution &amp; Verification Fabric
                  </h3>
                  <p
                    style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }}
                    className="text-xs sm:text-sm font-general text-slate-600 dark:text-zinc-300 leading-relaxed"
                  >
                    The execution layer that turns financial and statutory understanding into reconciled, auditable outputs.
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono text-slate-600 dark:text-zinc-300">
                  <div className="px-3 py-1.5 rounded-lg backdrop-blur-md bg-white/70 dark:bg-white/[0.06] border border-white/70 dark:border-white/15 flex items-center gap-1.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]">
                    <Workflow size={14} className="text-violet-600 dark:text-violet-400 shrink-0" />
                    <span>Agent Runtime</span>
                  </div>
                </div>
              </div>

              {/* Layer 03 Technical Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-200/70 dark:border-white/10">
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                  <span className="font-mono text-violet-600 dark:text-violet-400 font-semibold uppercase text-[10px] block">Pipeline 01 — Ingestion</span>
                  <span style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }} className="font-general">Document-parsing engines ingest bank feeds, GST returns, invoices, receipts, and other unstructured financial records while preserving cross-document context.</span>
                </div>
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                  <span className="font-mono text-violet-600 dark:text-violet-400 font-semibold uppercase text-[10px] block">Pipeline 02 — Execution</span>
                  <span style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }} className="font-general">Specialized Agents that generate reconciliations, audit workpapers, compliance analyses, and structured legal and corporate documents.</span>
                </div>
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300 sm:col-span-2 md:col-span-1">
                  <span className="font-mono text-violet-600 dark:text-violet-400 font-semibold uppercase text-[10px] block">Pipeline 03 — Professional Integration</span>
                  <span style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }} className="font-general">A fiduciary integration layer keeps practicing Chartered Accountants and legal professionals in the loop - augmenting professional judgment rather than bypassing it.</span>
                </div>
              </div>
            </motion.div>

          </div>

        </section>

        {/* Transparent Disclaimer & Framing: The v0.1 Sandbox */}
        <section id="sandbox" className="py-16 sm:py-20 px-4 sm:px-6 max-w-4xl mx-auto scroll-mt-20">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="backdrop-blur-3xl saturate-180 bg-gradient-to-br from-white/75 via-white/60 to-white/45 dark:from-white/[0.07] dark:via-white/[0.035] dark:to-white/[0.015] border border-white/70 dark:border-white/[0.15] p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl relative overflow-hidden shadow-[0_12px_40px_rgba(31,38,135,0.08),inset_0_1px_1px_rgba(255,255,255,0.85)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.22),inset_0_-1px_1px_rgba(255,255,255,0.05),0_20px_50px_rgba(0,0,0,0.65)]"
          >
            {/* Header */}
            <div className="flex flex-col xs:flex-row items-start xs:items-center justify-between gap-2 pb-4 sm:pb-6 border-b border-slate-200/70 dark:border-white/10">
              <span className="text-xs font-mono font-bold text-cyan-700 dark:text-cyan-400 tracking-wider">
                03. ABOUT THE V0.1 RESEARCH PREVIEW
              </span>
              <span className="text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-zinc-400 font-semibold">
                RELEASE: SANDBOX-PUBLIC
              </span>
            </div>

            {/* Body Text */}
            <div className="mt-4 sm:mt-6 space-y-3 sm:space-y-4 text-xs sm:text-base text-slate-700 dark:text-zinc-300 leading-relaxed">
              <p
                style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }}
                className="font-general"
              >
                The prototype hosted on this domain today is not the final platform. It is an experimental v0.1 sandbox—a conversational wrapper paired with prototype calculators to test workflows and gather qualitative feedback directly in public.
              </p>
              <p
                style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }}
                className="font-general"
              >
                We do not sell premature promises. We do not claim certified SEBI advisory or autonomous government filing today. We are building foundational technology for the long term. If you test our sandbox today, you are helping build the feedback loops that train India&apos;s sovereign financial intelligence.
              </p>
            </div>

            {/* Interactive CTA */}
            <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="text-[11px] sm:text-xs font-mono text-slate-600 dark:text-zinc-400 font-medium">
                Live sandbox includes real statutory tools &amp; document drafts.
              </div>

              <button
                onClick={onGetStarted}
                className="w-full sm:w-auto px-5 sm:px-6 py-3 rounded-xl backdrop-blur-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-gradient-to-r dark:from-cyan-500/20 dark:to-indigo-500/20 dark:hover:from-cyan-500/30 dark:hover:to-indigo-500/30 border border-slate-900 dark:border-cyan-400/40 dark:text-cyan-200 font-mono text-xs font-bold tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md dark:shadow-[0_0_20px_rgba(6,182,212,0.2),inset_0_1px_1px_rgba(255,255,255,0.2)] active:scale-95 min-h-[44px]"
              >
                <span>Launch Sandbox Mode (v0.1)</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </motion.div>
        </section>

        {/* 8. Collaborative Channels & Institutional Footer */}
        <footer className="pt-16 sm:pt-24 pb-12 sm:pb-16 px-4 sm:px-6 max-w-6xl mx-auto border-t border-slate-200 dark:border-white/10 text-center">
          
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-3 sm:space-y-4 mb-10 sm:mb-16"
          >
            <BlurReveal
              as="h3"
              inView={true}
              speedReveal={1.5}
              speedSegment={0.5}
              style={{ fontFamily: "'Array-Regular', 'Array', sans-serif", fontWeight: 400 }}
              className="text-xl sm:text-3xl font-array font-normal text-slate-950 dark:text-white tracking-tight"
            >
              Building the Future of Indian Capital Infrastructure.
            </BlurReveal>
            <p
              style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }}
              className="text-slate-600 dark:text-[#8F9098] font-general text-xs sm:text-sm max-w-xl mx-auto px-2"
            >
              We Collaborate with Leading Finance Engineers, AI-ML Developers, Forward-Thinking CA, CS and Legal firms across India.
            </p>

            {/* Collaborative Social Links — Logo Only, No Box */}
            <div className="pt-3 flex items-center justify-center gap-6 bg-transparent border-0 shadow-none p-0">
              <a
                href="https://x.com/tarunsuthar__"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                className="text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white transition-all duration-200 hover:scale-110 bg-transparent border-0 shadow-none p-0"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/in/tarunsutharr"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white transition-all duration-200 hover:scale-110 bg-transparent border-0 shadow-none p-0"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002ZM7 8.48H3V21h4V8.48Zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68Z" />
                </svg>
              </a>
            </div>
          </motion.div>

          {/* Institutional Disclaimer */}
          <div
            style={{ fontFamily: "'General Sans', 'GeneralSans-Variable', sans-serif" }}
            className="max-w-3xl mx-auto mb-8 sm:mb-12 p-3.5 sm:p-4 rounded-xl backdrop-blur-xl bg-white/60 dark:bg-white/[0.03] border border-white/60 dark:border-white/[0.12] shadow-[inset_0_1px_1px_rgba(255,255,255,0.12)] text-[10px] sm:text-[11px] text-slate-600 dark:text-zinc-400 leading-relaxed font-general text-center"
          >
            Personal CA is an AI research initiative and productivity software in active MVP testing. It does not provide registered legal advice or SEBI-certified investment advisory. Statutory filings require verification by qualified Chartered Accountants and advocates.
          </div>

          {/* Bottom Row */}
          <div className="pt-6 sm:pt-8 border-t border-slate-200 dark:border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] sm:text-xs font-mono text-slate-600 dark:text-zinc-500 text-center sm:text-left">
            <div
              style={{ fontFamily: 'Verdana', fontWeight: 'normal', fontStyle: 'normal', textAlign: 'left', fontSize: '12px' }}
              className="font-normal not-italic text-left text-[12px]"
            >
              © 2026 Personal CA. All rights reserved.
            </div>
            <div className="flex items-center gap-2 text-slate-700 dark:text-zinc-400 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-600 dark:bg-cyan-400" />
              <span
                style={{ fontFamily: 'Verdana', fontWeight: 'normal' }}
                className="font-normal"
              >
                Engineered for Indian Jurisprudence.
              </span>
            </div>
          </div>

        </footer>

      </main>

    </div>
  );
};
