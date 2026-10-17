import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BrainCircuit, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles, 
  Zap, 
  Terminal, 
  Layers, 
  Scale, 
  FileCheck, 
  Activity,
  ArrowRight,
  Database,
  Lock,
  Cpu
} from 'lucide-react';

import { AppleSpotlightCard, APPLE_SPRING } from '../ui/apple-motion';

export const HeroExecutionGraphic: React.FC<{ onExplore?: () => void }> = ({ onExplore }) => {
  const [activePipeline, setActivePipeline] = useState<'reconciliation' | 'statute' | 'legal'>('reconciliation');
  const [activeNode, setActiveNode] = useState<string>('symbolic');

  const pipelineModes = {
    reconciliation: {
      title: "AIS / TIS Capital Gains Reconciliation",
      input: "SFT-006 Bank Feed + Broker Ledger (₹42,000 Discrepancy)",
      core: "Symbolic Matcher vs CBDT Master Circular 2026/04",
      output: "Zero-Variance Rectification Draft Generated",
      accuracy: "100% Deterministic",
      citation: "ITAT Special Bench · Para 14(b)",
      statusColor: "#8B5CF6",
      statuteBadge: "Sec 87A & 112A Rule-Checked"
    },
    statute: {
      title: "Real-Time Gazette Ingestion & Advisory",
      input: "Live MCA / RBI Master Direction API Stream",
      core: "Neural Vector Retrieval over 30yr Case Archive",
      output: "Instant Assessee Impact & Exemption Calculation",
      accuracy: "Zero Hallucination",
      citation: "Gazette Notification G.S.R. 112(E)",
      statusColor: "#06B6D4",
      statuteBadge: "RBI / Banking Regulation Act"
    },
    legal: {
      title: "Autonomous Statutory Contract Drafting",
      input: "Commercial Lease & Licence Mandate Clauses",
      core: "Indian Contract Act 1872 Clause Synthesizer",
      output: "Court-Tested Stamp-Duty Compliant Agreement",
      accuracy: "Liability-Grade",
      citation: "Arbitration Act 1996 · Cl. 21",
      statusColor: "#10B981",
      statuteBadge: "Transfer of Property Act 1882"
    }
  };

  const currentMode = pipelineModes[activePipeline];

  return (
    <AppleSpotlightCard
      maxTilt={2.2}
      spotlightColor="rgba(99, 102, 241, 0.14)"
      className="w-full rounded-[1.5rem] border border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-white/[0.03] backdrop-blur-[28px] p-4 sm:p-6 shadow-xl dark:shadow-[0_25px_70px_rgba(0,0,0,0.7)] relative overflow-hidden text-left"
    >
      {/* Top Ambient Glow */}
      <div 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 blur-[80px] opacity-20 dark:opacity-30 pointer-events-none transition-all duration-700"
        style={{ background: currentMode.statusColor }}
      />

      {/* Interactive Mode Switcher Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-5 mb-5 border-b border-slate-200 dark:border-white/10 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#6366F1] animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.8)]" />
          <span className="text-[0.65rem] font-mono uppercase tracking-[0.2em] text-slate-900 dark:text-white font-bold">
            Interactive Architecture
          </span>
          <span className="text-[0.65rem] font-mono text-slate-500 dark:text-zinc-500 uppercase tracking-widest hidden md:inline">
            // Deterministic Logic Flow
          </span>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-full bg-slate-100/90 dark:bg-black/60 border border-slate-200/80 dark:border-white/10 backdrop-blur-xl">
          {(['reconciliation', 'statute', 'legal'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setActivePipeline(mode)}
              className={`relative px-3.5 py-1.5 rounded-full text-[0.7rem] font-mono font-medium transition-colors cursor-pointer z-10 ${
                activePipeline === mode
                  ? 'text-white'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {activePipeline === mode && (
                <motion.div
                  layoutId="hero-pipeline-active-pill"
                  transition={APPLE_SPRING.snappy}
                  className="absolute inset-0 rounded-full bg-[#6366F1] shadow-[0_0_16px_rgba(99,102,241,0.5)] -z-10"
                />
              )}
              {mode === 'reconciliation' && 'Tax Mismatch'}
              {mode === 'statute' && 'Gazette Radar'}
              {mode === 'legal' && 'Legal Drafter'}
            </button>
          ))}
        </div>
      </div>

      {/* Primary SVG Animated Architecture Graphic */}
      <div className="relative w-full h-[320px] sm:h-[380px] bg-black/50 rounded-xl border border-white/5 overflow-hidden flex items-center justify-center">
        {/* Animated Background Grid & Flowing Matrix */}
        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
          <defs>
            <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255, 255, 255, 0.04)" strokeWidth="1" />
            </pattern>
            
            <linearGradient id="stream-left-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.9" />
            </linearGradient>

            <linearGradient id="stream-right-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.8" />
            </linearGradient>

            <radialGradient id="core-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.5" />
              <stop offset="60%" stopColor="#6366F1" stopOpacity="0.15" />
              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </radialGradient>

            <filter id="glow-filter" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Background Grid */}
          <rect width="100%" height="100%" fill="url(#grid-pattern)" />

          {/* Left Ingest SVG Conduits */}
          <g>
            {/* Stream 1 */}
            <path
              d="M 60 90 C 220 90, 320 180, 470 190"
              fill="none"
              stroke="url(#stream-left-grad)"
              strokeWidth="2"
              strokeDasharray="6 6"
              className="opacity-70"
            />
            {/* Stream 2 */}
            <path
              d="M 60 190 C 220 190, 340 190, 470 190"
              fill="none"
              stroke="#8B5CF6"
              strokeWidth="2.5"
              filter="url(#glow-filter)"
              className="opacity-80"
            />
            {/* Stream 3 */}
            <path
              d="M 60 290 C 220 290, 320 200, 470 190"
              fill="none"
              stroke="url(#stream-left-grad)"
              strokeWidth="2"
              strokeDasharray="6 6"
              className="opacity-70"
            />
          </g>

          {/* Right Deterministic Execution SVG Conduits */}
          <g>
            {/* Exit Stream 1 */}
            <path
              d="M 530 190 C 680 190, 780 90, 940 90"
              fill="none"
              stroke="url(#stream-right-grad)"
              strokeWidth="2"
              strokeDasharray="6 6"
              className="opacity-70"
            />
            {/* Exit Stream 2 */}
            <path
              d="M 530 190 C 660 190, 780 190, 940 190"
              fill="none"
              stroke="#10B981"
              strokeWidth="2.5"
              filter="url(#glow-filter)"
              className="opacity-80"
            />
            {/* Exit Stream 3 */}
            <path
              d="M 530 190 C 680 190, 780 290, 940 290"
              fill="none"
              stroke="url(#stream-right-grad)"
              strokeWidth="2"
              strokeDasharray="6 6"
              className="opacity-70"
            />
          </g>

          {/* Central Radial Core Halo */}
          <circle cx="500" cy="190" r="140" fill="url(#core-glow)" />

          {/* Central Concentric Orbital Rings */}
          <circle 
            cx="500" 
            cy="190" 
            r="80" 
            fill="none" 
            stroke="rgba(139, 92, 246, 0.4)" 
            strokeWidth="1.5"
            strokeDasharray="8 8"
          />
          <circle 
            cx="500" 
            cy="190" 
            r="55" 
            fill="none" 
            stroke="rgba(99, 102, 241, 0.6)" 
            strokeWidth="1.5"
          />
        </svg>

        {/* Animated Rotating Rings using Motion */}
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="absolute w-44 h-44 rounded-full border border-dashed border-violet-500/30 pointer-events-none"
        />
        <motion.div 
          animate={{ rotate: -360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute w-32 h-32 rounded-full border border-violet-400/40 pointer-events-none"
        />

        {/* Left Side: Dynamic Source Conduits (HTML overlays aligned to SVG paths) */}
        <div className="absolute left-4 sm:left-6 flex flex-col justify-between h-[250px] z-10">
          {/* Node 1: Bank Statements */}
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#11121d]/90 border border-white/10 backdrop-blur-md shadow-lg max-w-[200px] hover:border-violet-500/40 transition-all">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
              <Database size={16} />
            </div>
            <div>
              <span className="text-[9px] font-mono text-zinc-400 block uppercase">Ingest Stream A</span>
              <p className="text-[11px] font-bold text-white leading-tight truncate">Bank &amp; 26AS JSON</p>
            </div>
          </div>

          {/* Node 2: Live Government Portals */}
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#11121d]/90 border border-violet-500/40 backdrop-blur-md shadow-lg max-w-[200px] ring-1 ring-violet-500/20">
            <div className="w-8 h-8 rounded-lg bg-violet-500/20 border border-violet-500/40 flex items-center justify-center text-violet-300 shrink-0">
              <Zap size={16} className="animate-pulse" />
            </div>
            <div>
              <span className="text-[9px] font-mono text-violet-300 block uppercase">Primary Feed</span>
              <p className="text-[11px] font-bold text-white leading-tight truncate">CBDT / GSTN Gazettes</p>
            </div>
          </div>

          {/* Node 3: Legal Contracts */}
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#11121d]/90 border border-white/10 backdrop-blur-md shadow-lg max-w-[200px] hover:border-violet-500/40 transition-all">
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
              <Layers size={16} />
            </div>
            <div>
              <span className="text-[9px] font-mono text-zinc-400 block uppercase">Ingest Stream C</span>
              <p className="text-[11px] font-bold text-white leading-tight truncate">Commercial Invoices</p>
            </div>
          </div>
        </div>

        {/* Center: The Personal CA Autonomous Domain Core */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center p-4">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-violet-600/30 via-indigo-950 to-black border-2 border-violet-400/60 shadow-[0_0_40px_rgba(139,92,246,0.6)] flex flex-col items-center justify-center relative cursor-pointer group"
          >
            {/* Glowing Ashoka Chakra Geometric Accent */}
            <div className="absolute inset-0 flex items-center justify-center opacity-30 group-hover:opacity-60 transition-opacity pointer-events-none">
              <BrainCircuit size={48} className="text-violet-300" />
            </div>
            
            <Cpu size={28} className="text-white relative z-10" />
            <span className="text-[10px] font-mono font-black text-white mt-1 uppercase tracking-widest relative z-10">
              SLM CORE
            </span>
            <span className="text-[8px] font-mono text-emerald-400 relative z-10 bg-emerald-500/20 px-1.5 py-0.2 rounded-full border border-emerald-500/30 mt-0.5">
              ACTIVE
            </span>
          </motion.div>

          {/* Central Active Pill */}
          <div className="mt-3 px-3 py-1 rounded-full bg-black/80 border border-violet-500/30 text-[10px] font-mono text-violet-300 backdrop-blur-md shadow-md flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-ping" />
            <span>{currentMode.statuteBadge}</span>
          </div>
        </div>

        {/* Right Side: Deterministic Execution Conduits */}
        <div className="absolute right-4 sm:right-6 flex flex-col justify-between h-[250px] z-10">
          {/* Node 1: Zero Hallucination Draft */}
          <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#11121d]/90 border border-emerald-500/30 backdrop-blur-md shadow-lg max-w-[210px]">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
              <CheckCircle2 size={16} />
            </div>
            <div className="text-right">
              <span className="text-[9px] font-mono text-emerald-400 block uppercase">Deterministic Output</span>
              <p className="text-[11px] font-bold text-white leading-tight truncate">AIS Reconciled (₹0 Var)</p>
            </div>
          </div>

          {/* Node 2: Court-Tested Documents */}
          <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#11121d]/90 border border-white/10 backdrop-blur-md shadow-lg max-w-[210px] hover:border-emerald-500/40 transition-all">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-400 shrink-0">
              <FileCheck size={16} />
            </div>
            <div className="text-right">
              <span className="text-[9px] font-mono text-zinc-400 block uppercase">Execution Stream B</span>
              <p className="text-[11px] font-bold text-white leading-tight truncate">Binding Indian Contract</p>
            </div>
          </div>

          {/* Node 3: Statutory Defense Brief */}
          <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#11121d]/90 border border-white/10 backdrop-blur-md shadow-lg max-w-[210px] hover:border-emerald-500/40 transition-all">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
              <Scale size={16} />
            </div>
            <div className="text-right">
              <span className="text-[9px] font-mono text-zinc-400 block uppercase">Execution Stream C</span>
              <p className="text-[11px] font-bold text-white leading-tight truncate">ITAT Precedent Response</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Live Execution HUD Feed with Apple Spring Transitions */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activePipeline}
          initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -6, filter: 'blur(4px)' }}
          transition={APPLE_SPRING.snappy}
          className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          {/* Metric 1 */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/5 flex items-center justify-between hover:border-violet-500/30 transition-colors">
            <div>
              <span className="text-[10px] font-mono text-slate-500 dark:text-zinc-500 uppercase block">Active Ingestion Context</span>
              <p className="text-xs font-semibold text-slate-800 dark:text-zinc-200 mt-0.5 truncate">{currentMode.input}</p>
            </div>
          </div>

          {/* Metric 2 */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/5 flex items-center justify-between hover:border-emerald-500/30 transition-colors">
            <div>
              <span className="text-[10px] font-mono text-violet-600 dark:text-violet-400 uppercase block">Verification Prover</span>
              <p className="text-xs font-semibold text-slate-800 dark:text-zinc-200 mt-0.5 truncate">{currentMode.core}</p>
            </div>
            <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 shrink-0">
              {currentMode.accuracy}
            </span>
          </div>

          {/* Metric 3 */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/5 flex items-center justify-between hover:border-violet-500/30 transition-colors">
            <div>
              <span className="text-[10px] font-mono text-slate-500 dark:text-zinc-500 uppercase block">Statutory Citation Anchor</span>
              <p className="text-xs font-semibold text-violet-700 dark:text-violet-300 mt-0.5 truncate">{currentMode.citation}</p>
            </div>
            <ShieldCheck size={16} className="text-violet-600 dark:text-violet-400 shrink-0" />
          </div>
        </motion.div>
      </AnimatePresence>
    </AppleSpotlightCard>
  );
};
