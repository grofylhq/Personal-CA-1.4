import React from 'react';
import { motion } from 'motion/react';

// Illustration 1: Dashboard Fatigue (Data trapped behind dead ends)
export const DashboardFatigueIllustration: React.FC = () => {
  return (
    <div className="w-full h-44 rounded-xl bg-slate-950 dark:bg-black/50 border border-slate-200 dark:border-white/5 relative overflow-hidden flex items-center justify-center p-3">
      <svg className="w-full h-full" viewBox="0 0 320 160" fill="none">
        {/* Ambient glow */}
        <circle cx="160" cy="80" r="60" fill="#F59E0B" fillOpacity="0.08" />

        {/* Maze / Dead-End Barrier Lines */}
        <path d="M 40 40 L 140 40 L 140 90 L 80 90" stroke="rgba(255,255,255,0.12)" strokeWidth="2" strokeLinecap="round" />
        <path d="M 180 40 L 280 40 L 280 120 L 210 120" stroke="rgba(255,255,255,0.12)" strokeWidth="2" strokeLinecap="round" />
        <path d="M 100 120 L 170 120 L 170 70" stroke="rgba(255,255,255,0.12)" strokeWidth="2" strokeLinecap="round" />

        {/* Trapped Bar Chart */}
        <rect x="55" y="55" width="10" height="25" rx="2" fill="#F59E0B" fillOpacity="0.6" />
        <rect x="72" y="45" width="10" height="35" rx="2" fill="#F59E0B" fillOpacity="0.8" />
        <rect x="89" y="60" width="10" height="20" rx="2" fill="#F59E0B" fillOpacity="0.5" />
        <rect x="106" y="50" width="10" height="30" rx="2" fill="#EF4444" fillOpacity="0.9" />

        {/* Broken Arrow Path trying to escape but blocked */}
        <path
          d="M 116 65 L 140 65"
          stroke="#EF4444"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        {/* Red X Barrier */}
        <line x1="135" y1="60" x2="145" y2="70" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
        <line x1="145" y1="60" x2="135" y2="70" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />

        {/* Pulsing Warning Beacon */}
        <motion.circle 
          cx="240" 
          cy="80" 
          r="14" 
          stroke="#EF4444" 
          strokeWidth="1.5"
          initial={{ scale: 0.8, opacity: 0.4 }}
          animate={{ scale: [0.8, 1.4, 0.8], opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
        <circle cx="240" cy="80" r="6" fill="#EF4444" />
        <text x="240" y="83" fill="white" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">!</text>

        {/* Text note */}
        <text x="160" y="148" fill="#71717A" fontSize="9" textAnchor="middle" fontFamily="monospace">
          MISMATCH ISOLATED // NO RESOLUTION HOOK
        </text>
      </svg>
    </div>
  );
};

// Illustration 2: The Hallucination Trap (Probabilistic divergence vs. Statutory Law)
export const HallucinationTrapIllustration: React.FC = () => {
  return (
    <div className="w-full h-44 rounded-xl bg-slate-950 dark:bg-black/50 border border-slate-200 dark:border-white/5 relative overflow-hidden flex items-center justify-center p-3">
      <svg className="w-full h-full" viewBox="0 0 320 160" fill="none">
        {/* Glow */}
        <circle cx="240" cy="80" r="50" fill="#EF4444" fillOpacity="0.08" />

        {/* Input Prompt Vector */}
        <path d="M 30 80 L 100 80" stroke="#8B5CF6" strokeWidth="2.5" />
        <circle cx="30" cy="80" r="4" fill="#8B5CF6" />
        <circle cx="100" cy="80" r="5" fill="#8B5CF6" />

        {/* Branching Neural Paths (Divergent Hallucination) */}
        <path d="M 100 80 C 130 80, 160 35, 220 35" stroke="#10B981" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.3" />
        <path d="M 100 80 C 140 80, 170 80, 230 80" stroke="#EF4444" strokeWidth="2.5" />
        <path d="M 100 80 C 130 80, 160 125, 220 125" stroke="#EF4444" strokeWidth="1.5" strokeDasharray="4 4" />

        {/* Statutory Brick Pillars */}
        <rect x="235" y="30" width="60" height="95" rx="4" fill="#18181B" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
        <line x1="235" y1="60" x2="295" y2="60" stroke="rgba(255,255,255,0.08)" />
        <line x1="235" y1="90" x2="295" y2="90" stroke="rgba(255,255,255,0.08)" />

        <text x="265" y="48" fill="#A1A1AA" fontSize="7.5" textAnchor="middle" fontFamily="monospace" fontWeight="bold">INCOME TAX</text>
        <text x="265" y="76" fill="#A1A1AA" fontSize="7.5" textAnchor="middle" fontFamily="monospace">ACT 1961</text>
        
        {/* Error Explosion Marker */}
        <motion.g
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <circle cx="230" cy="80" r="9" fill="#EF4444" fillOpacity="0.3" />
          <circle cx="230" cy="80" r="5" fill="#EF4444" />
        </motion.g>

        {/* Hallucination Tag */}
        <rect x="130" y="92" width="90" height="18" rx="3" fill="#450A0A" stroke="#EF4444" strokeWidth="0.8" />
        <text x="175" y="104" fill="#FCA5A5" fontSize="7.5" textAnchor="middle" fontFamily="monospace" fontWeight="bold">
          HALLUCINATED CLAUSE
        </text>

        <text x="160" y="148" fill="#71717A" fontSize="9" textAnchor="middle" fontFamily="monospace">
          PROBABILISTIC DRIFT COLLIDES WITH LAW
        </text>
      </svg>
    </div>
  );
};

// Illustration 3: Fragmented Silos (Isolated islands with broken sync)
export const FragmentedSilosIllustration: React.FC = () => {
  return (
    <div className="w-full h-44 rounded-xl bg-slate-950 dark:bg-black/50 border border-slate-200 dark:border-white/5 relative overflow-hidden flex items-center justify-center p-3">
      <svg className="w-full h-full" viewBox="0 0 320 160" fill="none">
        {/* Glow */}
        <circle cx="80" cy="50" r="40" fill="#6366F1" fillOpacity="0.08" />
        <circle cx="240" cy="110" r="40" fill="#8B5CF6" fillOpacity="0.08" />

        {/* Island 1: Bank Statements */}
        <rect x="40" y="30" width="70" height="42" rx="6" fill="#18181B" stroke="#6366F1" strokeWidth="1.5" />
        <circle cx="55" cy="45" r="4" fill="#6366F1" />
        <rect x="65" y="42" width="35" height="5" rx="1" fill="#71717A" />
        <text x="75" y="62" fill="#E4E4E7" fontSize="8" textAnchor="middle" fontFamily="monospace" fontWeight="bold">BANK PDF</text>

        {/* Island 2: GSTN Portal */}
        <rect x="210" y="30" width="70" height="42" rx="6" fill="#18181B" stroke="#EC4899" strokeWidth="1.5" />
        <circle cx="225" cy="45" r="4" fill="#EC4899" />
        <rect x="235" y="42" width="35" height="5" rx="1" fill="#71717A" />
        <text x="245" y="62" fill="#E4E4E7" fontSize="8" textAnchor="middle" fontFamily="monospace" fontWeight="bold">GSTR-3B</text>

        {/* Island 3: Contracts & Drive */}
        <rect x="50" y="95" width="70" height="42" rx="6" fill="#18181B" stroke="#3B82F6" strokeWidth="1.5" />
        <circle cx="65" cy="110" r="4" fill="#3B82F6" />
        <rect x="75" y="107" width="35" height="5" rx="1" fill="#71717A" />
        <text x="85" y="127" fill="#E4E4E7" fontSize="8" textAnchor="middle" fontFamily="monospace" fontWeight="bold">CONTRACTS</text>

        {/* Island 4: Excel Ledger */}
        <rect x="200" y="95" width="70" height="42" rx="6" fill="#18181B" stroke="#10B981" strokeWidth="1.5" />
        <circle cx="215" cy="110" r="4" fill="#10B981" />
        <rect x="225" y="107" width="35" height="5" rx="1" fill="#71717A" />
        <text x="235" y="127" fill="#E4E4E7" fontSize="8" textAnchor="middle" fontFamily="monospace" fontWeight="bold">EXCEL SHEET</text>

        {/* Broken Bridge Lines with packet loss */}
        <path d="M 110 51 L 155 51" stroke="#EF4444" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M 165 51 L 210 51" stroke="#EF4444" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx="160" cy="51" r="3" fill="#EF4444" />

        <path d="M 120 116 L 155 116" stroke="#EF4444" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M 165 116 L 200 116" stroke="#EF4444" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx="160" cy="116" r="3" fill="#EF4444" />

        {/* Center Disconnect Symbol */}
        <circle cx="160" cy="84" r="12" fill="#27272A" stroke="#52525B" strokeWidth="1" />
        <line x1="154" y1="78" x2="166" y2="90" stroke="#71717A" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="166" y1="78" x2="154" y2="90" stroke="#71717A" strokeWidth="1.5" strokeLinecap="round" />

        <text x="160" y="152" fill="#71717A" fontSize="9" textAnchor="middle" fontFamily="monospace">
          MANUAL RE-ENTRY REQUIRED AT EVERY HOP
        </text>
      </svg>
    </div>
  );
};
