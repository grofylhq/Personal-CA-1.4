import React, { useState } from 'react';
import { 
  Shield, 
  ShieldCheck, 
  BrainCircuit, 
  CheckCircle2, 
  ArrowRight, 
  FileText, 
  Sparkles, 
  TrendingUp, 
  Scale, 
  Building2, 
  User, 
  Layers, 
  Cpu, 
  Zap, 
  Lock, 
  AlertCircle, 
  Check, 
  ChevronRight, 
  Coins, 
  BarChart3, 
  PieChart, 
  Activity, 
  FileCheck, 
  ScrollText, 
  Workflow, 
  BadgePercent, 
  FileSpreadsheet, 
  AlertTriangle,
  Send,
  Download,
  Terminal,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence, type Variants } from 'motion/react';
import { Logo } from './Logo';

// Animation variants for bento grid sections (staggered fade-in & slide-up effects)
const bentoContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.06
    }
  }
};

const bentoCardVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1] as const
    }
  }
};

const sectionHeaderVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1] as const
    }
  }
};

export const LandingPage: React.FC<{ onGetStarted: () => void }> = ({ onGetStarted }) => {
  const [activePersona, setActivePersona] = useState<'individual' | 'startup' | 'ca'>('individual');
  const [calcRegime, setCalcRegime] = useState<'new' | 'old'>('new');
  const [incomeValue, setIncomeValue] = useState<number>(1500000);
  const [activeDrafterDoc, setActiveDrafterDoc] = useState<'nda' | 'rent' | 'consultancy'>('nda');
  const [hasExecutedAgent, setHasExecutedAgent] = useState<boolean>(true);

  // Quick tax computation modeler for the interactive calculator bento
  const computeTax = (income: number, regime: 'new' | 'old') => {
    if (regime === 'new') {
      // 2025-26 New Tax Regime (Budget 2024 revised slabs) with standard deduction 75,000
      const netTaxable = Math.max(0, income - 75000);
      if (netTaxable <= 300000) return 0;
      if (netTaxable <= 700000) return 0; // 87A rebate up to 7L
      let tax = 0;
      // 0-3L: Nil
      // 3-7L: 5% (4L * 5% = 20,000)
      // 7-10L: 10% (3L * 10% = 30,000)
      // 10-12L: 15% (2L * 15% = 30,000)
      // 12-15L: 20% (3L * 20% = 60,000)
      // >15L: 30%
      if (netTaxable > 1500000) {
        tax = 20000 + 30000 + 30000 + 60000 + (netTaxable - 1500000) * 0.3;
      } else if (netTaxable > 1200000) {
        tax = 20000 + 30000 + 30000 + (netTaxable - 1200000) * 0.2;
      } else if (netTaxable > 1000000) {
        tax = 20000 + 30000 + (netTaxable - 1000000) * 0.15;
      } else if (netTaxable > 700000) {
        tax = 20000 + (netTaxable - 700000) * 0.1;
      }
      return Math.round(tax * 1.04); // 4% cess
    } else {
      // Old Regime with estimated 80C + 80D (2,00,000 deduction) + standard deduction 50,000
      const deductions = 250000;
      const netTaxable = Math.max(0, income - deductions);
      if (netTaxable <= 500000) return 0;
      let tax = 0;
      // 2.5L-5L: 5% = 12500
      // 5L-10L: 20% = 100000
      // >10L: 30%
      if (netTaxable > 1000000) {
        tax = 12500 + 100000 + (netTaxable - 1000000) * 0.3;
      } else if (netTaxable > 500000) {
        tax = 12500 + (netTaxable - 500000) * 0.2;
      }
      return Math.round(tax * 1.04);
    }
  };

  const calculatedTax = computeTax(incomeValue, calcRegime);
  const otherRegimeTax = computeTax(incomeValue, calcRegime === 'new' ? 'old' : 'new');
  const regimeDifference = Math.abs(calculatedTax - otherRegimeTax);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0B0B0C] text-[#FFFFFF] font-sans selection:bg-[#A855F7] selection:text-white relative overflow-x-hidden">
      {/* Background ambient hero radial gradients */}
      <div className="hero-gradient pointer-events-none" style={{ top: '-200px', left: '-200px' }} />
      <div className="hero-gradient pointer-events-none" style={{ top: '40%', right: '-250px', opacity: 0.1 }} />
      <div className="hero-gradient pointer-events-none" style={{ bottom: '-150px', left: '15%', opacity: 0.08 }} />

      {/* Full-bleed sticky header with edge-to-edge backdrop blur and border */}
      <header className="w-full sticky top-0 z-50 backdrop-blur-2xl bg-[#0B0B0C]/85 border-b border-white/[0.08] transition-all">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 h-20 flex items-center justify-between">
          <div 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="cursor-pointer group flex items-center gap-3.5 select-none"
          >
            <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.25)] group-hover:border-[#A855F7]/60 group-hover:shadow-[0_0_25px_rgba(168,85,247,0.4)] transition-all">
              <Logo size={20} />
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-lg sm:text-xl text-white tracking-tight leading-none group-hover:text-purple-300 transition-colors">
                Personal CA
              </span>
              <span className="text-[10px] font-mono text-zinc-400 tracking-wider uppercase mt-1">
                Vertical AI OS
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <button 
              onClick={() => scrollToSection('product')}
              className="text-xs font-mono uppercase tracking-widest text-zinc-400 hover:text-white transition-colors cursor-pointer py-2"
            >
              Product
            </button>
            <button 
              onClick={() => scrollToSection('architecture')}
              className="text-xs font-mono uppercase tracking-widest text-zinc-400 hover:text-white transition-colors cursor-pointer py-2"
            >
              Architecture
            </button>
            <button 
              onClick={() => scrollToSection('roadmap')}
              className="text-xs font-mono uppercase tracking-widest text-zinc-400 hover:text-white transition-colors cursor-pointer py-2"
            >
              Roadmap
            </button>
            <button 
              onClick={() => scrollToSection('pricing')}
              className="text-xs font-mono uppercase tracking-widest text-zinc-400 hover:text-white transition-colors cursor-pointer py-2"
            >
              Pricing
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={onGetStarted}
              className="cursor-pointer px-5 sm:px-6 py-2.5 rounded-full bg-[#A855F7] hover:bg-[#9333EA] text-white font-semibold text-xs tracking-wider uppercase shadow-[0_0_25px_rgba(168,85,247,0.35)] hover:shadow-[0_0_35px_rgba(168,85,247,0.5)] active:scale-95 transition-all flex items-center gap-2"
            >
              <span>Launch MVP</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </header>

      <main className="w-full relative">
        {/* 1. Hero Section */}
        <section className="w-full pt-16 sm:pt-24 md:pt-32 pb-16 sm:pb-24 relative overflow-hidden">
          <div className="max-w-5xl mx-auto px-6 sm:px-8 text-center flex flex-col items-center relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-mono tracking-widest uppercase text-violet-300 backdrop-blur-md shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
              <span>2ND PLACE · MEDIAL STARTUP SHOWCASE</span>
            </div>
            
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-display font-bold text-white tracking-tight leading-[1.08] sm:leading-[1.05] max-w-4xl mx-auto">
              The Vertical AI OS for Finance, Tax &amp; Law.
            </h1>
            
            <p className="text-base sm:text-xl text-zinc-300/80 max-w-2xl mx-auto my-8 sm:my-10 leading-relaxed font-normal">
              Dashboards only observe. Generic AI hallucinates. Personal CA executes—reconciling statements and drafting legally sound documents.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
              <button 
                onClick={onGetStarted}
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#A855F7] hover:bg-[#9333EA] text-white font-bold text-xs uppercase tracking-wider shadow-[0_0_35px_rgba(168,85,247,0.45)] hover:shadow-[0_0_45px_rgba(168,85,247,0.6)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>TRY FREE MVP — ZERO SETUP</span>
                <ArrowRight size={15} />
              </button>
              <button 
                onClick={() => scrollToSection('architecture')}
                className="w-full sm:w-auto liquid-glass px-7 py-4 text-xs font-mono font-medium text-white/90 hover:text-white hover:border-white/30 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>[ EXPLORE ARCHITECTURE ]</span>
                <Workflow size={14} className="opacity-70" />
              </button>
            </div>

            <div className="mt-10 sm:mt-12 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs font-mono text-zinc-400">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <CheckCircle2 size={13} className="text-emerald-400" />
                100% Deterministic Math
              </span>
              <span className="flex items-center gap-1.5 text-zinc-400">
                <CheckCircle2 size={13} className="text-violet-400" />
                Official CBDT &amp; RBI Grounding
              </span>
              <span className="flex items-center gap-1.5 text-zinc-400">
                <CheckCircle2 size={13} className="text-indigo-400" />
                Zero US Server Data Leaks
              </span>
            </div>
          </div>
        </section>

        {/* 2. Liquid Glass Interface & Interactive Preview */}
        <section className="w-full pb-20 sm:pb-28 relative">
          <div className="max-w-6xl mx-auto px-6 sm:px-8 space-y-8">
            <div 
              className="liquid-glass relative overflow-hidden transition-all duration-300 shadow-[0_25px_60px_rgba(0,0,0,0.6)] text-left grid grid-cols-1 md:grid-cols-2 gap-8 p-6 sm:p-10"
            >
              <div>
                <div className="label text-violet-400 font-mono text-xs uppercase tracking-widest mb-2">System of Action</div>
                <h2 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight mb-4">
                  Stop observing. Start acting.
                </h2>
                <p className="text-zinc-300/80 text-sm sm:text-base leading-relaxed mb-8">
                  Generic dashboards leave you stranded. We bridge the gap between tax diagnostics and statutory execution.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <button 
                    onClick={onGetStarted}
                    className="px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer transition-all flex items-center gap-2 bg-[#A855F7] hover:bg-[#9333EA] text-white shadow-[0_0_20px_rgba(168,85,247,0.35)] active:scale-95"
                  >
                    <span>Launch Prototype</span>
                    <ArrowRight size={14} />
                  </button>
                  <button
                    onClick={() => setHasExecutedAgent(!hasExecutedAgent)}
                    className="px-4 py-2.5 rounded-full border border-white/10 bg-white/[0.04] text-[11px] font-mono text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-all cursor-pointer"
                  >
                    {hasExecutedAgent ? "[ Hide Live Trace ]" : "[ Reveal Live Agent Trace ]"}
                  </button>
                </div>
              </div>

              <div className="md:border-l border-white/10 md:pl-8 flex flex-col justify-center">
                <div className="font-mono text-xs space-y-3.5">
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-[#A855F7]/40 transition-colors">
                    <div className="flex items-center justify-between text-white font-semibold">
                      <span>[01] AIS Reconciliation</span>
                      <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">Zero Variance</span>
                    </div>
                    <p className="text-[11px] text-zinc-400 font-sans mt-1.5 leading-relaxed">
                      Cross-reconciles SFT-006 transaction ledgers against 26AS with automated Section 87A grandfathering parity.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-[#A855F7]/40 transition-colors">
                    <div className="flex items-center justify-between text-white font-semibold">
                      <span>[02] Statutory Drafting</span>
                      <span className="text-[10px] text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20">Cited Sec 148</span>
                    </div>
                    <p className="text-[11px] text-zinc-400 font-sans mt-1.5 leading-relaxed">
                      Generates legally sound objection petitions, revision appeals, and legal notices with pinpoint paragraph citations.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-[#A855F7]/40 transition-colors">
                    <div className="flex items-center justify-between text-white font-semibold">
                      <span>[03] Real-time RBI/CBDT Compliance</span>
                      <span className="text-[10px] text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">Live Gazette</span>
                    </div>
                    <p className="text-[11px] text-zinc-400 font-sans mt-1.5 leading-relaxed">
                      Autonomous ingestion of new Master Directions and CBDT circulars translated into instant portfolio action.
                    </p>
                  </div>
                </div>
              </div>
            </div>

        {/* Live Execution Interactive Comparison Canvas (revealed when toggled or expanded) */}
        {hasExecutedAgent && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-left"
          >
            <div className="liquid-glass p-5 sm:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.7)] relative overflow-hidden">
              {/* Top Window Bar */}
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/[0.08] px-2">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  <span className="text-[11px] font-mono text-zinc-400 ml-2">Personal CA // Autonomous Execution Trace (SFT-006 vs 26AS)</span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  DETERMINISTIC ENGINE
                </span>
              </div>

              {/* Split Screen Container */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Left Panel: Status Quo: System of Record */}
                <div className="rounded-xl border border-rose-500/20 bg-rose-950/10 p-5 flex flex-col justify-between relative overflow-hidden">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-md border border-rose-500/20">
                        Status Quo: System of Record
                      </span>
                      <span className="text-[10px] font-mono text-zinc-500">Stale Dashboard</span>
                    </div>

                    <div className="bg-black/40 border border-white/5 rounded-lg p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-rose-300">
                          <AlertTriangle size={16} />
                          <span className="text-xs font-bold font-mono">AIS Mismatch Detected</span>
                        </div>
                        <span className="text-xs font-mono font-bold text-rose-400">₹42,000 Variance</span>
                      </div>
                      <p className="text-[11px] text-zinc-400 leading-relaxed">
                        Taxpayer reported capital gains differ from SFT-006 transaction statement.
                      </p>
                    </div>

                    <div className="border-l-2 border-zinc-700 pl-3 py-1 space-y-1">
                      <span className="text-[10px] font-mono uppercase text-zinc-500 font-bold">System Inactivity Alert</span>
                      <p className="text-xs text-zinc-400 italic">
                        "Notice warning raised. Please login to the Income Tax Portal (e-Filing) to file formal objections or revisions manually."
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 mt-4 border-t border-white/5 flex items-center justify-between">
                    <span className="text-[11px] text-zinc-500 font-mono">Action State:</span>
                    <span className="text-[11px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                      User Stranded (0% Execution)
                    </span>
                  </div>
                </div>

                {/* Right Panel: Personal CA: System of Action */}
                <div className="rounded-xl border border-violet-500/30 bg-violet-950/20 p-5 flex flex-col justify-between relative overflow-hidden shadow-[inset_0_0_20px_rgba(139,92,246,0.1)]">
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-violet-300 bg-violet-500/20 px-2.5 py-1 rounded-md border border-violet-500/30 flex items-center gap-1.5">
                        <BrainCircuit size={12} className="text-violet-400" />
                        Personal CA: System of Action
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 size={11} />
                        Autonomous Resolution
                      </span>
                    </div>

                    {/* Step 1: Context */}
                    <div className="bg-black/50 border border-violet-500/20 rounded-lg p-3 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-zinc-400 font-mono font-semibold flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                          1. Context
                        </span>
                        <span className="text-[10px] font-mono text-violet-300 bg-violet-500/10 px-1.5 py-0.5 rounded">Sec 87A / Cap Gains</span>
                      </div>
                      <p className="text-xs text-zinc-200 font-medium">
                        CBDT Circular Match: ITAT Special Bench judgment on grandfathering parity applied.
                      </p>
                    </div>

                    {/* Step 2: Action */}
                    <div className="bg-black/50 border border-violet-500/20 rounded-lg p-3 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-zinc-400 font-mono font-semibold flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                          2. Action
                        </span>
                        <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/10 px-1.5 py-0.5 rounded">Deterministic</span>
                      </div>
                      <p className="text-xs text-zinc-200 font-medium">
                        Reconciliation complete: ₹42,000 mapped to 100% statutory source with zero discrepancy.
                      </p>
                    </div>

                    {/* Step 3: Execution */}
                    <div className="bg-black/50 border border-violet-500/20 rounded-lg p-3 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-zinc-400 font-mono font-semibold flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                          3. Execution
                        </span>
                        <span className="text-[10px] font-mono text-teal-300 bg-teal-500/10 px-1.5 py-0.5 rounded">Ready to File</span>
                      </div>
                      <p className="text-xs text-zinc-200 font-medium">
                        Draft legal response generated with citations. Formally ready for assessee sign-off.
                      </p>
                    </div>
                  </div>

                  {/* Badge */}
                  <div className="pt-4 mt-3 border-t border-white/10 flex items-center justify-between">
                    <span className="text-[11px] font-mono text-violet-300 flex items-center gap-1.5">
                      <ShieldCheck size={14} className="text-violet-400" />
                      Zero Hallucinations · Paragraph Cited
                    </span>
                    <button 
                      onClick={onGetStarted}
                      className="px-3 py-1 bg-violet-600 hover:bg-violet-500 text-white rounded-md text-[11px] font-bold tracking-wide transition-colors cursor-pointer"
                    >
                      Review &amp; Execute
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
          </div>
        </section>

        {/* 3. Social Proof & Regulatory Anchor Bar */}
        <section className="w-full py-16 sm:py-20 border-y border-white/[0.08] bg-zinc-950/70 relative">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
            <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-400 text-center mb-10">
              GROUNDED DIRECTLY IN AUTHENTIC INDIAN STATUTES &amp; INSTITUTIONAL FRAMEWORKS
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 sm:gap-6 text-center">
              {[
                { acronym: 'CBDT', name: 'Central Board of Direct Taxes', law: 'Income Tax Act 1961' },
                { acronym: 'GSTN', name: 'Goods and Services Tax Network', law: 'CGST / IGST Acts 2017' },
                { acronym: 'RBI', name: 'Reserve Bank of India', law: 'FEMA & Banking Regulations' },
                { acronym: 'MCA', name: 'Ministry of Corporate Affairs', law: 'Companies Act 2013' },
                { acronym: 'SEBI', name: 'Securities & Exchange Board', law: 'LODR & Inv Guidelines' },
              ].map((inst, i) => (
                <div 
                  key={i} 
                  className="p-4 sm:p-5 rounded-xl border border-white/[0.06] bg-white/[0.02] hover:border-violet-500/40 transition-all group"
                >
                  <span className="text-xl font-display font-black tracking-tight text-zinc-200 group-hover:text-violet-400 transition-colors block">
                    {inst.acronym}
                  </span>
                  <p className="text-[11px] text-zinc-400 font-medium mt-1 truncate">
                    {inst.name}
                  </p>
                  <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block mt-1">
                    {inst.law}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. The Problem: The Execution Gap */}
        <section className="w-full py-24 sm:py-32 relative">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <motion.div 
            variants={sectionHeaderVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            className="text-center max-w-3xl mx-auto mb-16 space-y-3"
          >
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-violet-400 bg-violet-500/10 px-3 py-1 rounded-full border border-violet-500/20">
              THE INDUSTRY BOTTLENECK
            </span>
            <h2 className="text-3xl sm:text-5xl font-display font-bold text-white tracking-tight">
              Fintech gave us charts. It forgot to give us solutions.
            </h2>
            <p className="text-zinc-400 text-base sm:text-lg">
              Modern taxpayers and founders don't have an information shortage. They have an execution bottleneck.
            </p>
          </motion.div>

          {/* 3-Card Bento Comparison */}
          <motion.div 
            variants={bentoContainerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {/* Card 1: Dashboard Fatigue */}
            <motion.div 
              variants={bentoCardVariants}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="liquid-glass p-7 space-y-5 hover:border-white/20 transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <BarChart3 size={24} />
                </div>
                <div className="rounded-lg bg-black/40 border border-white/5 p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono">
                    <span>Tax Shortfall Leak</span>
                    <span className="text-rose-400 font-bold">₹1,84,000</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div className="w-3/4 h-full bg-amber-500" />
                  </div>
                  <span className="text-[10px] text-zinc-500 block">No action buttons available · Sunday 11:42 PM</span>
                </div>
                <h3 className="text-lg font-bold text-white font-display">
                  Dashboards diagnose and abandon
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Apps show you tax shortfalls, liquidity leaks, and compliance deadlines—then leave you alone on confusing government portals on a Sunday morning.
                </p>
              </div>
              <div className="pt-4 border-t border-white/5 text-[11px] font-mono text-zinc-500 flex items-center gap-1.5">
                <AlertCircle size={12} className="text-amber-400" />
                Zero automatic resolution
              </div>
            </motion.div>

            {/* Card 2: The Hallucination Trap */}
            <motion.div 
              variants={bentoCardVariants}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="liquid-glass p-7 space-y-5 hover:border-white/20 transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                  <Terminal size={24} />
                </div>
                <div className="rounded-lg bg-black/40 border border-white/5 p-3 space-y-1.5 font-mono text-[11px]">
                  <p className="text-zinc-500">// Generic LLM Prompt</p>
                  <p className="text-zinc-300">"Under Section 87A in FY 25-26, STCG is exempt up to..."</p>
                  <p className="text-rose-400 font-bold text-[10px] pt-1">
                    ⚠ HALLUCINATION: Cites repealed 2022 clause.
                  </p>
                </div>
                <h3 className="text-lg font-bold text-white font-display">
                  General AI invents outdated law
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Ask a general LLM about Section 87A marginal relief or new capital gains rules; it blends 2023 memory with 2026 queries. In tax and corporate law, a hallucination is a penalty notice.
                </p>
              </div>
              <div className="pt-4 border-t border-white/5 text-[11px] font-mono text-zinc-500 flex items-center gap-1.5">
                <AlertCircle size={12} className="text-rose-400" />
                Statutory risk: Notices &amp; Interest
              </div>
            </motion.div>

            {/* Card 3: Fragmented Silos */}
            <motion.div 
              variants={bentoCardVariants}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="liquid-glass p-7 space-y-5 hover:border-white/20 transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Layers size={24} />
                </div>
                <div className="rounded-lg bg-black/40 border border-white/5 p-3 grid grid-cols-2 gap-2 text-center text-[10px] font-mono">
                  <span className="bg-zinc-800/80 p-1.5 rounded text-zinc-400">5 Bank PDFs</span>
                  <span className="bg-zinc-800/80 p-1.5 rounded text-zinc-400">GSTR-3B JSON</span>
                  <span className="bg-zinc-800/80 p-1.5 rounded text-zinc-400">Contract Drive</span>
                  <span className="bg-zinc-800/80 p-1.5 rounded text-zinc-400">Excel Ledger</span>
                </div>
                <h3 className="text-lg font-bold text-white font-display">
                  Scattered tools, zero synergy
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Your banking data, legal contracts, tax computations, and compliance deadlines live across 5 different apps, forcing you to waste days doing manual data entry.
                </p>
              </div>
              <div className="pt-4 border-t border-white/5 text-[11px] font-mono text-zinc-500 flex items-center gap-1.5">
                <AlertCircle size={12} className="text-indigo-400" />
                Operational friction: 40+ hours wasted
              </div>
            </motion.div>
          </motion.div>
          </div>
        </section>

        {/* 5. The Solution: Core Product Capabilities (Feature Bento Grid) */}
        <section id="product" className="w-full py-24 sm:py-32 relative scroll-mt-24 sm:scroll-mt-28">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <motion.div 
            variants={sectionHeaderVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            className="text-center max-w-3xl mx-auto mb-16 space-y-3"
          >
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#A855F7] bg-[#A855F7]/10 px-3 py-1 rounded-full border border-[#A855F7]/20">
              CAPABILITIES LIVE IN MVP
            </span>
            <h2 className="text-3xl sm:text-5xl font-display font-bold text-white tracking-tight">
              From apps that monitor, to an AI that executes.
            </h2>
            <p className="text-zinc-400 text-base sm:text-lg">
              Deterministic engines that don't just calculate—they compose actions, draft binding papers, and keep you compliant.
            </p>
          </motion.div>

          {/* 2x2 Asymmetric Bento Grid */}
          <motion.div 
            variants={bentoContainerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {/* Bento Box 1: Live Regulatory Radar (The Intel Hub) */}
            <motion.div 
              variants={bentoCardVariants}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              id="intel-hub" 
              className="liquid-glass p-7 space-y-5 hover:border-[#A855F7]/40 transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold uppercase text-violet-400 bg-violet-500/10 px-2.5 py-1 rounded-md border border-violet-500/20">
                    Live Regulatory Radar
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Updated 2h ago
                  </span>
                </div>

                {/* UI Preview Card */}
                <div className="rounded-xl border border-white/10 bg-black/60 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-mono text-zinc-500 uppercase">RBI / Circular No. 2026/04</span>
                      <h4 className="text-sm font-bold text-white mt-0.5">
                        RBI Minimum Balance &amp; Penalty Mandates
                      </h4>
                    </div>
                    <span className="text-[10px] font-mono bg-violet-500/20 text-violet-300 px-2 py-0.5 rounded border border-violet-500/30 shrink-0">
                      High Impact
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    New statutory cap prevents negative balance penalization on dormant current accounts. Automatic advisory generated.
                  </p>
                  <button 
                    onClick={onGetStarted}
                    className="w-full py-2 bg-gradient-to-r from-violet-600/30 to-indigo-600/30 hover:from-violet-600/50 hover:to-indigo-600/50 border border-violet-500/40 rounded-lg text-xs font-mono font-bold text-violet-200 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles size={13} className="text-violet-400" />
                    <span>[ Consult AI on My Finances ]</span>
                  </button>
                </div>

                <h3 className="text-xl font-bold text-white font-display">
                  The Real-Time Intel Hub
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Statutes monitored in real time. We parse amendments from CBDT, RBI, and MCA the hour they publish, immediately calculating what they mean for your wallet, brackets, or business entity.
                </p>
              </div>
              <div className="pt-4 border-t border-white/5 text-xs text-zinc-500 font-mono">
                Source verified: Gazettes of India &amp; Official Master Directions
              </div>
            </motion.div>

            {/* Bento Box 2: Financial Vitality Engine */}
            <motion.div 
              variants={bentoCardVariants}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="liquid-glass p-7 space-y-5 hover:border-[#A855F7]/40 transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold uppercase text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
                    Vitality Engine
                  </span>
                  <span className="text-[10px] font-mono text-zinc-400">Executive Health Index</span>
                </div>

                {/* UI Preview: Radial Dial / Metrics */}
                <div className="rounded-xl border border-white/10 bg-black/60 p-4 flex items-center justify-between">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">Financial Vitality Score</span>
                    <div className="text-3xl font-display font-black text-white flex items-baseline gap-1">
                      <span>78</span>
                      <span className="text-sm font-normal text-zinc-500">/ 100</span>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                      <TrendingUp size={12} />
                      <span>Top 12% in tax-loss harvesting resilience</span>
                    </div>
                  </div>

                  <div className="w-20 h-20 rounded-full border-4 border-zinc-800 border-t-violet-500 border-r-indigo-500 flex items-center justify-center relative shadow-[0_0_20px_rgba(139,92,246,0.3)]">
                    <Activity size={24} className="text-violet-400" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div className="bg-black/30 border border-white/5 p-2.5 rounded-lg">
                    <span className="text-zinc-500 block text-[10px]">LIQUIDITY RUNWAY</span>
                    <span className="text-white font-bold">14.2 Months</span>
                  </div>
                  <div className="bg-black/30 border border-white/5 p-2.5 rounded-lg">
                    <span className="text-zinc-500 block text-[10px]">HARVESTABLE LOSS</span>
                    <span className="text-violet-300 font-bold">₹1,18,500</span>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white font-display">
                  Financial Vitality Engine
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  A single operational score tracking liquidity, capital allocation, and statutory optimization. Move beyond tracking vibes to managing true financial resilience.
                </p>
              </div>
              <div className="pt-4 border-t border-white/5 text-xs text-zinc-500 font-mono">
                Integrates Section 54F rollover &amp; emergency liquidity reserves
              </div>
            </motion.div>

            {/* Bento Box 3: Chat-Integrated Financial Calculators */}
            <motion.div 
              variants={bentoCardVariants}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="liquid-glass p-7 space-y-5 hover:border-[#A855F7]/40 transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold uppercase text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-md border border-indigo-500/20">
                    Interactive Computation
                  </span>
                  <span className="text-[10px] font-mono text-zinc-400">Zero Menu Hunting</span>
                </div>

                {/* UI Preview: Inline Calculator Simulation */}
                <div className="rounded-xl border border-white/10 bg-black/60 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-zinc-300 font-semibold">Annual Taxable Income:</span>
                    <span className="text-xs font-mono font-bold text-violet-300 bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20">
                      ₹{(incomeValue).toLocaleString('en-IN')}
                    </span>
                  </div>

                  {/* Slider Control */}
                  <input 
                    type="range" 
                    min={600000} 
                    max={3000000} 
                    step={50000}
                    value={incomeValue}
                    onChange={(e) => setIncomeValue(Number(e.target.value))}
                    className="w-full accent-violet-500 bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
                  />

                  {/* Regime Switcher */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => setCalcRegime('new')}
                      className={`py-2 px-3 rounded-lg text-xs font-mono font-bold transition-all ${
                        calcRegime === 'new'
                          ? 'bg-violet-600 text-white shadow-sm'
                          : 'bg-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      New Regime: ₹{calculatedTax.toLocaleString('en-IN')}
                    </button>
                    <button
                      onClick={() => setCalcRegime('old')}
                      className={`py-2 px-3 rounded-lg text-xs font-mono font-bold transition-all ${
                        calcRegime === 'old'
                          ? 'bg-violet-600 text-white shadow-sm'
                          : 'bg-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      Old Regime: ₹{otherRegimeTax.toLocaleString('en-IN')}
                    </button>
                  </div>

                  <div className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 p-2 rounded border border-emerald-500/20 flex items-center justify-between">
                    <span>Recommended Regime:</span>
                    <span className="font-bold uppercase">
                      {calculatedTax <= otherRegimeTax ? "New Regime" : "Old Regime"} (Saves ₹{regimeDifference.toLocaleString('en-IN')})
                    </span>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white font-display">
                  Chat-Integrated Financial Calculators
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Intent-driven computation. Don't hunt through menus for tools. Simply ask, and Personal CA pulls up the exact regime modeler, capital gains estimator, or HRA calculator inline.
                </p>
              </div>
              <div className="pt-4 border-t border-white/5 text-xs text-zinc-500 font-mono">
                Deterministic calculation via symbolic rule tables
              </div>
            </motion.div>

            {/* Bento Box 4: One-Click Legal & Compliance Drafter */}
            <motion.div 
              variants={bentoCardVariants}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="liquid-glass p-7 space-y-5 hover:border-[#A855F7]/40 transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold uppercase text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded-md border border-purple-500/20">
                    Statutory Drafter
                  </span>
                  <span className="text-[10px] font-mono text-zinc-400">Indian Legal Jurisdiction</span>
                </div>

                {/* UI Preview: Document Preview Pane */}
                <div className="rounded-xl border border-white/10 bg-black/60 p-4 space-y-3">
                  <div className="flex items-center gap-1.5 pb-2 border-b border-white/5">
                    {(['nda', 'rent', 'consultancy'] as const).map((doc) => (
                      <button
                        key={doc}
                        onClick={() => setActiveDrafterDoc(doc)}
                        className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase font-bold transition-all ${
                          activeDrafterDoc === doc
                            ? 'bg-purple-600 text-white'
                            : 'bg-zinc-800 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {doc === 'nda' ? 'Mutual NDA' : doc === 'rent' ? 'Rent Agreement' : 'Consultancy Agmt'}
                      </button>
                    ))}
                  </div>

                  <div className="bg-zinc-950 p-3 rounded-lg border border-white/5 space-y-1.5 font-mono text-[11px]">
                    <div className="flex items-center justify-between text-zinc-500 text-[10px]">
                      <span>FORMAT: INDIAN CONTRACT ACT 1872</span>
                      <span className="text-emerald-400">VALIDATED CLAUSES</span>
                    </div>
                    <p className="text-zinc-200 font-semibold truncate">
                      {activeDrafterDoc === 'nda' && "NON-DISCLOSURE AGREEMENT (RECIPROCAL)"}
                      {activeDrafterDoc === 'rent' && "RESIDENTIAL LEASE & LICENCE AGREEMENT"}
                      {activeDrafterDoc === 'consultancy' && "MASTER STRATEGIC CONSULTANCY SERVICES AGMT"}
                    </p>
                    <p className="text-zinc-400 text-[10px] leading-relaxed line-clamp-2">
                      "Governed under the laws of the Republic of India with exclusive arbitration jurisdiction in Mumbai / New Delhi..."
                    </p>
                  </div>

                  <button 
                    onClick={onGetStarted}
                    className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 rounded-lg text-xs font-mono font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Download size={13} />
                    <span>Download Ready-To-Sign PDF/DOCX</span>
                  </button>
                </div>

                <h3 className="text-xl font-bold text-white font-display">
                  One-Click Legal &amp; Compliance Drafter
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Turn compliance friction into instant paperwork. Generate tailored consultancy contracts, rent agreements, and entity structuring briefs in seconds.
                </p>
              </div>
              <div className="pt-4 border-t border-white/5 text-xs text-zinc-500 font-mono">
                Court-tested Indian arbitration and stamp duty guidance
              </div>
            </motion.div>
          </motion.div>
          </div>
        </section>

        {/* 6. The Proprietary Moat: Specialized Domain SLM vs. Generic Wrappers */}
        <section id="architecture" className="w-full py-24 sm:py-32 bg-gradient-to-b from-zinc-950/90 via-[#0B0B0C] to-zinc-950/90 border-y border-white/[0.08] relative scroll-mt-24 sm:scroll-mt-28">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <motion.div 
              variants={sectionHeaderVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
              className="text-center max-w-3xl mx-auto mb-16 space-y-3"
            >
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#A855F7] bg-[#A855F7]/10 px-3 py-1 rounded-full border border-[#A855F7]/20">
                PROPRIETARY ARCHITECTURAL MOAT
              </span>
              <h2 className="text-3xl sm:text-5xl font-display font-bold text-white tracking-tight">
                Engineered specifically for Indian law. Not a generic US wrapper.
              </h2>
              <p className="text-zinc-400 text-base sm:text-lg">
                Why our technical approach guarantees deterministic accuracy where foundation models fail.
              </p>
            </motion.div>

            {/* 3-Column Technical Pillar Architecture */}
            <motion.div 
              variants={bentoContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8"
            >
              {/* Column 1: Specialized Domain SLM */}
              <motion.div 
                variants={bentoCardVariants}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="liquid-glass p-8 space-y-5 hover:border-[#A855F7]/40 transition-all group"
              >
                <div className="w-14 h-14 rounded-2xl bg-[#A855F7]/10 border border-[#A855F7]/20 flex items-center justify-center text-[#A855F7] group-hover:scale-110 transition-transform">
                  <BrainCircuit size={28} />
                </div>
                <span className="text-xs font-mono uppercase text-[#A855F7] font-bold block">Pillar 01 // Domain Model</span>
                <h3 className="text-xl font-bold text-white font-display">
                  Vertical Training Corpus
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Trained ground-up on 30+ years of Income Tax Appellate Tribunal (ITAT) judgments, official gazette notifications, and Indian corporate compliance paperwork. Optimized for precision over edge inference.
                </p>
                <div className="pt-4 border-t border-white/5 text-[11px] font-mono text-zinc-500">
                  Zero US-tax contamination · Indian accounting principles
                </div>
              </motion.div>

              {/* Column 2: Deterministic Verification Layer */}
              <motion.div 
                variants={bentoCardVariants}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="liquid-glass p-8 space-y-5 hover:border-[#A855F7]/40 transition-all group"
              >
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                  <Scale size={28} />
                </div>
                <span className="text-xs font-mono uppercase text-indigo-400 font-bold block">Pillar 02 // Precision Engine</span>
                <h3 className="text-xl font-bold text-white font-display">
                  Symbolic Math + Rule Verification
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Language models shouldn't do tax arithmetic probabilistically. Our architecture combines neural language understanding with deterministic rule engines to guarantee exact mathematical figures.
                </p>
                <div className="pt-4 border-t border-white/5 text-[11px] font-mono text-zinc-500">
                  Mathematical proof checks before token emission
                </div>
              </motion.div>

              {/* Column 3: Two-Tier Ingestion Pipeline */}
              <motion.div 
                variants={bentoCardVariants}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="liquid-glass p-8 space-y-5 hover:border-[#A855F7]/40 transition-all group"
              >
                <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                  <Cpu size={28} />
                </div>
                <span className="text-xs font-mono uppercase text-purple-400 font-bold block">Pillar 03 // Memory Architecture</span>
                <h3 className="text-xl font-bold text-white font-display">
                  Zero Context-Drop Ingestion
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Combines vision document parsing with long-horizon context management. Upload 50-page bank statements, blurred invoices, and complex ledgers with zero memory blowup.
                </p>
                <div className="pt-4 border-t border-white/5 text-[11px] font-mono text-zinc-500">
                  OCR-grade tabular extraction for complex passbooks
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* 7. Built for the Whole Ecosystem (Segmented Tabs) */}
        <section id="roadmap" className="w-full py-24 sm:py-32 relative scroll-mt-24 sm:scroll-mt-28">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <motion.div 
              variants={sectionHeaderVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
              className="text-center max-w-3xl mx-auto mb-16 space-y-3"
            >
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-violet-400 bg-violet-500/10 px-3 py-1 rounded-full border border-violet-500/20">
              EXPANSION ROADMAP
            </span>
            <h2 className="text-3xl sm:text-5xl font-display font-bold text-white tracking-tight">
              One platform. Specialized execution for every stakeholder.
            </h2>
            <p className="text-zinc-400 text-base sm:text-lg">
              Tailored agentic operating systems serving salaried employees, scale-up founders, and practicing CAs.
            </p>
          </motion.div>

          {/* Persona Switcher Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
            <button
              onClick={() => setActivePersona('individual')}
              className={`px-5 py-3 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activePersona === 'individual'
                  ? 'bg-zinc-800 text-white border border-white/20 shadow-lg'
                  : 'bg-zinc-900/60 text-zinc-400 border border-white/5 hover:text-white'
              }`}
            >
              <User size={16} />
              <span>Individuals &amp; Taxpayers</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold ml-1">
                LIVE NOW
              </span>
            </button>

            <button
              onClick={() => setActivePersona('startup')}
              className={`px-5 py-3 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activePersona === 'startup'
                  ? 'bg-zinc-800 text-white border border-white/20 shadow-lg'
                  : 'bg-zinc-900/60 text-zinc-400 border border-white/5 hover:text-white'
              }`}
            >
              <Building2 size={16} />
              <span>Founders, Startups &amp; SMEs</span>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-bold ml-1">
                COMING SOON
              </span>
            </button>

            <button
              onClick={() => setActivePersona('ca')}
              className={`px-5 py-3 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activePersona === 'ca'
                  ? 'bg-zinc-800 text-white border border-white/20 shadow-lg'
                  : 'bg-zinc-900/60 text-zinc-400 border border-white/5 hover:text-white'
              }`}
            >
              <Scale size={16} />
              <span>Chartered Accountants &amp; Advocates</span>
              <span className="text-[10px] bg-violet-500/20 text-violet-300 px-2 py-0.5 rounded-full font-bold ml-1">
                IN DEVELOPMENT
              </span>
            </button>
          </div>

          {/* Tab Content Display */}
          <div className="liquid-glass p-8 sm:p-12 relative overflow-hidden">
            <AnimatePresence mode="wait">
              {activePersona === 'individual' && (
                <motion.div
                  key="individual"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center"
                >
                  <div className="space-y-6">
                    <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-mono px-3 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Live in Current MVP Release
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold font-display text-white">
                      The Personal Autonomous Tax &amp; Wealth Pilot
                    </h3>
                    <p className="text-zinc-400 text-sm leading-relaxed">
                      For salaried professionals, consultants, and active investors who want zero compliance panic and optimized net wealth.
                    </p>
                    <ul className="space-y-3 text-sm text-zinc-300">
                      {[
                        "Dynamic tax regime evaluator (Old vs New down to the rupee)",
                        "Capital gains modeling across Equity, Debt, Real Estate & F&O",
                        "Live AIS/TIS discrepancy reconciliation with official source citations",
                        "Instant legal document generator (Rent agreements, gift deeds)"
                      ].map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <button 
                      onClick={onGetStarted}
                      className="px-6 py-3 bg-white text-black hover:bg-zinc-200 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                    >
                      Test Individual Workflows
                    </button>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/60 p-5 space-y-3 font-mono text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-white/5 text-[10px] text-zinc-500">
                      <span>PROFILE: SALARIED + PORTFOLIO</span>
                      <span className="text-emerald-400">OPTIMIZED STATUS</span>
                    </div>
                    <div className="p-3 bg-zinc-900 rounded-lg space-y-1">
                      <span className="text-zinc-400 text-[10px]">SECTION 87A REBATE</span>
                      <p className="text-white font-bold">100% Tax Relief Verified on STCG 111A</p>
                    </div>
                    <div className="p-3 bg-zinc-900 rounded-lg space-y-1">
                      <span className="text-zinc-400 text-[10px]">HRA MAXIMIZATION ENGINE</span>
                      <p className="text-white font-bold">₹1,44,000 Exempted via Metro Exemption Clause</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {activePersona === 'startup' && (
                <motion.div
                  key="startup"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center"
                >
                  <div className="space-y-6">
                    <div className="inline-flex items-center gap-2 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-mono px-3 py-1 rounded-full">
                      <Sparkles size={12} />
                      Sprint Q3 2026 Target
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold font-display text-white">
                      The Virtual AI CFO for High-Velocity Startups
                    </h3>
                    <p className="text-zinc-400 text-sm leading-relaxed">
                      Transform messy operational bank accounts, vendor invoices, and compliance deadlines into an automated, investor-ready finance desk.
                    </p>
                    <ul className="space-y-3 text-sm text-zinc-300">
                      {[
                        "Automated bank-to-GST reconciliation engine",
                        "Cash-flow forecasting & burn-rate intelligence",
                        "Autonomous WhatsApp payment recovery agent for delayed receivables",
                        "Entity formation comparisons (LLP vs. Pvt Ltd) and fundraising hygiene"
                      ].map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <CheckCircle2 size={16} className="text-amber-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <button 
                      onClick={onGetStarted}
                      className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer"
                    >
                      Join Founder Waitlist
                    </button>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/60 p-5 space-y-3 font-mono text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-white/5 text-[10px] text-zinc-500">
                      <span>MODULE: RECEIVABLES AGENT</span>
                      <span className="text-amber-400">AUTONOMOUS DISPATCH</span>
                    </div>
                    <div className="p-3 bg-zinc-900 rounded-lg space-y-1">
                      <span className="text-zinc-400 text-[10px]">INVOICE INV-2026-89</span>
                      <p className="text-white font-bold">₹4,50,000 · 34 Days Overdue (MSME Samadhaan Act 45-day trigger)</p>
                    </div>
                    <div className="p-3 bg-zinc-900 rounded-lg space-y-1">
                      <span className="text-zinc-400 text-[10px]">AUTONOMOUS REMINDER DISPATCHED</span>
                      <p className="text-amber-300 font-bold">Formal statutory interest accrued: ₹6,750 (Compounded Monthly)</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {activePersona === 'ca' && (
                <motion.div
                  key="ca"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center"
                >
                  <div className="space-y-6">
                    <div className="inline-flex items-center gap-2 bg-violet-500/10 text-violet-400 border border-violet-500/20 text-xs font-mono px-3 py-1 rounded-full">
                      <Scale size={12} />
                      Practitioner Collaborative Layer
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold font-display text-white">
                      10x Leverage for Practicing CAs &amp; Law Firms
                    </h3>
                    <p className="text-zinc-400 text-sm leading-relaxed">
                      Eliminate mundane data extraction from messy client statements. Focus your practice on high-value litigation, structure advisory, and compliance assurance.
                    </p>
                    <ul className="space-y-3 text-sm text-zinc-300">
                      {[
                        "Automated transformation of messy client bank PDFs into CA-ready working papers",
                        "Connect CA gateway routing complex procedural filings to certified practitioners",
                        "10x operational leverage for solo and mid-tier practices",
                        "Automated statutory case-law retrieval citing ITAT / High Court precedents"
                      ].map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <CheckCircle2 size={16} className="text-violet-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <button 
                      onClick={onGetStarted}
                      className="px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer"
                    >
                      Partner as a Certified CA
                    </button>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/60 p-5 space-y-3 font-mono text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-white/5 text-[10px] text-zinc-500">
                      <span>AUDIT PREPARATION DESK</span>
                      <span className="text-violet-400">WORKING PAPER V2</span>
                    </div>
                    <div className="p-3 bg-zinc-900 rounded-lg space-y-1">
                      <span className="text-zinc-400 text-[10px]">SECTION 40(A)(3) CASH VIOLATIONS</span>
                      <p className="text-emerald-400 font-bold">0 Violations Detected across 2,400 Line Items</p>
                    </div>
                    <div className="p-3 bg-zinc-900 rounded-lg space-y-1">
                      <span className="text-zinc-400 text-[10px]">GSTR-2B VS 3B ITC MATCHING</span>
                      <p className="text-white font-bold">99.8% Matched · ₹14,200 Ineligible ITC Flagged</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          </div>
        </section>

        {/* 8. How It Works (The 3-Step Execution Workflow) */}
        <section className="w-full py-24 sm:py-32 bg-zinc-950/40 border-y border-white/[0.06] relative">
          <div className="max-w-5xl mx-auto px-6 sm:px-8 text-center">
            <motion.div 
              variants={sectionHeaderVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
              className="max-w-2xl mx-auto mb-16 space-y-3"
            >
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-violet-400 bg-violet-500/10 px-3 py-1 rounded-full border border-violet-500/20">
                THE WORKFLOW
              </span>
              <h2 className="text-3xl sm:text-5xl font-display font-bold text-white tracking-tight">
                Three steps from friction to execution.
              </h2>
              <p className="text-zinc-400 text-base">
                Engineered to minimize human data entry while ensuring complete statutory audit trails.
              </p>
            </motion.div>

            <motion.div 
              variants={bentoContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left"
            >
              {/* Step 1: Ingest */}
              <motion.div 
                variants={bentoCardVariants}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="liquid-glass p-8 space-y-4 hover:border-[#A855F7]/30 transition-all relative"
              >
                <span className="text-4xl font-display font-black text-[#A855F7]/40">01</span>
                <h3 className="text-xl font-bold text-white font-display">
                  Connect Your Context
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Upload bank statements, drag in PDF invoices, or query your tax situation directly. Everything stays encrypted and confined to Indian data security standards.
                </p>
                <div className="pt-2 text-[11px] font-mono text-zinc-500">
                  AES-256 + Local sandboxing
                </div>
              </motion.div>

              {/* Step 2: Reason */}
              <motion.div 
                variants={bentoCardVariants}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="liquid-glass p-8 space-y-4 hover:border-[#A855F7]/30 transition-all relative"
              >
                <span className="text-4xl font-display font-black text-indigo-400/40">02</span>
                <h3 className="text-xl font-bold text-white font-display">
                  Deterministic Grounding
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  The engine runs statutory checks against live CBDT, GSTN, and MCA databases, verifying applicability down to the specific section and clause.
                </p>
                <div className="pt-2 text-[11px] font-mono text-zinc-500">
                  Rule engine verification
                </div>
              </motion.div>

              {/* Step 3: Execute */}
              <motion.div 
                variants={bentoCardVariants}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="liquid-glass p-8 space-y-4 hover:border-[#A855F7]/30 transition-all relative"
              >
                <span className="text-4xl font-display font-black text-[#A855F7]/40">03</span>
                <h3 className="text-xl font-bold text-white font-display">
                  Instant Actionable Output
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Receive audit-ready reconciliations, download legally sound documents, or execute tax optimizations with full audit logs.
                </p>
                <div className="pt-2 text-[11px] font-mono text-zinc-500">
                  Court-tested statutory draft
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* 9. Pricing & Early Access */}
        <section id="pricing" className="w-full py-24 sm:py-32 relative scroll-mt-24 sm:scroll-mt-28">
          <div className="max-w-4xl mx-auto px-6 sm:px-8">
            <motion.div 
              variants={sectionHeaderVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
              className="text-center mb-12 space-y-3"
            >
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#A855F7] bg-[#A855F7]/10 px-3 py-1 rounded-full border border-[#A855F7]/20">
                EARLY ACCESS PROGRAM
              </span>
              <h2 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
                Simple, transparent access while we build in public.
              </h2>
            </motion.div>

            {/* Pricing Card */}
            <motion.div 
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] as const }}
              className="liquid-glass p-8 sm:p-10 shadow-[0_0_50px_rgba(168,85,247,0.15)] relative overflow-hidden border border-[#A855F7]/30"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-8 border-b border-white/10">
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#A855F7] bg-[#A855F7]/10 px-3 py-1 rounded-full border border-[#A855F7]/20">
                    Early Access MVP
                  </span>
                  <h3 className="text-2xl font-bold text-white font-display mt-2">
                    Complete Platform Sandbox
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">No credit card required. Help us shape the platform.</p>
                </div>

                <div className="text-left sm:text-right">
                  <span className="text-4xl sm:text-5xl font-display font-black text-white">₹0</span>
                  <span className="text-sm text-zinc-400 ml-1">/ Free</span>
                  <p className="text-[11px] font-mono text-emerald-400 mt-0.5">100% Free During Beta</p>
                </div>
              </div>

              {/* Feature Checklist */}
              <div className="py-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  "10 Free AI consultations per session",
                  "Full access to real-time Intel Hub & statutory alerts",
                  "Complete Financial Vitality scoring & net worth tracking",
                  "Core tax estimators (Capital Gains, HRA, Old vs. New Regime)",
                  "Instant legal document generation templates",
                  "Encrypted local storage adhering to Indian IT guidelines"
                ].map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-sm text-zinc-300">
                    <CheckCircle2 size={16} className="text-[#A855F7] shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <button 
                onClick={onGetStarted}
                className="w-full py-4 rounded-xl bg-[#A855F7] hover:bg-[#9333EA] text-white font-semibold text-sm uppercase tracking-wider shadow-lg shadow-[#A855F7]/30 active:scale-98 transition-all cursor-pointer"
              >
                Start Using Personal CA Now
              </button>
            </motion.div>

            {/* Fiduciary Disclaimer Box */}
            <div className="p-4 rounded-xl border border-white/5 bg-zinc-950/60 mt-6 text-center">
              <p className="text-xs text-zinc-500 leading-relaxed max-w-3xl mx-auto">
                <strong>Disclaimer:</strong> Personal CA is an AI-powered financial, tax, and legal productivity platform currently in MVP. It provides technology-enabled analysis and drafting assistance, not certified legal representation or SEBI-registered portfolio management. Users should consult licensed professionals for final statutory audits.
              </p>
            </div>
          </div>
        </section>

        {/* 10. Final Call to Action (High-Conversion Footer Banner) */}
        <section className="w-full py-28 sm:py-36 border-t border-white/[0.08] bg-gradient-to-b from-[#0B0B0C] to-zinc-950 text-center relative overflow-hidden">
          <div className="max-w-4xl mx-auto px-6 sm:px-8 space-y-8 relative z-10">
            <h2 className="text-3xl sm:text-5xl font-display font-bold text-white tracking-tight">
              Stop drowning in financial data. Start executing.
            </h2>
            <p className="text-zinc-400 text-base sm:text-lg max-w-2xl mx-auto">
              Join hundreds of individuals and founders using Personal CA to navigate compliance with zero hallucinations.
            </p>
            <div className="pt-2">
              <button 
                onClick={onGetStarted}
                className="px-10 py-5 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold rounded-xl text-lg shadow-[0_0_40px_rgba(168,85,247,0.25)] active:scale-95 transition-all cursor-pointer inline-flex items-center gap-3"
              >
                <span>Launch the Free MVP</span>
                <ArrowRight size={20} />
              </button>
            </div>
            <p className="text-xs font-mono text-zinc-500">
              Runs in browser · No downloads required · Instant access
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-white/[0.08] bg-[#070708] py-14 sm:py-16 text-center">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 flex flex-col items-center gap-6">
          <div className="font-mono text-xs text-zinc-500 uppercase tracking-widest">
            © 2026 PERSONAL CA · ENGINEERED IN INDIA
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 text-xs font-mono text-zinc-400">
            <button 
              onClick={() => scrollToSection('product')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              [ PRODUCT ]
            </button>
            <button 
              onClick={() => scrollToSection('architecture')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              [ ARCHITECTURE ]
            </button>
            <button 
              onClick={() => scrollToSection('roadmap')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              [ ROADMAP ]
            </button>
            <button 
              onClick={() => scrollToSection('pricing')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              [ PRICING ]
            </button>
            <button 
              onClick={onGetStarted}
              className="hover:text-violet-400 transition-colors cursor-pointer"
            >
              [ LAUNCH MVP ]
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
