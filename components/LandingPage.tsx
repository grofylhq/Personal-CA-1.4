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
          const merged: CommunityMember[] = [...data.users];
          DEFAULT_REAL_MEMBERS.forEach(def => {
            const existing = merged.find(m => m.avatarUrl === def.avatarUrl || m.name.toLowerCase() === def.name.toLowerCase());
            if (!existing) {
              merged.push(def);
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
          const next = [currentMember, ...prev];
          setTotalUserCount(next.length);
          return next;
        });
      }
    } catch (e) {}
  }, []);

  // Interactive state for the technical architecture layer inspector
  const [selectedLayer, setSelectedLayer] = useState<number>(2);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#f8fafc] text-slate-900 dark:bg-[#030305] dark:text-[#F4F4F6] font-sans selection:bg-brand-500 selection:text-white relative overflow-x-hidden transition-colors duration-200">
      
      {/* 3D Portal Field Shader Background */}
      <div 
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-55 dark:opacity-85 transition-opacity duration-700" 
        aria-hidden="true"
      >
        <Scene />
        {/* Atmospheric vignette ensuring optimal legibility of typography & cards */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#f8fafc]/40 via-transparent to-[#f8fafc]/80 dark:from-[#030305]/40 dark:via-transparent dark:to-[#030305]/80 pointer-events-none" />
      </div>

      {/* Dynamic Subsurface Luminescent Plasma Orbs (Clamped to avoid mobile width distortion) */}
      <div 
        className="hero-gradient pointer-events-none max-w-[90vw]" 
        style={{ top: '-140px', left: '10%', opacity: 0.35 }} 
      />
      <div 
        className="hero-gradient pointer-events-none max-w-[85vw]" 
        style={{ top: '35%', right: '-80px', width: '550px', height: '550px', opacity: 0.25, background: 'radial-gradient(circle, rgba(6, 182, 212, 0.15) 0%, rgba(139, 92, 246, 0.1) 40%, transparent 70%)' }} 
      />
      <div 
        className="hero-gradient pointer-events-none max-w-[85vw]" 
        style={{ top: '70%', left: '-100px', width: '500px', height: '500px', opacity: 0.2, background: 'radial-gradient(circle, rgba(99, 102, 241, 0.12) 0%, transparent 70%)' }} 
      />

      {/* 1. Floating Liquid Glass Navigation Bar */}
      <header className="fixed top-3 sm:top-5 inset-x-0 mx-auto max-w-5xl z-50 px-3 sm:px-4">
        <nav className="backdrop-blur-2xl bg-white/90 dark:bg-black/60 border border-slate-200 dark:border-white/10 px-4 sm:px-7 py-2.5 sm:py-3 rounded-full flex items-center justify-between shadow-xs dark:shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] transition-all">
          
          {/* Left: Brand with Logo */}
          <div 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="cursor-pointer group flex items-center gap-2.5 select-none min-h-[40px]"
          >
            <Logo size={22} className="shrink-0" />
            <span className="text-xs font-mono font-bold tracking-[0.2em] sm:tracking-[0.25em] text-slate-900 dark:text-white uppercase group-hover:text-brand-600 dark:group-hover:text-zinc-200 transition-colors">
              PERSONAL CA
            </span>
          </div>

          {/* Center: Desktop Navigation Links (Hidden on mobile) */}
          <div className="hidden md:flex items-center gap-7">
            <button 
              onClick={() => scrollToSection('thesis')}
              className="text-xs font-mono text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white transition-colors duration-200 cursor-pointer min-h-[36px] flex items-center"
            >
              Thesis
            </button>
            <button 
              onClick={() => scrollToSection('architecture')}
              className="text-xs font-mono text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white transition-colors duration-200 cursor-pointer min-h-[36px] flex items-center"
            >
              Architecture
            </button>
            <button 
              onClick={() => scrollToSection('masterplan')}
              className="text-xs font-mono text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white transition-colors duration-200 cursor-pointer min-h-[36px] flex items-center"
            >
              Master Plan
            </button>
            <button 
              onClick={() => scrollToSection('sandbox')}
              className="text-xs font-mono text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white transition-colors duration-200 cursor-pointer min-h-[36px] flex items-center"
            >
              Research
            </button>
          </div>

          {/* Right: Actions (Desktop + Mobile) */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Launch CTA with 3D WebGL Canvas Shader */}
            <button
              onClick={onGetStarted}
              className="relative text-xs px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full font-mono flex items-center gap-1.5 cursor-pointer overflow-hidden transition-all duration-[220ms] ease-[cubic-bezier(0.34,1.4,0.5,1)] hover:-translate-y-0.5 active:translate-y-0.5 active:scale-[0.98] min-h-[36px] bg-[#050b1a] text-white border border-cyan-400/40 shadow-[0_0_20px_rgba(0,210,255,0.25)] hover:shadow-[0_0_28px_rgba(0,210,255,0.45)] hover:border-cyan-300/70 group"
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
              className="md:hidden flex items-center justify-center w-9 h-9 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer active:scale-90"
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
              className="md:hidden mt-2 backdrop-blur-3xl bg-white/95 dark:bg-[#08080C]/95 border border-slate-200 dark:border-white/15 rounded-3xl p-5 shadow-2xl dark:shadow-[0_20px_40px_rgba(0,0,0,0.8)] flex flex-col gap-2 overflow-hidden"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-600 dark:text-cyan-400 font-bold">Navigation Index</span>
                <span className="text-[10px] font-mono text-slate-600 dark:text-zinc-400 flex items-center gap-1.5 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                  v0.1 Sandbox Active
                </span>
              </div>

              <div className="flex flex-col gap-1 pt-1">
                <button
                  onClick={() => scrollToSection('thesis')}
                  className="flex items-center justify-between px-3 py-3 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-sm font-mono text-slate-800 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white transition-colors text-left min-h-[44px]"
                >
                  <span>01. The Architectural Thesis</span>
                  <ChevronRight size={15} className="text-slate-400 dark:text-zinc-500" />
                </button>
                <button
                  onClick={() => scrollToSection('architecture')}
                  className="flex items-center justify-between px-3 py-3 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-sm font-mono text-slate-800 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white transition-colors text-left min-h-[44px]"
                >
                  <span>02. 3-Layer Technical Stack</span>
                  <ChevronRight size={15} className="text-slate-400 dark:text-zinc-500" />
                </button>
                <button
                  onClick={() => scrollToSection('masterplan')}
                  className="flex items-center justify-between px-3 py-3 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-sm font-mono text-slate-800 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white transition-colors text-left min-h-[44px]"
                >
                  <span>03. Sovereign Master Plan</span>
                  <ChevronRight size={15} className="text-slate-400 dark:text-zinc-500" />
                </button>
                <button
                  onClick={() => scrollToSection('sandbox')}
                  className="flex items-center justify-between px-3 py-3 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-sm font-mono text-slate-800 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white transition-colors text-left min-h-[44px]"
                >
                  <span>04. Research &amp; Sandbox Access</span>
                  <ChevronRight size={15} className="text-slate-400 dark:text-zinc-500" />
                </button>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-white/10 mt-1">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onGetStarted();
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-gradient-to-r dark:from-cyan-500/20 dark:to-indigo-500/20 dark:border dark:border-cyan-400/30 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md dark:shadow-[0_0_20px_rgba(6,182,212,0.15)] min-h-[44px] active:scale-95"
                >
                  <span>Launch Research Prototype</span>
                  <ArrowUpRight size={14} className="text-cyan-400 dark:text-cyan-300" />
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
            {/* Overlapping Real Signed-in Profile Photos */}
            <div className="flex items-center -space-x-2 sm:-space-x-2.5 shrink-0">
              {communityUsers.slice(0, 6).map((user, idx) => {
                const displayName = user.name;
                const displayRole = displayName.toLowerCase().includes('tarun') ? 'Founder and CEO' : (user.role || 'Member');
                return (
                  <div key={idx} className="relative group/avatar">
                    <img 
                      src={user.avatarUrl}
                      alt={displayName}
                      title={`${displayName} — ${displayRole}`}
                      className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover ring-2 ring-white dark:ring-[#08080C] shadow-xs cursor-pointer hover:scale-115 hover:z-20 transition-all duration-200"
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
            className="text-3xl xs:text-4xl sm:text-6xl md:text-7xl lg:text-[76px] font-display font-bold tracking-tight sm:tracking-[-0.03em] leading-[1.12] sm:leading-[1.04] max-w-5xl mx-auto text-slate-950 dark:text-white break-words"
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
            <p className="text-sm sm:text-base md:text-lg text-slate-700 dark:text-zinc-300 font-normal leading-relaxed tracking-normal antialiased">
              India’s financial and legal systems are governed by decades of statutes, judgments, and regulations scattered across disconnected sources - creating immense complexity and manual friction. General-purpose AI can reason over language, but high-stakes finance and law require verified knowledge and deterministic computation.
            </p>
            <p className="text-base sm:text-lg md:text-xl text-slate-950 dark:text-white font-semibold leading-relaxed tracking-tight antialiased">
              We are building the sovereign intelligence layer for Indian finance and law - combining domain-specialized AI, verified statutory knowledge, and deterministic execution to automate complex financial and compliance workflows.
            </p>
          </motion.div>

          {/* Dual Call-to-Action - Mobile optimized column / desktop row */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8 sm:mt-12 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 max-w-sm sm:max-w-none mx-auto w-full px-2 sm:px-0"
          >
            <button 
              onClick={() => scrollToSection('thesis')}
              className="px-6 sm:px-7 py-3.5 rounded-2xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 transition-all duration-200 shadow-md flex items-center justify-center gap-2 cursor-pointer text-sm font-sans active:scale-98 min-h-[48px]"
            >
              <span>Read the Architectural Thesis</span>
              <span className="font-mono text-xs">↓</span>
            </button>
            <BorderBeam size="md" colorVariant="colorful" duration={3.5} borderWidth={2} borderRadius={16} className="rounded-2xl shadow-lg">
              <button 
                onClick={onGetStarted}
                className="w-full px-6 sm:px-7 py-3.5 rounded-2xl backdrop-blur-xl bg-white dark:bg-white/[0.05] border border-slate-300 dark:border-white/15 text-slate-800 dark:text-white hover:bg-slate-50 dark:hover:bg-white/[0.1] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer text-sm font-sans shadow-xs dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] active:scale-98 min-h-[48px]"
              >
                <span>Interact with v0.1 Sandbox</span>
                <ArrowUpRight size={15} className="text-cyan-600 dark:text-cyan-400" />
              </button>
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
              01 / PHILOSOPHY
            </div>
            <BlurReveal
              as="h2"
              inView={true}
              speedReveal={1.5}
              speedSegment={0.5}
              className="text-2xl sm:text-4xl md:text-5xl font-display font-bold text-slate-950 dark:text-white tracking-tight leading-[1.15] antialiased"
            >
              The Foundational Principles behind our Engine
            </BlurReveal>
            <p className="text-slate-600 dark:text-zinc-400 text-sm sm:text-base md:text-lg max-w-2xl font-normal leading-relaxed tracking-normal antialiased">
              Why AI software wrappers are not enough and why Indian statutory compliance requires a new architectural paradigm.
            </p>
          </motion.div>

          {/* 3-Column Monolith Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            
            {/* Monolith 1 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="p-5 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl backdrop-blur-xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20 transition-all duration-300 relative group overflow-hidden shadow-xs dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.1),0_20px_40px_rgba(0,0,0,0.5)] flex flex-col justify-between"
            >
              <div className="space-y-3 sm:space-y-4">
                <div className="text-[10px] sm:text-[11px] font-mono font-bold tracking-widest text-indigo-600 dark:text-indigo-400 uppercase">
                  01 / THE CONTEXT PROBLEM
                </div>
                <h3 className="text-lg sm:text-xl md:text-2xl font-bold font-display text-slate-900 dark:text-white">
                  The Information Exists. The Complete Context does not.
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-[#8F9098] leading-relaxed">
                  Financial and legal information is spread across accounting systems softwares, invoices, filings, contracts, documents, regulations, judgments, and historical records. The challenge is not simply accessing the data - it is understanding the complete context required to make the right decision.
                </p>
              </div>
            </motion.div>

            {/* Monolith 2 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="p-5 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl backdrop-blur-xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20 transition-all duration-300 relative group overflow-hidden shadow-xs dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.1),0_20px_40px_rgba(0,0,0,0.5)] flex flex-col justify-between"
            >
              <div className="space-y-3 sm:space-y-4">
                <div className="text-[10px] sm:text-[11px] font-mono font-bold tracking-widest text-cyan-700 dark:text-cyan-400 uppercase">
                  02 / THE REASONING PROBLEM
                </div>
                <h3 className="text-lg sm:text-xl md:text-2xl font-bold font-display text-slate-900 dark:text-white">
                  Rules can be found. Applying them to reality is harder.
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-[#8F9098] leading-relaxed">
                  Real-world financial and legal problems specifically the complex indian statues rarely fit neatly into predefined workflows. They require reasoning across facts, laws, exceptions, dates, calculations, precedents, and business circumstances to determine what actually applies when multiple laws are applicable and what should happen next.
                </p>
              </div>
            </motion.div>

            {/* Monolith 3 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="p-5 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl backdrop-blur-xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20 transition-all duration-300 relative group overflow-hidden shadow-xs dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.1),0_20px_40px_rgba(0,0,0,0.5)] flex flex-col justify-between"
            >
              <div className="space-y-3 sm:space-y-4">
                <div className="text-[10px] sm:text-[11px] font-mono font-bold tracking-widest text-violet-600 dark:text-violet-400 uppercase">
                  03 / THE VERIFICATION PROBLEM
                </div>
                <h3 className="text-lg sm:text-xl md:text-2xl font-bold font-display text-slate-900 dark:text-white">
                  In high-stakes finance and law, even 1% hallucination can have consequences.
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-[#8F9098] leading-relaxed">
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
              02 / TECHNICAL ARCHITECTURE
            </div>
            <BlurReveal
              as="h2"
              inView={true}
              speedReveal={1.5}
              speedSegment={0.5}
              className="text-2xl sm:text-4xl md:text-5xl font-display font-bold text-slate-950 dark:text-white tracking-tight"
            >
              A vertically integrated stack for Indian statutory execution.
            </BlurReveal>
            <p className="text-slate-600 dark:text-[#8F9098] text-sm sm:text-base md:text-lg max-w-3xl">
              Decoupling linguistic comprehension from mathematical and legal determinism.
            </p>
          </motion.div>

          {/* Interactive Stack Visualizer & Panels */}
          <div className="space-y-4 sm:space-y-6">
            
            {/* Layer 03 (Top of Stack) */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              onClick={() => setSelectedLayer(3)}
              className={`p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl backdrop-blur-2xl border transition-all duration-300 relative overflow-hidden cursor-pointer ${
                selectedLayer === 3
                  ? 'bg-white dark:bg-white/[0.04] border-violet-500 shadow-md dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_20px_50px_rgba(139,92,246,0.15)]'
                  : 'bg-white/70 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 sm:gap-6">
                <div className="space-y-2 sm:space-y-3 max-w-xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-[10px] sm:text-[11px] font-mono text-violet-700 dark:text-violet-300 font-bold uppercase tracking-wider">
                    <span>LAYER 03: THE ACTION FABRIC</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-bold font-display text-slate-900 dark:text-white">
                    Autonomous Execution &amp; Verification Fabric
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-[#8F9098] leading-relaxed">
                    The action synthesis runtime that orchestrates data feeds, reconciles statutory differences, and produces audit-ready legal output.
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono text-slate-600 dark:text-zinc-400">
                  <div className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/10 flex items-center gap-1.5 shadow-xs">
                    <Workflow size={14} className="text-violet-600 dark:text-violet-400 shrink-0" />
                    <span>Agent Runtime</span>
                  </div>
                </div>
              </div>

              {/* Layer 03 Technical Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-200 dark:border-white/5">
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                  <span className="font-mono text-violet-600 dark:text-violet-400 font-semibold uppercase text-[10px] block">Pipeline 01</span>
                  <span>Document parsing engines that ingest multi-page bank feeds, GST returns, and unstructured receipts without context drop.</span>
                </div>
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                  <span className="font-mono text-violet-600 dark:text-violet-400 font-semibold uppercase text-[10px] block">Pipeline 02</span>
                  <span>Agentic runtime that prepares audit-ready workpapers, ledger reconciliations, and legally sound corporate contracts.</span>
                </div>
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300 sm:col-span-2 md:col-span-1">
                  <span className="font-mono text-violet-600 dark:text-violet-400 font-semibold uppercase text-[10px] block">Pipeline 03</span>
                  <span>Fiduciary integration layer connecting seamlessly with practicing Chartered Accountants rather than bypassing them.</span>
                </div>
              </div>
            </motion.div>

            {/* Glowing Interconnector 1 */}
            <div className="flex items-center justify-center -my-2 sm:-my-3 relative z-10 px-2">
              <div className="px-3 sm:px-4 py-1 rounded-full bg-white dark:bg-black/90 border border-slate-200 dark:border-white/10 text-[9px] sm:text-[10px] font-mono text-slate-700 dark:text-zinc-400 backdrop-blur-md flex items-center gap-1.5 sm:gap-2 max-w-full truncate shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-600 dark:bg-cyan-400 shrink-0" />
                <span className="truncate">Deterministic Proof Validation Channel (Zero Token Drift)</span>
              </div>
            </div>

            {/* Layer 02 (Middle of Stack) */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              onClick={() => setSelectedLayer(2)}
              className={`p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl backdrop-blur-2xl border transition-all duration-300 relative overflow-hidden cursor-pointer ${
                selectedLayer === 2
                  ? 'bg-white dark:bg-white/[0.04] border-cyan-500 shadow-md dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_20px_50px_rgba(6,182,212,0.15)]'
                  : 'bg-white/70 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 sm:gap-6">
                <div className="space-y-2 sm:space-y-3 max-w-xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[10px] sm:text-[11px] font-mono text-cyan-700 dark:text-cyan-300 font-bold uppercase tracking-wider">
                    <span>LAYER 02: THE LOGIC CORE</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-bold font-display text-slate-900 dark:text-white">
                    Deterministic Verification &amp; Symbolic Math Engine
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-[#8F9098] leading-relaxed">
                    A zero-probabilistic arithmetic rule compiler that converts statutory clauses into strict programmatic proofs.
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono text-slate-600 dark:text-zinc-400">
                  <div className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/10 flex items-center gap-1.5 shadow-xs">
                    <Binary size={14} className="text-cyan-600 dark:text-cyan-400 shrink-0" />
                    <span>Symbolic Rule Prover</span>
                  </div>
                </div>
              </div>

              {/* Layer 02 Technical Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-200 dark:border-white/5">
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 font-semibold uppercase text-[10px] block">Invariant 01</span>
                  <span>Language models are never permitted to calculate tax math probabilistically. Arithmetic is strictly isolated.</span>
                </div>
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 font-semibold uppercase text-[10px] block">Invariant 02</span>
                  <span>Symbolic rule compiler converts statutory clauses and tax notifications into strict programmatic proofs.</span>
                </div>
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300 sm:col-span-2 md:col-span-1">
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 font-semibold uppercase text-[10px] block">Invariant 03</span>
                  <span>Surcharges, marginal relief, capital gains indexing, and depreciation schedules are executed with zero-hallucination mathematical certainty.</span>
                </div>
              </div>
            </motion.div>

            {/* Glowing Interconnector 2 */}
            <div className="flex items-center justify-center -my-2 sm:-my-3 relative z-10 px-2">
              <div className="px-3 sm:px-4 py-1 rounded-full bg-white dark:bg-black/90 border border-slate-200 dark:border-white/10 text-[9px] sm:text-[10px] font-mono text-slate-700 dark:text-zinc-400 backdrop-blur-md flex items-center gap-1.5 sm:gap-2 max-w-full truncate shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 shrink-0" />
                <span className="truncate">Statutory Embeddings &amp; Gazette Verification Bus</span>
              </div>
            </div>

            {/* Layer 01 (Bottom of Stack) */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              onClick={() => setSelectedLayer(1)}
              className={`p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl backdrop-blur-2xl border transition-all duration-300 relative overflow-hidden cursor-pointer ${
                selectedLayer === 1
                  ? 'bg-white dark:bg-white/[0.04] border-indigo-500 shadow-md dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_20px_50px_rgba(99,102,241,0.15)]'
                  : 'bg-white/70 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 sm:gap-6">
                <div className="space-y-2 sm:space-y-3 max-w-xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] sm:text-[11px] font-mono text-indigo-700 dark:text-indigo-300 font-bold uppercase tracking-wider">
                    <span>LAYER 01: THE FOUNDATION</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-bold font-display text-slate-900 dark:text-white">
                    Sovereign Domain Small Language Model (SLM)
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-[#8F9098] leading-relaxed">
                    Trained natively on 75+ years of Indian jurisprudence, eliminating foreign model bias and token wastage.
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono text-slate-600 dark:text-zinc-400">
                  <div className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/10 flex items-center gap-1.5 shadow-xs">
                    <Cpu size={14} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span>Domain SLM</span>
                  </div>
                </div>
              </div>

              {/* Layer 01 Technical Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-200 dark:border-white/5">
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                  <span className="font-mono text-indigo-600 dark:text-indigo-400 font-semibold uppercase text-[10px] block">Dataset Corpus</span>
                  <span>Trained natively on 75+ years of Indian jurisprudence: Supreme Court tax rulings, ITAT orders, High Court verdicts, MCA notifications, and ICAI accounting frameworks.</span>
                </div>
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                  <span className="font-mono text-indigo-600 dark:text-indigo-400 font-semibold uppercase text-[10px] block">Architecture</span>
                  <span>Eliminates foreign statutory bias and token wastage inherent in generic Silicon Valley base models.</span>
                </div>
                <div className="space-y-1 text-xs text-slate-700 dark:text-zinc-300 sm:col-span-2 md:col-span-1">
                  <span className="font-mono text-indigo-600 dark:text-indigo-400 font-semibold uppercase text-[10px] block">Semantic Specialization</span>
                  <span>Focuses purely on legal comprehension, context parsing, and clause-level grounding without generic creative drift.</span>
                </div>
              </div>
            </motion.div>

          </div>

        </section>

        {/* 6. The Master Plan (Phased Roadmap) */}
        <section id="masterplan" className="py-16 sm:py-24 md:py-32 px-4 sm:px-6 max-w-6xl mx-auto border-t border-slate-200 dark:border-white/5 scroll-mt-20">
          
          {/* Section Header */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-2 sm:space-y-3 mb-10 sm:mb-16 text-center max-w-3xl mx-auto"
          >
            <div className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.2em] sm:tracking-[0.25em] text-cyan-600 dark:text-cyan-400 font-bold">
              03 / MASTER PLAN
            </div>
            <BlurReveal
              as="h2"
              inView={true}
              speedReveal={1.5}
              speedSegment={0.5}
              className="text-2xl sm:text-4xl md:text-5xl font-display font-bold text-slate-950 dark:text-white tracking-tight"
            >
              The Multi-Year Execution Sequence.
            </BlurReveal>
            <p className="text-slate-600 dark:text-[#8F9098] text-sm sm:text-base md:text-lg">
              A compounding engineering trajectory moving from public cognitive sandbox to sovereign national infrastructure.
            </p>
          </motion.div>

          {/* 4-Phase Sequential Pipeline */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 relative">
            
            {/* Phase 1 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="p-5 sm:p-7 rounded-2xl sm:rounded-3xl backdrop-blur-2xl bg-white dark:bg-white/[0.03] border-2 border-cyan-500/50 dark:border-cyan-500/30 shadow-md dark:shadow-[inset_0_1px_1px_rgba(6,182,212,0.2),0_15px_35px_rgba(0,0,0,0.5)] flex flex-col justify-between relative group"
            >
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xl sm:text-2xl font-mono font-black text-cyan-700 dark:text-cyan-400">01</span>
                  <span className="text-[9px] sm:text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                    CURRENT // 2026
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold font-display text-slate-950 dark:text-white">
                  Proof of Concept &amp; Cognitive Sandbox
                </h3>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-zinc-300 font-sans font-medium">
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-600 dark:text-cyan-400 font-mono mt-0.5 font-bold">·</span>
                    <span>Launch experimental v0.1 public prototype with interactive legal and tax reasoning tools.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-600 dark:text-cyan-400 font-mono mt-0.5 font-bold">·</span>
                    <span>Stress-test conversational edge cases across taxpayers, SMEs, and professionals.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-600 dark:text-cyan-400 font-mono mt-0.5 font-bold">·</span>
                    <span>Curate benchmark evaluation datasets for Indian statutory reasoning.</span>
                  </li>
                </ul>
              </div>

              <div className="mt-6 sm:mt-8 pt-4 border-t border-slate-200 dark:border-white/10 text-[10px] font-mono text-slate-500 dark:text-zinc-500 font-semibold">
                Stage: Public Interface Active
              </div>
            </motion.div>

            {/* Phase 2 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="p-5 sm:p-7 rounded-2xl sm:rounded-3xl backdrop-blur-2xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20 shadow-xs transition-all duration-300 flex flex-col justify-between relative group"
            >
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xl sm:text-2xl font-mono font-bold text-slate-400 group-hover:text-slate-700 dark:text-zinc-500 dark:group-hover:text-zinc-300 transition-colors">02</span>
                  <span className="text-[9px] sm:text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                    IN R&amp;D
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold font-display text-slate-950 dark:text-white">
                  The Sovereign Domain Model
                </h3>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-zinc-300 font-sans font-medium">
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-600 dark:text-indigo-400 font-mono mt-0.5 font-bold">·</span>
                    <span>Train our proprietary Indian Finance &amp; Legal SLM on curated institutional legal corpora.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-600 dark:text-indigo-400 font-mono mt-0.5 font-bold">·</span>
                    <span>Implement real-time gazette ingestion indexing CBDT, RBI, GSTN, and MCA updates.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-600 dark:text-indigo-400 font-mono mt-0.5 font-bold">·</span>
                    <span>Deploy verified symbolic math layer to guarantee zero mathematical errors.</span>
                  </li>
                </ul>
              </div>

              <div className="mt-6 sm:mt-8 pt-4 border-t border-slate-200 dark:border-white/5 text-[10px] font-mono text-slate-500 dark:text-zinc-500 font-semibold">
                Stage: Training Pipeline Engineering
              </div>
            </motion.div>

            {/* Phase 3 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="p-5 sm:p-7 rounded-2xl sm:rounded-3xl backdrop-blur-2xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20 shadow-xs transition-all duration-300 flex flex-col justify-between relative group"
            >
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xl sm:text-2xl font-mono font-bold text-slate-400 group-hover:text-slate-700 dark:text-zinc-500 dark:group-hover:text-zinc-300 transition-colors">03</span>
                  <span className="text-[9px] sm:text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-white/15">
                    PLANNED
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold font-display text-slate-950 dark:text-white">
                  The Practice Leverage OS
                </h3>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-zinc-300 font-sans font-medium">
                  <li className="flex items-start gap-2">
                    <span className="text-violet-600 dark:text-violet-400 font-mono mt-0.5 font-bold">·</span>
                    <span>Launch automated pre-audit working paper generation for Chartered Accountants and legal advocates.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-violet-600 dark:text-violet-400 font-mono mt-0.5 font-bold">·</span>
                    <span>Connect verified taxpayers to licensed professionals for formal statutory certifications.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-violet-600 dark:text-violet-400 font-mono mt-0.5 font-bold">·</span>
                    <span>Complete integration with RBI Account Aggregator framework and digital tax infrastructure.</span>
                  </li>
                </ul>
              </div>

              <div className="mt-6 sm:mt-8 pt-4 border-t border-slate-200 dark:border-white/5 text-[10px] font-mono text-slate-500 dark:text-zinc-500 font-semibold">
                Stage: Fiduciary Integration
              </div>
            </motion.div>

            {/* Phase 4 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="p-5 sm:p-7 rounded-2xl sm:rounded-3xl backdrop-blur-2xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20 shadow-xs transition-all duration-300 flex flex-col justify-between relative group"
            >
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xl sm:text-2xl font-mono font-bold text-slate-400 group-hover:text-slate-700 dark:text-zinc-500 dark:group-hover:text-zinc-300 transition-colors">04</span>
                  <span className="text-[9px] sm:text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-white/15">
                    THE HORIZON
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold font-display text-slate-950 dark:text-white">
                  Sovereign Compliance Infrastructure
                </h3>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-zinc-300 font-sans font-medium">
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-600 dark:text-cyan-400 font-mono mt-0.5 font-bold">·</span>
                    <span>Autonomous compliance substrate running quietly in the background of Indian commerce.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-600 dark:text-cyan-400 font-mono mt-0.5 font-bold">·</span>
                    <span>Transforming complex statutory overhead into zero-friction, deterministic computation.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-600 dark:text-cyan-400 font-mono mt-0.5 font-bold">·</span>
                    <span>Full national sovereignty over financial intelligence and corporate data.</span>
                  </li>
                </ul>
              </div>

              <div className="mt-6 sm:mt-8 pt-4 border-t border-slate-200 dark:border-white/5 text-[10px] font-mono text-slate-500 dark:text-zinc-500 font-semibold">
                Stage: Ambient Automation
              </div>
            </motion.div>

          </div>

        </section>

        {/* 7. Transparent Disclaimer & Framing: The v0.1 Sandbox */}
        <section id="sandbox" className="py-16 sm:py-20 px-4 sm:px-6 max-w-4xl mx-auto scroll-mt-20">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="backdrop-blur-2xl bg-white dark:bg-zinc-950/80 border border-slate-200 dark:border-white/15 p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl relative overflow-hidden shadow-md dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_20px_50px_rgba(0,0,0,0.6)]"
          >
            {/* Header */}
            <div className="flex flex-col xs:flex-row items-start xs:items-center justify-between gap-2 pb-4 sm:pb-6 border-b border-slate-200 dark:border-white/10">
              <span className="text-xs font-mono font-bold text-cyan-700 dark:text-cyan-400 tracking-wider">
                // ABOUT THE V0.1 RESEARCH PREVIEW
              </span>
              <span className="text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-zinc-500 font-semibold">
                RELEASE: SANDBOX-PUBLIC
              </span>
            </div>

            {/* Body Text */}
            <div className="mt-4 sm:mt-6 space-y-3 sm:space-y-4 text-xs sm:text-base text-slate-700 dark:text-[#8F9098] leading-relaxed">
              <p>
                The prototype hosted on this domain today is not the final platform. It is an experimental v0.1 sandbox—a conversational wrapper paired with prototype calculators to test workflows and gather qualitative feedback directly in public.
              </p>
              <p>
                We do not sell premature promises. We do not claim certified SEBI advisory or autonomous government filing today. We are building foundational technology for the long term. If you test our sandbox today, you are helping build the feedback loops that train India&apos;s sovereign financial intelligence.
              </p>
            </div>

            {/* Interactive CTA */}
            <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="text-[11px] sm:text-xs font-mono text-slate-600 dark:text-zinc-400 font-medium">
                Live sandbox includes real statutory tools &amp; document drafts.
              </div>

              <button
                onClick={onGetStarted}
                className="w-full sm:w-auto px-5 sm:px-6 py-3 rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-gradient-to-r dark:from-cyan-500/20 dark:to-indigo-500/20 dark:hover:from-cyan-500/30 dark:hover:to-indigo-500/30 border border-slate-900 dark:border-cyan-400/40 dark:text-cyan-200 font-mono text-xs font-bold tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md dark:shadow-[0_0_20px_rgba(6,182,212,0.2)] active:scale-95 min-h-[44px]"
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
              className="text-xl sm:text-3xl font-display font-bold text-slate-950 dark:text-white tracking-tight"
            >
              Build the future of Indian capital infrastructure.
            </BlurReveal>
            <p className="text-slate-600 dark:text-[#8F9098] text-xs sm:text-sm max-w-xl mx-auto px-2">
              We collaborate with leading ML researchers, tax authorities, and forward-thinking chartered accountancy firms across India.
            </p>
          </motion.div>

          {/* Institutional Disclaimer */}
          <div className="max-w-3xl mx-auto mb-8 sm:mb-12 p-3.5 sm:p-4 rounded-xl bg-slate-100/90 dark:bg-black/40 border border-slate-200 dark:border-white/5 text-[10px] sm:text-[11px] text-slate-600 dark:text-zinc-500 leading-relaxed font-sans text-center">
            Personal CA is an AI research initiative and productivity software in active MVP testing. It does not provide registered legal advice or SEBI-certified investment advisory. Statutory filings require verification by qualified Chartered Accountants and advocates.
          </div>

          {/* Bottom Row */}
          <div className="pt-6 sm:pt-8 border-t border-slate-200 dark:border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] sm:text-xs font-mono text-slate-600 dark:text-zinc-500 text-center sm:text-left">
            <div>
              © 2026 Personal CA. All rights reserved.
            </div>
            <div className="flex items-center gap-2 text-slate-700 dark:text-zinc-400 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-600 dark:bg-cyan-400" />
              <span>Engineered for Indian Jurisprudence.</span>
            </div>
          </div>

        </footer>

      </main>

    </div>
  );
};
