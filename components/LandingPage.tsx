import React, { useState } from 'react';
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
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  // Interactive scenario state for the Deterministic Engine Canvas
  const [activeScenario, setActiveScenario] = useState<'87a' | '112a' | 'gst_rcm'>('87a');
  
  // Interactive state for the technical architecture layer inspector
  const [selectedLayer, setSelectedLayer] = useState<number>(2);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scenarios = {
    '87a': {
      title: 'Section 87A Marginal Relief (FY 2025-26)',
      statute: 'Finance Act 2024 · IT Act § 87A(1) r/w § 115BAC',
      probabilisticOutput: {
        tag: 'HALLUCINATION DETECTED // GENERAL_LLM_v4',
        status: 'CRITICAL FAILURE · AUDIT RISK',
        code: `// Output from standard Silicon Valley 70B Model:
def compute_tax(income):
    # Model recalls obsolete Budget 2023 limit
    if income <= 700000:
        return 0 # Standard rebate
    else:
        # Fails to compute marginal relief on 7,00,000 to 7,27,770 cliff!
        tax = (income - 700000) * 0.10 + 20000
        return tax # ₹25,000 tax on ₹7,10,000 income (Incorrect!)`,
        critique: 'Applies stale FY 2023-24 rebate thresholds. Misses the statutory marginal relief amendment under sub-clause (b), producing an unlawful ₹25,000 tax demand.'
      },
      deterministicOutput: {
        tag: 'PERSONAL_CA // SOVEREIGN_CORE_v0.1',
        status: 'MATHEMATICALLY PROVEN · CBDT GAZETTE VERIFIED',
        logs: [
          '> Ingesting: CBDT Circular No. 04/2026 & Gazetted Finance Act § 115BAC(1A)',
          '> Isolating Logic: Neural parser decoupled from arithmetic runtime',
          '> Rule Invariant: Marginal Relief = Tax payable exceeds (Net Income - ₹7,00,000)',
          '> Evaluated Slabs: 0-3L @0%, 3-7L @5% [₹20,000 base]',
          '> Exact Rupee Proof: Gross Tax ₹21,000 -> Relief ₹11,000 applied',
          '> Net Tax Payable: ₹10,000 + 4% HEC = ₹10,400 (Zero Hallucination)'
        ],
        verdict: 'Deterministic proof generated with statutory clause citation.'
      }
    },
    '112a': {
      title: 'LTCG Grandfathering Under Section 112A',
      statute: 'Income Tax Act § 112A r/w CBDT Circular 07/2018',
      probabilisticOutput: {
        tag: 'HALLUCINATION DETECTED // GENERAL_LLM_v4',
        status: 'ARITHMETIC ERROR · CLAUSE CONFUSION',
        code: `// Output from standard Silicon Valley 70B Model:
def ltcg_equity(sale_price, cost_price, fmv_jan31):
    # Model guesses Cost Inflation Index (CII) applies
    indexed_cost = cost_price * (363 / 280) # WRONG: CII disallowed u/s 112A
    taxable_gain = sale_price - indexed_cost - 100000
    return max(0, taxable_gain * 0.10) # Fabricates indexing formula`,
        critique: 'Inappropriately injects Cost Inflation Indexing (which is prohibited under § 112A Proviso) and misinterprets the 31 Jan 2018 FMV ceiling rule.'
      },
      deterministicOutput: {
        tag: 'PERSONAL_CA // SOVEREIGN_CORE_v0.1',
        status: 'MATHEMATICALLY PROVEN · CBDT GAZETTE VERIFIED',
        logs: [
          '> Ingesting: § 112A Proviso 1 & 2 [Grandfathering Invariant Engine]',
          '> Step 1: Lower of [FMV as on 31-Jan-2018, Actual Consideration]',
          '> Step 2: Higher of [Step 1 Result, Actual Acquisition Cost]',
          '> Indexation Check: Assert forbidden by § 112A(3) -> Execution blocked',
          '> Exemption Applied: Strict ₹1,25,000 threshold under revised Budget 2024',
          '> Symbolic Proof: Output strictly grounded to form ITR-2 Schedule CG'
        ],
        verdict: 'Zero arithmetic ambiguity. Full compliance with CBDT circular.'
      }
    },
    'gst_rcm': {
      title: 'GST Reverse Charge on Director Remuneration',
      statute: 'Notification No. 13/2017-CT(R) & Circular 140/10/2020-GST',
      probabilisticOutput: {
        tag: 'HALLUCINATION DETECTED // GENERAL_LLM_v4',
        status: 'LEGAL CONTEXT COLLAPSE',
        code: `// Output from standard Silicon Valley 70B Model:
"All payments made to corporate directors are strictly subject to 
18% GST under Reverse Charge Mechanism (RCM) by the company."
# FAILS to distinguish:
# - Executive Directors under contract of service (TDS u/s 192 - NO GST)
# - Independent Directors under sitting fee / commission (TDS u/s 194J - RCM Applies)`,
        critique: 'Collapses employer-employee statutory carveouts under Schedule III of the CGST Act. Inadvertently creates false RCM tax liability for the company.'
      },
      deterministicOutput: {
        tag: 'PERSONAL_CA // SOVEREIGN_CORE_v0.1',
        status: 'STATUTORY PROOF · CIRCULAR 140 GROUNDED',
        logs: [
          '> Parser Trigger: Director payment ledger entry detected',
          '> Disambiguation Logic: Inspect contract of service vs. contract for services',
          '> Statutory Grounding: Verify TDS deduction section (192 Salary vs. 194J Professional)',
          '> Schedule III Verification: Salaried component exempted under CGST Section 7(2)(a)',
          '> Execution: Automated bifurcated journal entry with proof citation attached'
        ],
        verdict: 'Corporate liability protected. Dual statutory code verified.'
      }
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#030305] text-[#F4F4F6] font-sans selection:bg-[#6366F1] selection:text-white relative overflow-x-clip">
      
      {/* Dynamic Subsurface Luminescent Plasma Orbs (Liquid Glass Ambiance) */}
      <div 
        className="hero-gradient pointer-events-none" 
        style={{ top: '-180px', left: '15%', opacity: 0.45 }} 
      />
      <div 
        className="hero-gradient pointer-events-none" 
        style={{ top: '35%', right: '-120px', width: '700px', height: '700px', opacity: 0.35, background: 'radial-gradient(circle, rgba(6, 182, 212, 0.15) 0%, rgba(139, 92, 246, 0.1) 40%, transparent 70%)' }} 
      />
      <div 
        className="hero-gradient pointer-events-none" 
        style={{ top: '70%', left: '-150px', width: '650px', height: '650px', opacity: 0.3, background: 'radial-gradient(circle, rgba(99, 102, 241, 0.14) 0%, transparent 70%)' }} 
      />

      {/* 1. Floating Liquid Glass Navigation Bar */}
      <header className="fixed top-5 sm:top-6 inset-x-0 mx-auto max-w-5xl z-50 px-4">
        <nav className="backdrop-blur-2xl bg-black/50 border border-white/10 px-5 sm:px-7 py-3 rounded-full flex items-center justify-between shadow-[0_8px_32px_0_rgba(0,0,0,0.45)] transition-all">
          {/* Left: Monogram Glyph */}
          <div 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="cursor-pointer group flex items-center gap-2.5 select-none"
          >
            <div className="flex items-center justify-center font-mono text-xs font-bold text-cyan-400 tracking-wider">
              <span className="text-indigo-400 group-hover:text-cyan-300 transition-colors">//</span>
            </div>
            <span className="text-xs font-mono font-bold tracking-[0.25em] text-white uppercase group-hover:text-zinc-200 transition-colors">
              PERSONAL CA
            </span>
          </div>

          {/* Center: Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-7">
            <button 
              onClick={() => scrollToSection('thesis')}
              className="text-xs font-mono text-zinc-400 hover:text-white transition-colors duration-200 cursor-pointer"
            >
              Thesis
            </button>
            <button 
              onClick={() => scrollToSection('architecture')}
              className="text-xs font-mono text-zinc-400 hover:text-white transition-colors duration-200 cursor-pointer"
            >
              Architecture
            </button>
            <button 
              onClick={() => scrollToSection('masterplan')}
              className="text-xs font-mono text-zinc-400 hover:text-white transition-colors duration-200 cursor-pointer"
            >
              Master Plan
            </button>
            <button 
              onClick={() => scrollToSection('sandbox')}
              className="text-xs font-mono text-zinc-400 hover:text-white transition-colors duration-200 cursor-pointer"
            >
              Research
            </button>
          </div>

          {/* Right: Status Beacon & Launch CTA */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 pl-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-xs font-mono text-zinc-300">
                v0.1 Sandbox
              </span>
            </div>

            <button
              onClick={onGetStarted}
              className="text-xs px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-all duration-200 font-mono flex items-center gap-1.5 cursor-pointer shadow-[inset_0_0.5px_1px_rgba(255,255,255,0.2)] active:scale-95"
            >
              <span>Launch Prototype</span>
              <ArrowUpRight size={13} className="text-cyan-300" />
            </button>
          </div>
        </nav>
      </header>

      <main className="w-full relative">
        
        {/* 2. The Hero Manifesto: The Sovereign Intelligence North Star */}
        <section className="pt-36 sm:pt-44 md:pt-48 pb-20 sm:pb-28 px-6 max-w-6xl mx-auto relative text-center">
          
          {/* Eyebrow Badge */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8 inline-flex items-center gap-2 px-4 py-1.5 rounded-full backdrop-blur-xl bg-white/[0.04] border border-white/15 shadow-[inset_0_0.5px_1px_rgba(255,255,255,0.3)] text-[11px] font-mono tracking-widest text-zinc-300"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-zinc-200 uppercase font-semibold">FOUNDATIONAL INFRASTRUCTURE // SOVEREIGN DOMAIN R&amp;D</span>
          </motion.div>

          {/* Main Headline (H1) */}
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl lg:text-[76px] font-display font-bold tracking-[-0.03em] leading-[1.08] sm:leading-[1.04] max-w-5xl mx-auto text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-200 to-zinc-500"
          >
            Engineering Sovereign Intelligence for Indian Law and Capital.
          </motion.h1>

          {/* Visionary Subtext */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-lg md:text-xl text-[#8F9098] max-w-3xl mx-auto mt-8 sm:mt-10 font-normal leading-relaxed text-center space-y-4"
          >
            <p>
              Human society runs on legal code and financial contracts. In India, that code is trapped inside decades of disconnected gazettes, ambiguous circulars, and manual friction. Generalist AI cannot solve this—probabilistic language models hallucinate where deterministic accuracy is mandatory.
            </p>
            <p className="text-zinc-300 font-medium">
              We are building a vertical intelligence engine: a sovereign, domain-specialized language model paired with deterministic execution rails to permanently automate financial and compliance friction across the Indian economy.
            </p>
          </motion.div>

          {/* Dual Call-to-Action */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 sm:mt-12 flex flex-wrap items-center justify-center gap-4"
          >
            <button 
              onClick={() => scrollToSection('thesis')}
              className="px-7 py-3.5 rounded-2xl bg-white text-black font-medium hover:bg-zinc-200 transition-all duration-200 shadow-[0_0_40px_rgba(255,255,255,0.2)] flex items-center gap-2 cursor-pointer text-sm font-sans active:scale-98"
            >
              <span>Read the Architectural Thesis</span>
              <span className="font-mono text-xs">↓</span>
            </button>
            <button 
              onClick={onGetStarted}
              className="px-7 py-3.5 rounded-2xl backdrop-blur-xl bg-white/[0.05] border border-white/15 text-white hover:bg-white/[0.1] transition-all duration-200 flex items-center gap-2 cursor-pointer text-sm font-sans shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] active:scale-98"
            >
              <span>Interact with v0.1 Sandbox</span>
              <ArrowUpRight size={15} className="text-cyan-400" />
            </button>
          </motion.div>

          {/* Proof-of-Concept Disclaimer Pill */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-8 flex items-center justify-center gap-2 text-xs font-mono text-zinc-500 max-w-2xl mx-auto px-4"
          >
            <span className="text-emerald-400">●</span>
            <span>Status: Domain data ingestion active · Symbolic math core in benchmark validation · v0.1 sandbox open for testing</span>
          </motion.div>

          {/* 3. Interactive Hero Visual: The "Deterministic Engine" Canvas */}
          <motion.div 
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="mt-16 sm:mt-20 w-full max-w-5xl mx-auto text-left"
          >
            <div className="backdrop-blur-3xl bg-zinc-950/70 border border-white/15 rounded-3xl p-5 sm:p-8 shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.15),0_25px_60px_rgba(0,0,0,0.7)] relative overflow-hidden">
              
              {/* Window Header & Scenario Selector */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="flex gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                  </div>
                  <span className="text-xs font-mono text-zinc-400">
                    BENCHMARK SIMULATOR // PROBABILISTIC VS. DETERMINISTIC
                  </span>
                </div>

                {/* Scenario Tabs */}
                <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white/[0.03] border border-white/10 rounded-xl">
                  {(['87a', '112a', 'gst_rcm'] as const).map((key) => (
                    <button
                      key={key}
                      onClick={() => setActiveScenario(key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                        activeScenario === key
                          ? 'bg-white/15 text-white shadow-sm border border-white/20'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {key === '87a' && '§ 87A Marginal Relief'}
                      {key === '112a' && '§ 112A Grandfathering'}
                      {key === 'gst_rcm' && 'GST Director RCM'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Scenario Title Bar */}
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono border-b border-white/5">
                <div className="text-zinc-300 font-semibold flex items-center gap-2">
                  <Terminal size={14} className="text-cyan-400" />
                  <span>CASE SPEC: {scenarios[activeScenario].title}</span>
                </div>
                <div className="text-zinc-500">
                  STATUTORY REFS: {scenarios[activeScenario].statute}
                </div>
              </div>

              {/* Split-Pane System */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                
                {/* Left Pane: Probabilistic Foundation Model */}
                <div className="rounded-2xl border border-rose-500/30 bg-rose-950/[0.12] p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden shadow-[inset_0_1px_1px_rgba(244,63,94,0.2)]">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-400 bg-rose-500/20 px-2.5 py-1 rounded-md border border-rose-500/30">
                        {scenarios[activeScenario].probabilisticOutput.tag}
                      </span>
                      <span className="text-[10px] font-mono text-rose-300/80">
                        Status: UNRELIABLE
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-black/60 border border-rose-500/20 font-mono text-xs text-rose-200/90 whitespace-pre-wrap leading-relaxed overflow-x-auto custom-scrollbar">
                      {scenarios[activeScenario].probabilisticOutput.code}
                    </div>

                    <div className="text-xs text-zinc-400 leading-relaxed font-sans border-t border-rose-500/20 pt-3">
                      <strong className="text-rose-300 font-medium">Why it fails: </strong>
                      {scenarios[activeScenario].probabilisticOutput.critique}
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-rose-500/20 flex items-center justify-between text-[11px] font-mono text-rose-400/80">
                    <span className="flex items-center gap-1">
                      <AlertTriangle size={13} className="text-rose-400" />
                      Hallucination Risk: Critical
                    </span>
                    <span>Statutory Anchor: Null</span>
                  </div>
                </div>

                {/* Right Pane: Personal CA Sovereign Core */}
                <div className="rounded-2xl border border-cyan-500/30 bg-cyan-950/[0.15] p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden shadow-[inset_0_1px_1px_rgba(6,182,212,0.25)]">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-300 bg-cyan-500/20 px-2.5 py-1 rounded-md border border-cyan-500/30">
                        {scenarios[activeScenario].deterministicOutput.tag}
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 size={12} />
                        VERIFIED RUNTIME
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-black/70 border border-cyan-500/20 font-mono text-xs text-cyan-100/90 space-y-1.5 leading-relaxed overflow-x-auto custom-scrollbar">
                      {scenarios[activeScenario].deterministicOutput.logs.map((log, idx) => (
                        <div key={idx} className={idx >= 4 ? 'text-emerald-300 font-semibold' : 'text-cyan-200/80'}>
                          {log}
                        </div>
                      ))}
                    </div>

                    <div className="text-xs text-zinc-300 leading-relaxed font-sans border-t border-cyan-500/20 pt-3">
                      <strong className="text-cyan-300 font-medium">Deterministic Guarantee: </strong>
                      {scenarios[activeScenario].deterministicOutput.verdict}
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-cyan-500/20 flex items-center justify-between text-[11px] font-mono text-cyan-400/90">
                    <span className="flex items-center gap-1.5 text-emerald-400">
                      <ShieldCheck size={14} />
                      Mathematically Proven
                    </span>
                    <span>Verified Against Gazette Notification</span>
                  </div>
                </div>

              </div>

            </div>
          </motion.div>

        </section>

        {/* 4. The First-Principles Thesis (3 Glassmorphic Monoliths) */}
        <section id="thesis" className="py-24 sm:py-32 px-6 max-w-6xl mx-auto border-t border-white/5 scroll-mt-20">
          
          {/* Section Header */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-3 mb-14"
          >
            <div className="text-xs font-mono uppercase tracking-[0.25em] text-cyan-400">
              01 / PHILOSOPHY
            </div>
            <h2 className="text-3xl sm:text-5xl font-display font-bold text-white tracking-tight">
              The foundational axioms behind our engine.
            </h2>
            <p className="text-[#8F9098] text-base sm:text-lg max-w-2xl">
              Why incremental software wrappers fail, and why solving Indian statutory compliance requires a fresh architectural paradigm.
            </p>
          </motion.div>

          {/* 3-Column Monolith Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Monolith 1 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="p-8 rounded-3xl backdrop-blur-xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition-all duration-300 relative group overflow-hidden shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.1),0_20px_40px_rgba(0,0,0,0.5)] flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="text-[11px] font-mono font-bold tracking-widest text-indigo-400 uppercase">
                  AXIOM_01 // THE LAW IS CODE
                </div>
                <h3 className="text-xl sm:text-2xl font-bold font-display text-white">
                  Natural Language as Compiled Rules
                </h3>
                <p className="text-sm text-[#8F9098] leading-relaxed">
                  Indian taxation and corporate statutes—from the Income Tax Act to GST and MCA regulations—are logical, deterministic systems expressed in human legal prose. Because existing software treats them as manual forms, millions of human hours are lost to mechanical compliance. We treat statutory law as compiled code waiting for an autonomous interpreter.
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between text-xs font-mono text-zinc-500">
                <span>Domain: Income Tax · GST · MCA</span>
                <Code2 size={16} className="text-indigo-400/60" />
              </div>
            </motion.div>

            {/* Monolith 2 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="p-8 rounded-3xl backdrop-blur-xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition-all duration-300 relative group overflow-hidden shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.1),0_20px_40px_rgba(0,0,0,0.5)] flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="text-[11px] font-mono font-bold tracking-widest text-cyan-400 uppercase">
                  AXIOM_02 // THE HALLUCINATION BOUNDARY
                </div>
                <h3 className="text-xl sm:text-2xl font-bold font-display text-white">
                  Why General AI Fails High-Stakes Law
                </h3>
                <p className="text-sm text-[#8F9098] leading-relaxed">
                  Silicon Valley foundation models predict probabilities, not truth. In creative writing, probabilistic variation is a feature; in tax calculation and corporate compliance, a 2% hallucination rate leads directly to scrutiny notices and statutory liability. High-stakes law requires deterministic guarantees.
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between text-xs font-mono text-zinc-500">
                <span>Invariant: Zero-Tolerance Drift</span>
                <Scale size={16} className="text-cyan-400/60" />
              </div>
            </motion.div>

            {/* Monolith 3 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="p-8 rounded-3xl backdrop-blur-xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition-all duration-300 relative group overflow-hidden shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.1),0_20px_40px_rgba(0,0,0,0.5)] flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="text-[11px] font-mono font-bold tracking-widest text-violet-400 uppercase">
                  AXIOM_03 // SYSTEMS OF ACTION
                </div>
                <h3 className="text-xl sm:text-2xl font-bold font-display text-white">
                  Beyond Passive Dashboards
                </h3>
                <p className="text-sm text-[#8F9098] leading-relaxed">
                  Traditional fintech dashboards observe problems; legacy chatbots converse about them. Neither takes action. We are engineering an agentic substrate capable of interpreting raw records, structuring reconciliations, and executing legal workflows with full verifiable provenance.
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between text-xs font-mono text-zinc-500">
                <span>Substrate: Autonomous Synthesis</span>
                <Workflow size={16} className="text-violet-400/60" />
              </div>
            </motion.div>

          </div>

        </section>

        {/* 5. The Deep-Tech Architecture: The 3-Layer System */}
        <section id="architecture" className="py-24 sm:py-32 px-6 max-w-6xl mx-auto border-t border-white/5 scroll-mt-20">
          
          {/* Section Header */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-3 mb-14"
          >
            <div className="text-xs font-mono uppercase tracking-[0.25em] text-cyan-400">
              02 / TECHNICAL ARCHITECTURE
            </div>
            <h2 className="text-3xl sm:text-5xl font-display font-bold text-white tracking-tight">
              A vertically integrated stack for Indian statutory execution.
            </h2>
            <p className="text-[#8F9098] text-base sm:text-lg max-w-3xl">
              Decoupling linguistic comprehension from mathematical and legal determinism.
            </p>
          </motion.div>

          {/* Interactive Stack Visualizer & Panels */}
          <div className="space-y-6">
            
            {/* Layer 03 (Top of Stack) */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              onClick={() => setSelectedLayer(3)}
              className={`p-7 sm:p-10 rounded-3xl backdrop-blur-2xl border transition-all duration-300 relative overflow-hidden cursor-pointer ${
                selectedLayer === 3
                  ? 'bg-white/[0.04] border-violet-500/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_20px_50px_rgba(139,92,246,0.15)]'
                  : 'bg-white/[0.02] border-white/[0.08] hover:border-white/20'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="space-y-3 max-w-xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-[11px] font-mono text-violet-300 font-bold uppercase tracking-wider">
                    <span>LAYER 03: THE ACTION FABRIC</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold font-display text-white">
                    Autonomous Execution &amp; Verification Fabric
                  </h3>
                  <p className="text-sm text-[#8F9098] leading-relaxed">
                    The action synthesis runtime that orchestrates data feeds, reconciles statutory differences, and produces audit-ready legal output.
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono text-zinc-400">
                  <div className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 flex items-center gap-1.5">
                    <Workflow size={14} className="text-violet-400" />
                    <span>Agent Runtime</span>
                  </div>
                </div>
              </div>

              {/* Layer 03 Technical Specs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 pt-6 border-t border-white/5">
                <div className="space-y-1.5 text-xs text-zinc-300">
                  <span className="font-mono text-violet-400 font-semibold uppercase text-[10px] block">Pipeline 01</span>
                  <span>Document parsing engines that ingest multi-page bank feeds, GST returns, and unstructured receipts without context drop.</span>
                </div>
                <div className="space-y-1.5 text-xs text-zinc-300">
                  <span className="font-mono text-violet-400 font-semibold uppercase text-[10px] block">Pipeline 02</span>
                  <span>Agentic runtime that prepares audit-ready workpapers, ledger reconciliations, and legally sound corporate contracts.</span>
                </div>
                <div className="space-y-1.5 text-xs text-zinc-300">
                  <span className="font-mono text-violet-400 font-semibold uppercase text-[10px] block">Pipeline 03</span>
                  <span>Fiduciary integration layer connecting seamlessly with practicing Chartered Accountants rather than bypassing them.</span>
                </div>
              </div>
            </motion.div>

            {/* Glowing Interconnector 1 */}
            <div className="flex items-center justify-center -my-3 relative z-10">
              <div className="px-4 py-1 rounded-full bg-black/80 border border-white/10 text-[10px] font-mono text-zinc-500 backdrop-blur-md flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>Deterministic Proof Validation Channel (Zero Token Drift)</span>
              </div>
            </div>

            {/* Layer 02 (Middle of Stack) */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              onClick={() => setSelectedLayer(2)}
              className={`p-7 sm:p-10 rounded-3xl backdrop-blur-2xl border transition-all duration-300 relative overflow-hidden cursor-pointer ${
                selectedLayer === 2
                  ? 'bg-white/[0.04] border-cyan-500/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_20px_50px_rgba(6,182,212,0.15)]'
                  : 'bg-white/[0.02] border-white/[0.08] hover:border-white/20'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="space-y-3 max-w-xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[11px] font-mono text-cyan-300 font-bold uppercase tracking-wider">
                    <span>LAYER 02: THE LOGIC CORE</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold font-display text-white">
                    Deterministic Verification &amp; Symbolic Math Engine
                  </h3>
                  <p className="text-sm text-[#8F9098] leading-relaxed">
                    A zero-probabilistic arithmetic rule compiler that converts statutory clauses into strict programmatic proofs.
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono text-zinc-400">
                  <div className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 flex items-center gap-1.5">
                    <Binary size={14} className="text-cyan-400" />
                    <span>Symbolic Rule Prover</span>
                  </div>
                </div>
              </div>

              {/* Layer 02 Technical Specs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 pt-6 border-t border-white/5">
                <div className="space-y-1.5 text-xs text-zinc-300">
                  <span className="font-mono text-cyan-400 font-semibold uppercase text-[10px] block">Invariant 01</span>
                  <span>Language models are never permitted to calculate tax math probabilistically. Arithmetic is strictly isolated.</span>
                </div>
                <div className="space-y-1.5 text-xs text-zinc-300">
                  <span className="font-mono text-cyan-400 font-semibold uppercase text-[10px] block">Invariant 02</span>
                  <span>Symbolic rule compiler converts statutory clauses and tax notifications into strict programmatic proofs.</span>
                </div>
                <div className="space-y-1.5 text-xs text-zinc-300">
                  <span className="font-mono text-cyan-400 font-semibold uppercase text-[10px] block">Invariant 03</span>
                  <span>Surcharges, marginal relief, capital gains indexing, and depreciation schedules are executed with zero-hallucination mathematical certainty.</span>
                </div>
              </div>
            </motion.div>

            {/* Glowing Interconnector 2 */}
            <div className="flex items-center justify-center -my-3 relative z-10">
              <div className="px-4 py-1 rounded-full bg-black/80 border border-white/10 text-[10px] font-mono text-zinc-500 backdrop-blur-md flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                <span>Statutory Embeddings &amp; Gazette Verification Bus</span>
              </div>
            </div>

            {/* Layer 01 (Bottom of Stack) */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              onClick={() => setSelectedLayer(1)}
              className={`p-7 sm:p-10 rounded-3xl backdrop-blur-2xl border transition-all duration-300 relative overflow-hidden cursor-pointer ${
                selectedLayer === 1
                  ? 'bg-white/[0.04] border-indigo-500/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_20px_50px_rgba(99,102,241,0.15)]'
                  : 'bg-white/[0.02] border-white/[0.08] hover:border-white/20'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="space-y-3 max-w-xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[11px] font-mono text-indigo-300 font-bold uppercase tracking-wider">
                    <span>LAYER 01: THE FOUNDATION</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold font-display text-white">
                    Sovereign Domain Small Language Model (SLM)
                  </h3>
                  <p className="text-sm text-[#8F9098] leading-relaxed">
                    Trained natively on 75+ years of Indian jurisprudence, eliminating foreign model bias and token wastage.
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono text-zinc-400">
                  <div className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 flex items-center gap-1.5">
                    <Cpu size={14} className="text-indigo-400" />
                    <span>Domain SLM</span>
                  </div>
                </div>
              </div>

              {/* Layer 01 Technical Specs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 pt-6 border-t border-white/5">
                <div className="space-y-1.5 text-xs text-zinc-300">
                  <span className="font-mono text-indigo-400 font-semibold uppercase text-[10px] block">Dataset Corpus</span>
                  <span>Trained natively on 75+ years of Indian jurisprudence: Supreme Court tax rulings, ITAT orders, High Court verdicts, MCA notifications, and ICAI accounting frameworks.</span>
                </div>
                <div className="space-y-1.5 text-xs text-zinc-300">
                  <span className="font-mono text-indigo-400 font-semibold uppercase text-[10px] block">Architecture</span>
                  <span>Eliminates foreign statutory bias and token wastage inherent in generic Silicon Valley base models.</span>
                </div>
                <div className="space-y-1.5 text-xs text-zinc-300">
                  <span className="font-mono text-indigo-400 font-semibold uppercase text-[10px] block">Semantic Specialization</span>
                  <span>Focuses purely on legal comprehension, context parsing, and clause-level grounding without generic creative drift.</span>
                </div>
              </div>
            </motion.div>

          </div>

        </section>

        {/* 6. The Master Plan (Phased Roadmap) */}
        <section id="masterplan" className="py-24 sm:py-32 px-6 max-w-6xl mx-auto border-t border-white/5 scroll-mt-20">
          
          {/* Section Header */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-3 mb-16 text-center max-w-3xl mx-auto"
          >
            <div className="text-xs font-mono uppercase tracking-[0.25em] text-cyan-400">
              03 / MASTER PLAN
            </div>
            <h2 className="text-3xl sm:text-5xl font-display font-bold text-white tracking-tight">
              The Multi-Year Execution Sequence.
            </h2>
            <p className="text-[#8F9098] text-base sm:text-lg">
              A compounding engineering trajectory moving from public cognitive sandbox to sovereign national infrastructure.
            </p>
          </motion.div>

          {/* 4-Phase Sequential Pipeline */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            
            {/* Phase 1 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="p-7 rounded-3xl backdrop-blur-2xl bg-white/[0.03] border border-cyan-500/30 shadow-[inset_0_1px_1px_rgba(6,182,212,0.2),0_15px_35px_rgba(0,0,0,0.5)] flex flex-col justify-between relative group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-mono font-bold text-cyan-400">01</span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    CURRENT // 2026
                  </span>
                </div>
                <h3 className="text-lg font-bold font-display text-white">
                  Proof of Concept &amp; Cognitive Sandbox
                </h3>
                <ul className="space-y-2.5 text-xs text-zinc-300 font-sans">
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400 font-mono mt-0.5">·</span>
                    <span>Launch experimental v0.1 public prototype with interactive legal and tax reasoning tools.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400 font-mono mt-0.5">·</span>
                    <span>Stress-test conversational edge cases across taxpayers, SMEs, and professionals.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400 font-mono mt-0.5">·</span>
                    <span>Curate benchmark evaluation datasets for Indian statutory reasoning.</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-4 border-t border-white/10 text-[10px] font-mono text-zinc-500">
                Stage: Public Interface Active
              </div>
            </motion.div>

            {/* Phase 2 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="p-7 rounded-3xl backdrop-blur-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition-all duration-300 flex flex-col justify-between relative group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-mono font-bold text-zinc-500 group-hover:text-zinc-300 transition-colors">02</span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    IN R&amp;D
                  </span>
                </div>
                <h3 className="text-lg font-bold font-display text-white">
                  The Sovereign Domain Model
                </h3>
                <ul className="space-y-2.5 text-xs text-zinc-300 font-sans">
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-400 font-mono mt-0.5">·</span>
                    <span>Train our proprietary Indian Finance &amp; Legal SLM on curated institutional legal corpora.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-400 font-mono mt-0.5">·</span>
                    <span>Implement real-time gazette ingestion indexing CBDT, RBI, GSTN, and MCA updates.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-400 font-mono mt-0.5">·</span>
                    <span>Deploy verified symbolic math layer to guarantee zero mathematical errors.</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-4 border-t border-white/5 text-[10px] font-mono text-zinc-500">
                Stage: Training Pipeline Engineering
              </div>
            </motion.div>

            {/* Phase 3 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="p-7 rounded-3xl backdrop-blur-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition-all duration-300 flex flex-col justify-between relative group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-mono font-bold text-zinc-500 group-hover:text-zinc-300 transition-colors">03</span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white/10 text-zinc-300 border border-white/15">
                    PLANNED
                  </span>
                </div>
                <h3 className="text-lg font-bold font-display text-white">
                  The Practice Leverage OS
                </h3>
                <ul className="space-y-2.5 text-xs text-zinc-300 font-sans">
                  <li className="flex items-start gap-2">
                    <span className="text-violet-400 font-mono mt-0.5">·</span>
                    <span>Launch automated pre-audit working paper generation for Chartered Accountants and legal advocates.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-violet-400 font-mono mt-0.5">·</span>
                    <span>Connect verified taxpayers to licensed professionals for formal statutory certifications.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-violet-400 font-mono mt-0.5">·</span>
                    <span>Complete integration with RBI Account Aggregator framework and digital tax infrastructure.</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-4 border-t border-white/5 text-[10px] font-mono text-zinc-500">
                Stage: Fiduciary Integration
              </div>
            </motion.div>

            {/* Phase 4 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="p-7 rounded-3xl backdrop-blur-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition-all duration-300 flex flex-col justify-between relative group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-mono font-bold text-zinc-500 group-hover:text-zinc-300 transition-colors">04</span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white/10 text-zinc-300 border border-white/15">
                    THE HORIZON
                  </span>
                </div>
                <h3 className="text-lg font-bold font-display text-white">
                  Sovereign Compliance Infrastructure
                </h3>
                <ul className="space-y-2.5 text-xs text-zinc-300 font-sans">
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400 font-mono mt-0.5">·</span>
                    <span>Autonomous compliance substrate running quietly in the background of Indian commerce.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400 font-mono mt-0.5">·</span>
                    <span>Transforming complex statutory overhead into zero-friction, deterministic computation.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400 font-mono mt-0.5">·</span>
                    <span>Full national sovereignty over financial intelligence and corporate data.</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-4 border-t border-white/5 text-[10px] font-mono text-zinc-500">
                Stage: Ambient Automation
              </div>
            </motion.div>

          </div>

        </section>

        {/* 7. Transparent Disclaimer & Framing: The v0.1 Sandbox */}
        <section id="sandbox" className="py-20 px-6 max-w-4xl mx-auto scroll-mt-20">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="backdrop-blur-2xl bg-zinc-950/80 border border-white/15 p-7 sm:p-10 rounded-3xl relative overflow-hidden shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_20px_50px_rgba(0,0,0,0.6)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-6 border-b border-white/10">
              <span className="text-xs font-mono font-bold text-cyan-400 tracking-wider">
                // ABOUT THE V0.1 RESEARCH PREVIEW
              </span>
              <span className="text-[11px] font-mono text-zinc-500">
                RELEASE: SANDBOX-PUBLIC
              </span>
            </div>

            {/* Body Text */}
            <div className="mt-6 space-y-4 text-sm sm:text-base text-[#8F9098] leading-relaxed">
              <p>
                The prototype hosted on this domain today is not the final platform. It is an experimental v0.1 sandbox—a conversational wrapper paired with prototype calculators to test workflows and gather qualitative feedback directly in public.
              </p>
              <p>
                We do not sell pre-mature promises. We do not claim certified SEBI advisory or autonomous government filing today. We are building foundational technology for the long term. If you test our sandbox today, you are helping build the feedback loops that train India&apos;s sovereign financial intelligence.
              </p>
            </div>

            {/* Interactive CTA */}
            <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="text-xs font-mono text-zinc-400">
                Live sandbox includes real statutory tools &amp; document drafts.
              </div>

              <button
                onClick={onGetStarted}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 hover:from-cyan-500/30 hover:to-indigo-500/30 border border-cyan-400/40 text-cyan-200 font-mono text-xs font-bold tracking-wider uppercase transition-all duration-200 flex items-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(6,182,212,0.2)] active:scale-95"
              >
                <span>Launch Sandbox Mode (v0.1)</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </motion.div>
        </section>

        {/* 8. Collaborative Channels & Institutional Footer */}
        <footer className="pt-24 pb-16 px-6 max-w-6xl mx-auto border-t border-white/10 text-center">
          
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-4 mb-16"
          >
            <h3 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Build the future of Indian capital infrastructure.
            </h3>
            <p className="text-[#8F9098] text-sm max-w-xl mx-auto">
              We collaborate with leading ML researchers, tax authorities, and forward-thinking chartered accountancy firms across India.
            </p>
          </motion.div>

          {/* Direct Access Links (Minimalist Monospace Grid) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono text-zinc-400 mb-16">
            <a 
              href="mailto:research@personalca.in"
              className="p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.04] hover:border-white/15 transition-all text-left flex items-center justify-between group"
            >
              <span>[ Research Partnerships &amp; ML ]</span>
              <span className="text-cyan-400 group-hover:text-cyan-300">research@personalca.in</span>
            </a>

            <a 
              href="mailto:partners@personalca.in"
              className="p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.04] hover:border-white/15 transition-all text-left flex items-center justify-between group"
            >
              <span>[ Design Partner Program ]</span>
              <span className="text-indigo-400 group-hover:text-indigo-300">partners@personalca.in</span>
            </a>

            <div className="p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.04] hover:border-white/15 transition-all text-left flex items-center justify-between group">
              <span>[ Research Notes ]</span>
              <span className="text-violet-400 group-hover:text-violet-300">X · LinkedIn · Substack</span>
            </div>
          </div>

          {/* Institutional Disclaimer */}
          <div className="max-w-3xl mx-auto mb-12 p-4 rounded-xl bg-black/40 border border-white/5 text-[11px] text-zinc-500 leading-relaxed font-sans text-center">
            Personal CA is an AI research initiative and productivity software in active MVP testing. It does not provide registered legal advice or SEBI-certified investment advisory. Statutory filings require verification by qualified Chartered Accountants and advocates.
          </div>

          {/* Bottom Row */}
          <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-zinc-500">
            <div>
              © 2026 Personal CA. All rights reserved.
            </div>
            <div className="flex items-center gap-2 text-zinc-400">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              <span>Engineered for Indian Jurisprudence.</span>
            </div>
          </div>

        </footer>

      </main>

    </div>
  );
};
