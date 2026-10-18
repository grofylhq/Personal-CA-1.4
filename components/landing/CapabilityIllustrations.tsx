import React from 'react';
import { motion } from 'motion/react';

// 1. Live Regulatory Radar Sweep Animation
export const RadarSweepSVG: React.FC = () => {
  return (
    <div className="w-full h-44 rounded-xl bg-slate-950 dark:bg-black/60 border border-slate-200 dark:border-white/5 relative overflow-hidden flex items-center justify-center">
      <svg className="w-full h-full" viewBox="0 0 320 170" fill="none">
        <defs>
          <radialGradient id="radar-glow" cx="160" cy="85" r="80">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.2" />
            <stop offset="80%" stopColor="#6366F1" stopOpacity="0.05" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient background glow */}
        <circle cx="160" cy="85" r="75" fill="url(#radar-glow)" />

        {/* Concentric Radar Rings */}
        <circle cx="160" cy="85" r="70" stroke="rgba(139, 92, 246, 0.2)" strokeWidth="1" />
        <circle cx="160" cy="85" r="50" stroke="rgba(139, 92, 246, 0.3)" strokeWidth="1" strokeDasharray="4 4" />
        <circle cx="160" cy="85" r="30" stroke="rgba(139, 92, 246, 0.4)" strokeWidth="1" />
        <circle cx="160" cy="85" r="10" stroke="#8B5CF6" strokeWidth="1.5" />

        {/* Crosshair Axis Lines */}
        <line x1="85" y1="85" x2="235" y2="85" stroke="rgba(139, 92, 246, 0.25)" strokeWidth="1" />
        <line x1="160" y1="10" x2="160" y2="160" stroke="rgba(139, 92, 246, 0.25)" strokeWidth="1" />

        {/* Diagonal ticks */}
        <line x1="105" y1="30" x2="215" y2="140" stroke="rgba(255, 255, 255, 0.06)" strokeWidth="0.8" />
        <line x1="105" y1="140" x2="215" y2="30" stroke="rgba(255, 255, 255, 0.06)" strokeWidth="0.8" />

        {/* Institutional Blips with pulsing rings */}
        {/* Blip 1: CBDT */}
        <g>
          <motion.circle 
            cx="130" 
            cy="55" 
            r="8" 
            stroke="#8B5CF6" 
            strokeWidth="1"
            initial={{ scale: 0.5, opacity: 0.2 }}
            animate={{ scale: [0.8, 1.8, 0.8], opacity: [0.3, 0.9, 0.3] }}
            transition={{ duration: 2.5, repeat: Infinity, delay: 0.2 }}
          />
          <circle cx="130" cy="55" r="3.5" fill="#8B5CF6" />
          <text x="130" y="44" fill="#C4B5FD" fontSize="7.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">CBDT</text>
        </g>

        {/* Blip 2: RBI */}
        <g>
          <motion.circle 
            cx="200" 
            cy="65" 
            r="8" 
            stroke="#06B6D4" 
            strokeWidth="1"
            initial={{ scale: 0.5, opacity: 0.2 }}
            animate={{ scale: [0.8, 1.8, 0.8], opacity: [0.3, 0.9, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, delay: 0.8 }}
          />
          <circle cx="200" cy="65" r="3.5" fill="#06B6D4" />
          <text x="200" y="54" fill="#67E8F9" fontSize="7.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">RBI</text>
        </g>

        {/* Blip 3: MCA */}
        <g>
          <motion.circle 
            cx="175" 
            cy="125" 
            r="8" 
            stroke="#10B981" 
            strokeWidth="1"
            initial={{ scale: 0.5, opacity: 0.2 }}
            animate={{ scale: [0.8, 1.8, 0.8], opacity: [0.3, 0.9, 0.3] }}
            transition={{ duration: 2.2, repeat: Infinity, delay: 1.2 }}
          />
          <circle cx="175" cy="125" r="3.5" fill="#10B981" />
          <text x="175" y="140" fill="#6EE7B7" fontSize="7.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">MCA</text>
        </g>
      </svg>

      {/* Rotating Radar Beam using motion */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
          className="w-[140px] h-[140px] rounded-full flex items-center justify-center"
        >
          <div 
            className="w-full h-full rounded-full"
            style={{
              background: 'conic-gradient(from 0deg at 50% 50%, rgba(139, 92, 246, 0.4) 0deg, transparent 60deg, transparent 360deg)'
            }}
          />
        </motion.div>
      </div>

      <div className="absolute bottom-2 left-3 text-[9px] font-mono text-zinc-500">
        GAZETTE STREAM // 360° STATUTORY SWEEP
      </div>
    </div>
  );
};

// 2. Financial Vitality Heartbeat & Gauge SVG
export const VitalityGaugeSVG: React.FC = () => {
  return (
    <div className="w-full h-44 rounded-xl bg-slate-950 dark:bg-black/60 border border-slate-200 dark:border-white/5 relative overflow-hidden flex items-center justify-center">
      <svg className="w-full h-full" viewBox="0 0 320 170" fill="none">
        <defs>
          <linearGradient id="vitality-gauge-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="60%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>

        {/* Gauge Arc Track */}
        <path
          d="M 60 135 A 85 85 0 1 1 260 135"
          fill="none"
          stroke="rgba(255, 255, 255, 0.08)"
          strokeWidth="10"
          strokeLinecap="round"
        />

        {/* Active Progress Gauge Arc (Score 78) */}
        <path
          d="M 60 135 A 85 85 0 1 1 235 75"
          fill="none"
          stroke="url(#vitality-gauge-grad)"
          strokeWidth="10"
          strokeLinecap="round"
        />

        {/* Dynamic Financial Heartbeat Waveform (ECG path) */}
        <path
          d="M 85 110 L 115 110 L 125 95 L 135 125 L 145 75 L 155 130 L 165 105 L 175 110 L 235 110"
          fill="none"
          stroke="#10B981"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="opacity-90"
        />

        {/* Score Centerpiece */}
        <text x="160" y="65" fill="white" fontSize="28" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">78</text>
        <text x="160" y="80" fill="#71717A" fontSize="9" textAnchor="middle" fontFamily="monospace">INDEX / 100</text>
        
        {/* Metric markers */}
        <text x="60" y="152" fill="#71717A" fontSize="8" fontFamily="monospace">0</text>
        <text x="160" y="152" fill="#34D399" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">LIQUIDITY RESILIENT</text>
        <text x="260" y="152" fill="#71717A" fontSize="8" textAnchor="end" fontFamily="monospace">100</text>
      </svg>
    </div>
  );
};

// 3. Symbolic Math Prover SVG Illustration
export const SymbolicMathProverSVG: React.FC = () => {
  return (
    <div className="w-full h-44 rounded-xl bg-slate-950 dark:bg-black/60 border border-slate-200 dark:border-white/5 relative overflow-hidden flex items-center justify-center p-2">
      <svg className="w-full h-full" viewBox="0 0 320 160" fill="none">
        {/* Left: Probabilistic Neural Cloud */}
        <rect x="25" y="45" width="70" height="70" rx="8" fill="#0a0a0a" stroke="#8B5CF6" strokeWidth="1.5" />
        <text x="60" y="70" fill="#C4B5FD" fontSize="8" textAnchor="middle" fontFamily="monospace" fontWeight="bold">LLM TOKENS</text>
        <text x="60" y="85" fill="#71717A" fontSize="7.5" textAnchor="middle" fontFamily="monospace">≈ Probable ₹</text>
        <circle cx="60" cy="100" r="3" fill="#8B5CF6" />

        {/* Arrow to Gate */}
        <path d="M 95 80 L 130 80" stroke="#8B5CF6" strokeWidth="2" strokeDasharray="3 3" />

        {/* Center: Symbolic Prover Gate (Audit Shield shape) */}
        <path
          d="M 160 40 L 195 55 L 195 95 C 195 115 160 125 160 125 C 160 125 125 115 125 95 L 125 55 Z"
          fill="#141414"
          stroke="#6366F1"
          strokeWidth="2"
        />
        <text x="160" y="75" fill="white" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">∑</text>
        <text x="160" y="90" fill="#A5B4FC" fontSize="7" textAnchor="middle" fontFamily="monospace" fontWeight="bold">RULE PROVER</text>
        <text x="160" y="102" fill="#34D399" fontSize="6.5" textAnchor="middle" fontFamily="monospace">CBDT VERIFIED</text>

        {/* Arrow to Deterministic Output */}
        <path d="M 195 80 L 230 80" stroke="#10B981" strokeWidth="2" />

        {/* Right: Deterministic Exact Integer */}
        <rect x="230" y="45" width="70" height="70" rx="8" fill="#0a0a0a" stroke="#10B981" strokeWidth="1.5" />
        <text x="265" y="70" fill="#6EE7B7" fontSize="8" textAnchor="middle" fontFamily="monospace" fontWeight="bold">EXACT FIGURE</text>
        <text x="265" y="86" fill="white" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">₹1,44,000</text>
        <text x="265" y="100" fill="#A7F3D0" fontSize="7" textAnchor="middle" fontFamily="monospace">0% ERROR</text>

        <text x="160" y="148" fill="#71717A" fontSize="8.5" textAnchor="middle" fontFamily="monospace">
          PROBABILISTIC INPUT ➔ DETERMINISTIC PROVER ➔ AUDIT READY
        </text>
      </svg>
    </div>
  );
};

// 4. Document Seal & Statutory Drafter SVG
export const DocumentShieldSVG: React.FC = () => {
  return (
    <div className="w-full h-44 rounded-xl bg-slate-950 dark:bg-black/60 border border-slate-200 dark:border-white/5 relative overflow-hidden flex items-center justify-center p-2">
      <svg className="w-full h-full" viewBox="0 0 320 160" fill="none">
        {/* Document Parchment Sheet */}
        <rect x="75" y="20" width="170" height="120" rx="6" fill="#0a0a0a" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
        
        {/* Document Header lines */}
        <rect x="95" y="32" width="130" height="6" rx="2" fill="#262626" />
        <rect x="95" y="44" width="90" height="4" rx="1.5" fill="#141414" />
        <rect x="95" y="54" width="130" height="3" rx="1" fill="#141414" />
        <rect x="95" y="62" width="120" height="3" rx="1" fill="#141414" />
        <rect x="95" y="70" width="100" height="3" rx="1" fill="#141414" />

        {/* Laser Scan Line moving across document */}
        <motion.line 
          x1="75" 
          y1="50" 
          x2="245" 
          y2="50" 
          stroke="#8B5CF6" 
          strokeWidth="1.5"
          initial={{ y1: 30, y2: 30 }}
          animate={{ y1: [30, 110, 30], y2: [30, 110, 30] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Statutory Official Seal Badge */}
        <g transform="translate(180, 80)">
          <circle cx="25" cy="25" r="22" fill="#141414" stroke="#10B981" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="25" cy="25" r="18" fill="none" stroke="#34D399" strokeWidth="1" />
          <text x="25" y="24" fill="white" fontSize="6.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">INDIAN LAW</text>
          <text x="25" y="32" fill="#6EE7B7" fontSize="5.5" textAnchor="middle" fontFamily="monospace">VALIDATED</text>
        </g>

        {/* Clause verified pill */}
        <rect x="95" y="86" width="75" height="16" rx="3" fill="#141414" stroke="#6366F1" strokeWidth="0.8" />
        <text x="132" y="97" fill="#C7D2FE" fontSize="6.5" textAnchor="middle" fontFamily="monospace" fontWeight="bold">
          SEC 10(13A) VERIFIED
        </text>

        <text x="160" y="152" fill="#71717A" fontSize="8.5" textAnchor="middle" fontFamily="monospace">
          BINDING ARBITRATION CLAUSE (1996 ACT) PRE-SEALED
        </text>
      </svg>
    </div>
  );
};
