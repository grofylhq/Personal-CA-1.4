import React, { useState, useMemo, useEffect, useRef } from 'react';
import { UserProfile } from '../types';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ShieldAlert,
  ArrowUpRight,
  Target,
  Activity,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Calculator,
  FileText,
  Landmark,
  Flame,
  PiggyBank,
  Edit3,
  X,
  Briefcase,
  Layers,
  Award,
  Zap,
  Scale,
  Percent,
  Clock,
  Sliders,
  BarChart3,
  Compass,
  Eye,
  EyeOff,
  SlidersHorizontal,
  ChevronRight,
  Coins,
  Building2,
  CreditCard,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ReferenceLine,
} from 'recharts';
import { HistoricalTrendsChart } from './HistoricalTrendsChart';

interface Props {
  profile: UserProfile;
  onLaunchTool: (toolId: string, data?: any) => void;
  onUpdateProfile: (profile: UserProfile) => void;
}

type PeriodKey = '1M' | '3M' | '1Y' | 'ALL';

// Smooth cubic bezier path generator from FinanceBento inspiration
function smoothPath(pts: [number, number][], tension = 0.35): string {
  if (pts.length < 2) return '';
  if (pts.length === 2) {
    return `M ${pts[0][0]} ${pts[0][1]} L ${pts[1][0]} ${pts[1][1]}`;
  }
  let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) * tension * 0.5;
    const c1y = p1[1] + (p2[1] - p0[1]) * tension * 0.5;
    const c2x = p2[0] - (p3[0] - p1[0]) * tension * 0.5;
    const c2y = p2[1] - (p3[1] - p1[1]) * tension * 0.5;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d;
}

// 7-point SVG Sparkline inspired by FinanceBento
const AssetSparkline: React.FC<{
  values: number[];
  color: string;
  width?: number;
  height?: number;
}> = ({ values, color, width = 86, height = 26 }) => {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  const pts: [number, number][] = values.map((v, i) => [
    (i / Math.max(1, values.length - 1)) * (width - 6) + 3,
    height - 4 - ((v - min) / span) * (height - 8),
  ]);
  const linePath = smoothPath(pts, 0.35);
  const last = pts[pts.length - 1] || [0, 0];

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible shrink-0">
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx={last[0]} cy={last[1]} r="2.6" fill={color} />
    </svg>
  );
};

// 56-Tick Semicircular Allocation Gauge inspired by FinanceBento
const RadialTickGauge: React.FC<{
  ratio: number; // 0 to 1
  accentColor?: string;
}> = ({ ratio, accentColor = '#06b6d4' }) => {
  const ticks = 56;
  const cx = 180;
  const cy = 162;
  const rOuter = 144;
  const rInner = 114;
  const clamped = Math.max(0, Math.min(1, ratio));
  const activeCount = Math.round(clamped * ticks);

  return (
    <svg viewBox="0 0 360 185" className="w-full h-auto max-h-[168px] overflow-visible">
      <defs>
        <linearGradient id="gaugeTickGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="55%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>
      {Array.from({ length: ticks }).map((_, i) => {
        const t = i / (ticks - 1);
        const angle = Math.PI + t * Math.PI; // 180 deg to 360 deg
        const isMajor = i % 7 === 0 || i === ticks - 1;
        const rIn = isMajor ? rInner - 5 : rInner;
        const x1 = cx + Math.cos(angle) * rIn;
        const y1 = cy + Math.sin(angle) * rIn;
        const x2 = cx + Math.cos(angle) * rOuter;
        const y2 = cy + Math.sin(angle) * rOuter;
        const isActive = i < activeCount;

        let strokeColor = 'currentColor';
        if (isActive) {
          if (t < 0.4) strokeColor = '#06b6d4';
          else if (t < 0.75) strokeColor = '#6366f1';
          else strokeColor = '#10b981';
        }

        return (
          <line
            key={i}
            x1={x1.toFixed(2)}
            y1={y1.toFixed(2)}
            x2={x2.toFixed(2)}
            y2={y2.toFixed(2)}
            stroke={isActive ? strokeColor : 'currentColor'}
            className={isActive ? '' : 'text-slate-200 dark:text-white/10'}
            strokeWidth={isMajor ? 2.8 : 2}
            strokeLinecap="round"
          />
        );
      })}
      {/* Subtle baseline arc */}
      <path
        d={`M ${cx - rInner + 14} ${cy} A ${rInner - 14} ${rInner - 14} 0 0 1 ${cx + rInner - 14} ${cy}`}
        fill="none"
        stroke="currentColor"
        className="text-slate-200/70 dark:text-white/[0.06]"
        strokeWidth="1"
        strokeDasharray="3 4"
      />
    </svg>
  );
};

// Multi-Tick Horizontal Bar (36-tick Emergency Runway or 40-tick Goal bar)
const SegmentedTickBar: React.FC<{
  ratio: number;
  ticks?: number;
  activeColor?: string;
  height?: number;
}> = ({ ratio, ticks = 36, activeColor = '#10b981', height = 28 }) => {
  const clamped = Math.max(0, Math.min(1, ratio));
  const activeTicks = Math.round(clamped * ticks);

  return (
    <div
      className="grid w-full items-center gap-[3px]"
      style={{
        gridTemplateColumns: `repeat(${ticks}, minmax(0, 1fr))`,
        height: `${height}px`,
      }}
    >
      {Array.from({ length: ticks }).map((_, idx) => {
        const isActive = idx < activeTicks;
        return (
          <span
            key={idx}
            className={`h-full rounded-[2px] transition-all duration-300 ${
              isActive ? '' : 'bg-slate-200/80 dark:bg-white/10'
            }`}
            style={
              isActive
                ? {
                    backgroundColor: activeColor,
                    opacity: 0.55 + (idx / ticks) * 0.45,
                  }
                : undefined
            }
          />
        );
      })}
    </div>
  );
};

export const FinancialDashboard: React.FC<Props> = ({
  profile,
  onLaunchTool,
  onUpdateProfile,
}) => {
  // Interactive UI State
  const [period, setPeriod] = useState<PeriodKey>('1Y');
  const [compactCurrency, setCompactCurrency] = useState<boolean>(true);
  const [scrubIndex, setScrubIndex] = useState<number | null>(null);
  const [flowHoverIndex, setFlowHoverIndex] = useState<number | null>(null);

  // FIRE & Projection Simulator State
  const [returnRate, setReturnRate] = useState<number>(12);
  const [projectionHorizon, setProjectionHorizon] = useState<number>(10);
  const [adjustForInflation, setAdjustForInflation] = useState<boolean>(false);
  const [chartMode, setChartMode] = useState<'breakdown' | 'scenarios' | 'velocity'>('breakdown');

  // Modals State
  const [editingCashflow, setEditingCashflow] = useState(false);
  const [tempIncome, setTempIncome] = useState(profile.monthlyIncome.toString());
  const [tempExpenses, setTempExpenses] = useState(profile.monthlyExpenses.toString());

  const [editingBalanceSheet, setEditingBalanceSheet] = useState(false);
  const [tempAssets, setTempAssets] = useState({ ...profile.assets });
  const [tempLiabilities, setTempLiabilities] = useState({ ...profile.liabilities });

  const [addingFundsGoalId, setAddingFundsGoalId] = useState<string | null>(null);
  const [fundAmount, setFundAmount] = useState('');

  // Keep modal temp values synced when profile updates externally
  useEffect(() => {
    setTempIncome(profile.monthlyIncome.toString());
    setTempExpenses(profile.monthlyExpenses.toString());
    setTempAssets({ ...profile.assets });
    setTempLiabilities({ ...profile.liabilities });
  }, [profile]);

  // Core Balance Sheet & Cashflow Math (Synced to Indian UserProfile)
  const liquidAndFixedAssets = useMemo(() => {
    const a = profile.assets;
    return (a.cash || 0) + (a.emergencyFund || 0) + (a.bonds || 0);
  }, [profile.assets]);

  const equityAndRetirementAssets = useMemo(() => {
    const a = profile.assets;
    return (a.equity || 0) + (a.mutualFunds || 0) + (a.epfPpf || 0);
  }, [profile.assets]);

  const hardAndAltAssets = useMemo(() => {
    const a = profile.assets;
    return (a.realEstate || 0) + (a.gold || 0) + (a.crypto || 0);
  }, [profile.assets]);

  const totalAssets = useMemo(() => {
    return Object.values(profile.assets).reduce((acc: number, val) => acc + (Number(val) || 0), 0);
  }, [profile.assets]);

  const totalLiabilities = useMemo(() => {
    return Object.values(profile.liabilities).reduce((acc: number, val) => acc + (Number(val) || 0), 0);
  }, [profile.liabilities]);

  const netWorth = totalAssets - totalLiabilities;

  // Invested Assets vs Total Assets for the 56-tick Allocation Gauge
  const investedAssets = useMemo(() => {
    const a = profile.assets;
    return (
      (a.equity || 0) +
      (a.mutualFunds || 0) +
      (a.epfPpf || 0) +
      (a.realEstate || 0) +
      (a.gold || 0) +
      (a.bonds || 0) +
      (a.crypto || 0)
    );
  }, [profile.assets]);

  const investedRatio = totalAssets > 0 ? investedAssets / totalAssets : 0;
  const freeCashTotal = (profile.assets.cash || 0) + (profile.assets.emergencyFund || 0);

  // Tax & Monthly Savings Calculation
  const annualIncome = profile.monthlyIncome * 12;
  const estimatedAnnualTax = useMemo(() => {
    if (annualIncome <= 1275000) return 0; // Sec 87A rebate under New Regime up to 12.75L salaried
    let tax = 0;
    const taxable = Math.max(0, annualIncome - 75000);
    if (taxable > 400000) tax += Math.min(400000, taxable - 400000) * 0.05;
    if (taxable > 800000) tax += Math.min(400000, taxable - 800000) * 0.1;
    if (taxable > 1200000) tax += Math.min(400000, taxable - 1200000) * 0.15;
    if (taxable > 1600000) tax += Math.min(400000, taxable - 1600000) * 0.2;
    if (taxable > 2000000) tax += Math.min(400000, taxable - 2000000) * 0.25;
    if (taxable > 2400000) tax += (taxable - 2400000) * 0.3;
    return Math.round(tax * 1.04);
  }, [annualIncome]);

  const monthlyTax = Math.round(estimatedAnnualTax / 12);
  const monthlySavings = Math.max(0, profile.monthlyIncome - profile.monthlyExpenses - monthlyTax);
  const savingsRate =
    profile.monthlyIncome > 0 ? Math.round((monthlySavings / profile.monthlyIncome) * 100) : 0;

  // Emergency Runway in Months
  const emergencyTarget = profile.monthlyExpenses * 6;
  const emergencyMonths =
    profile.monthlyExpenses > 0
      ? Number((freeCashTotal / profile.monthlyExpenses).toFixed(1))
      : 0;
  const emergencyRunwayRatio = Math.min(1, emergencyMonths / 6);

  // Debt-to-Asset Ratio & Vitality Score
  const debtToAssetRatio =
    totalAssets > 0 ? Math.round((totalLiabilities / totalAssets) * 100) : 0;

  const healthScore = useMemo(() => {
    let score = 0;
    score += Math.min(35, Math.max(0, (savingsRate / 30) * 35));
    score += Math.min(35, Math.max(0, (emergencyMonths / 6) * 35));
    score += Math.min(30, Math.max(0, ((100 - debtToAssetRatio * 2) / 100) * 30));
    return Math.round(score);
  }, [savingsRate, emergencyMonths, debtToAssetRatio]);

  // INR Formatting Helper
  const formatINR = (val: number, forceExact = false) => {
    const absVal = Math.abs(val);
    const sign = val < 0 ? '-' : '';
    if (!compactCurrency || forceExact) {
      return `${sign}₹${Math.round(absVal).toLocaleString('en-IN')}`;
    }
    if (absVal >= 10000000) return `${sign}₹${(absVal / 10000000).toFixed(2)} Cr`;
    if (absVal >= 100000) return `${sign}₹${(absVal / 100000).toFixed(2)} L`;
    if (absVal >= 1000) return `${sign}₹${(absVal / 1000).toFixed(1)}k`;
    return `${sign}₹${Math.round(absVal).toLocaleString('en-IN')}`;
  };

  // Period Stream Series Generator (3-band symmetrical stream graph inspired by FinanceBento)
  const streamData = useMemo(() => {
    const labelsByPeriod: Record<PeriodKey, string[]> = {
      '1M': ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'Now'],
      '3M': ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'Now'],
      '1Y': ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
      ALL: ['2020', '2021', '2022', '2023', '2024', '2025', '2026', 'Now'],
    };

    const labels = labelsByPeriod[period];
    const count = labels.length;
    const growthSpan =
      period === '1M' ? 0.028 : period === '3M' ? 0.068 : period === '1Y' ? 0.164 : 0.42;

    const baseL = Math.max(10000, liquidAndFixedAssets);
    const baseE = Math.max(15000, equityAndRetirementAssets);
    const baseH = Math.max(10000, hardAndAltAssets);

    const points = labels.map((label, i) => {
      const progress = i / Math.max(1, count - 1);
      // Organic harmonic wave + steady growth trajectory ending at current profile values
      const wave1 = Math.sin(i * 1.15) * 0.025;
      const wave2 = Math.cos(i * 0.85 + 0.6) * 0.03;
      const factor = 1 - growthSpan * (1 - progress) + wave1;
      const factorEq = 1 - growthSpan * 1.25 * (1 - progress) + wave2;
      const factorHard = 1 - growthSpan * 0.85 * (1 - progress) - wave1 * 0.6;

      const liquid = Math.round(
        i === count - 1 ? liquidAndFixedAssets : baseL * Math.max(0.45, factor)
      );
      const equity = Math.round(
        i === count - 1 ? equityAndRetirementAssets : baseE * Math.max(0.4, factorEq)
      );
      const hard = Math.round(
        i === count - 1 ? hardAndAltAssets : baseH * Math.max(0.5, factorHard)
      );
      const gross = liquid + equity + hard;
      const net = Math.round(gross - totalLiabilities * (0.95 + 0.05 * progress));

      return {
        label,
        liquid,
        equity,
        hard,
        gross,
        net,
      };
    });

    const firstNet = points[0]?.net || 1;
    const lastNet = points[points.length - 1]?.net || netWorth;
    const deltaPct = firstNet !== 0 ? ((lastNet - firstNet) / Math.abs(firstNet)) * 100 : 12.4;

    return {
      points,
      deltaPct: Number(deltaPct.toFixed(1)),
    };
  }, [
    period,
    liquidAndFixedAssets,
    equityAndRetirementAssets,
    hardAndAltAssets,
    totalLiabilities,
    netWorth,
  ]);

  // SVG Paths for the 3-band symmetrical Stream Graph
  const streamGeometry = useMemo(() => {
    const W = 760;
    const H = 225;
    const padL = 16;
    const padR = 16;
    const cy = H * 0.52;
    const pts = streamData.points;
    const n = pts.length;

    const totals = pts.map((p) => Math.max(1, p.liquid + p.equity + p.hard));
    const maxTotal = Math.max(...totals, 1);
    const maxHalfHeight = H * 0.37;

    const xs = pts.map((_, i) => padL + (i / Math.max(1, n - 1)) * (W - padL - padR));

    // Symmetrical stream envelope around cy
    const y0: [number, number][] = [];
    const y1: [number, number][] = [];
    const y2: [number, number][] = [];
    const y3: [number, number][] = [];

    pts.forEach((p, i) => {
      const total = Math.max(1, p.liquid + p.equity + p.hard);
      const halfSpan = Math.max(24, (total / maxTotal) * maxHalfHeight);
      const fullSpan = halfSpan * 2;

      const hLiquid = Math.max(8, (p.liquid / total) * fullSpan);
      const hEquity = Math.max(10, (p.equity / total) * fullSpan);
      const hHard = Math.max(8, (p.hard / total) * fullSpan);

      const norm = fullSpan / (hLiquid + hEquity + hHard);
      const sL = hLiquid * norm;
      const sE = hEquity * norm;
      const sH = hHard * norm;

      const top = cy - halfSpan;
      const b1 = top + sL;
      const b2 = b1 + sE;
      const bot = b2 + sH;

      y0.push([xs[i], top]);
      y1.push([xs[i], b1]);
      y2.push([xs[i], b2]);
      y3.push([xs[i], bot]);
    });

    const areaPath = (topPts: [number, number][], botPts: [number, number][]) => {
      const topCurve = smoothPath(topPts, 0.35);
      const reversedBot = [...botPts].reverse();
      const botCurve = smoothPath(reversedBot, 0.35).replace(/^M/, 'L');
      return `${topCurve} ${botCurve} Z`;
    };

    const calloutIndices = [
      Math.max(1, Math.floor(n * 0.22)),
      Math.max(2, Math.floor(n * 0.55)),
      Math.max(3, n - 2),
    ];

    return {
      W,
      H,
      xs,
      y0,
      y1,
      y2,
      y3,
      bandLiquid: areaPath(y0, y1),
      bandEquity: areaPath(y1, y2),
      bandHard: areaPath(y2, y3),
      topEdge: smoothPath(y0, 0.35),
      midEdge1: smoothPath(y1, 0.35),
      midEdge2: smoothPath(y2, 0.35),
      botEdge: smoothPath(y3, 0.35),
      calloutIndices,
    };
  }, [streamData]);

  // Mirrored Cash Flow Wave Series (6 Months synced with profile.transactions & monthlyIncome/Expenses)
  const cashflowWaveData = useMemo(() => {
    const months = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'];
    const baseInc = Math.max(10000, profile.monthlyIncome);
    const baseOut = Math.max(5000, profile.monthlyExpenses + monthlyTax);

    // Check if user has real transactions in profile.transactions
    const txList = profile.transactions || [];

    const series = months.map((m, i) => {
      const isLatest = i === months.length - 1;
      const incWave = 1 + Math.sin(i * 1.3 + 0.4) * 0.06 - (months.length - 1 - i) * 0.012;
      const outWave = 1 + Math.cos(i * 1.1 + 0.8) * 0.08 - (months.length - 1 - i) * 0.008;

      const income = isLatest ? baseInc : Math.round(baseInc * Math.max(0.75, incWave));
      const outflow = isLatest ? baseOut : Math.round(baseOut * Math.max(0.7, outWave));
      return {
        month: m,
        income,
        outflow,
        saved: income - outflow,
      };
    });

    const W = 520;
    const H = 200;
    const midY = H * 0.52;
    const padX = 24;
    const maxVal = Math.max(
      ...series.map((s) => Math.max(s.income, s.outflow)),
      1
    );
    const maxAmp = H * 0.38;

    const xs = series.map((_, i) => padX + (i / (series.length - 1)) * (W - padX * 2));
    const incPts: [number, number][] = series.map((s, i) => [
      xs[i],
      midY - Math.max(10, (s.income / maxVal) * maxAmp),
    ]);
    const outPts: [number, number][] = series.map((s, i) => [
      xs[i],
      midY + Math.max(10, (s.outflow / maxVal) * maxAmp),
    ]);

    const incLine = smoothPath(incPts, 0.36);
    const outLine = smoothPath(outPts, 0.36);
    const incArea = `${incLine} L ${xs[xs.length - 1]} ${midY} L ${xs[0]} ${midY} Z`;
    const outArea = `${outLine} L ${xs[xs.length - 1]} ${midY} L ${xs[0]} ${midY} Z`;

    return {
      series,
      txCount: txList.length,
      W,
      H,
      midY,
      xs,
      incPts,
      outPts,
      incLine,
      outLine,
      incArea,
      outArea,
    };
  }, [profile.monthlyIncome, profile.monthlyExpenses, monthlyTax, profile.transactions]);

  // Hard & Alternative Assets Rows (Inspired by FinanceBento #crypto card)
  const hardAndAltRows = useMemo(() => {
    const a = profile.assets;
    const items = [
      {
        key: 'realEstate',
        code: 'RE',
        name: 'Real Estate',
        val: a.realEstate || 0,
        delta: '+8.4%',
        up: true,
        color: '#10b981',
        spark: [62, 65, 64, 68, 72, 75, 79],
      },
      {
        key: 'gold',
        code: 'AU',
        name: 'Sovereign Gold',
        val: a.gold || 0,
        delta: '+11.2%',
        up: true,
        color: '#f59e0b',
        spark: [48, 51, 50, 55, 59, 63, 68],
      },
      {
        key: 'epfPpf',
        code: 'PF',
        name: 'EPF / PPF Sovereign',
        val: a.epfPpf || 0,
        delta: '+8.2%',
        up: true,
        color: '#06b6d4',
        spark: [50, 52, 54, 56, 58, 60, 63],
      },
      {
        key: 'crypto',
        code: 'CR',
        name: 'Digital / VDA',
        val: a.crypto || 0,
        delta: a.crypto > 0 ? '+14.6%' : '0.0%',
        up: true,
        color: '#6366f1',
        spark: [42, 39, 46, 53, 49, 58, 64],
      },
    ];
    const sum = Math.max(1, items.reduce((acc, it) => acc + it.val, 0));
    return {
      items: items.map((it) => ({
        ...it,
        sharePct: Math.max(6, Math.round((it.val / sum) * 100)),
      })),
      total: items.reduce((acc, it) => acc + it.val, 0),
    };
  }, [profile.assets]);

  // Core Liquid & Growth Capital Capsules (Inspired by FinanceBento #stocks card)
  const capitalCapsules = useMemo(() => {
    const a = profile.assets;
    const cols = [
      { code: 'EQ', label: 'Direct Equity', val: a.equity || 0, color: '#6366f1' },
      { code: 'MF', label: 'Mutual Funds', val: a.mutualFunds || 0, color: '#06b6d4' },
      { code: 'CA', label: 'Liquid Cash', val: a.cash || 0, color: '#10b981' },
      { code: 'EM', label: 'Emergency', val: a.emergencyFund || 0, color: '#14b8a6' },
      { code: 'BD', label: 'Fixed / Bonds', val: a.bonds || 0, color: '#f59e0b' },
    ];
    const maxVal = Math.max(...cols.map((c) => c.val), 1);
    const sum = cols.reduce((acc, c) => acc + c.val, 0);
    return {
      cols: cols.map((c) => ({
        ...c,
        heightPct: Math.max(18, Math.round((c.val / maxVal) * 100)),
      })),
      total: sum,
    };
  }, [profile.assets]);

  // Active Liabilities Breakdown
  const liabilityItems = useMemo(() => {
    const l = profile.liabilities;
    return [
      { key: 'homeLoan', label: 'Home Loan', val: l.homeLoan || 0, rate: '8.5% APR' },
      { key: 'businessLoan', label: 'Business Loan', val: l.businessLoan || 0, rate: '11.2% APR' },
      { key: 'autoLoan', label: 'Auto Loan', val: l.autoLoan || 0, rate: '9.2% APR' },
      { key: 'educationLoan', label: 'Education Loan', val: l.educationLoan || 0, rate: '8.8% APR' },
      { key: 'personalLoan', label: 'Personal Loan', val: l.personalLoan || 0, rate: '13.5% APR' },
      { key: 'creditCard', label: 'Credit Card', val: l.creditCard || 0, rate: '36.0% APR' },
    ].sort((a, b) => b.val - a.val);
  }, [profile.liabilities]);

  // Multi-Trajectory FIRE & Compound Projection Engine
  const projectionMetrics = useMemo(() => {
    const data = [];
    let currentBaseline = netWorth;
    let currentOptimized = netWorth;
    let currentConservative = netWorth;
    let currentAggressive = netWorth;
    let cumulativePrincipal = Math.max(0, netWorth);

    const annualContribution = monthlySavings * 12;
    const optimizedContribution = (monthlySavings + profile.monthlyExpenses * 0.15) * 12;

    const inflationRate = 0.06;
    const effectiveRate = adjustForInflation
      ? (1 + returnRate / 100) / (1 + inflationRate) - 1
      : returnRate / 100;
    const conservativeRate = adjustForInflation
      ? (1 + Math.max(4, returnRate - 4) / 100) / (1 + inflationRate) - 1
      : Math.max(4, returnRate - 4) / 100;
    const aggressiveRate = adjustForInflation
      ? (1 + (returnRate + 4) / 100) / (1 + inflationRate) - 1
      : (returnRate + 4) / 100;

    const annualExpenses = profile.monthlyExpenses * 12;
    const fireTarget = annualExpenses > 0 ? annualExpenses * 25 : 25000000;

    let fireAchievedYear: number | null = null;
    const currentYear = new Date().getFullYear();

    for (let i = 0; i <= projectionHorizon; i++) {
      const yr = currentYear + i;
      const baseVal = Math.round(currentBaseline);
      const optVal = Math.round(currentOptimized);
      const consVal = Math.round(currentConservative);
      const aggVal = Math.round(currentAggressive);
      const princVal = Math.round(cumulativePrincipal);
      const returnsVal = Math.max(0, baseVal - princVal);
      const annualPassiveYield = Math.round(baseVal * effectiveRate);

      if (fireAchievedYear === null && baseVal >= fireTarget && fireTarget > 0) {
        fireAchievedYear = yr;
      }

      data.push({
        year: yr.toString(),
        yearIndex: i,
        Baseline: baseVal,
        Optimized: optVal,
        Conservative: consVal,
        Aggressive: aggVal,
        Principal: princVal,
        Returns: returnsVal,
        PassiveYield: annualPassiveYield,
        AnnualContribution: Math.round(annualContribution),
        FireTarget: Math.round(fireTarget),
      });

      currentBaseline = (currentBaseline + annualContribution) * (1 + effectiveRate);
      currentOptimized = (currentOptimized + optimizedContribution) * (1 + effectiveRate + 0.02);
      currentConservative = (currentConservative + annualContribution) * (1 + conservativeRate);
      currentAggressive = (currentAggressive + annualContribution) * (1 + aggressiveRate);
      cumulativePrincipal += annualContribution;
    }

    const finalPoint = data[data.length - 1];
    const totalProjected = finalPoint.Baseline;
    const totalPrincipal = finalPoint.Principal;
    const totalReturns = finalPoint.Returns;
    const wealthMultiplier = totalPrincipal > 0 ? (totalProjected / totalPrincipal).toFixed(2) : '1.00';
    const compoundingShare = totalProjected > 0 ? Math.round((totalReturns / totalProjected) * 100) : 0;
    const doublingYears = returnRate > 0 ? (72 / returnRate).toFixed(1) : '∞';
    const optimizationAlpha = finalPoint.Optimized - finalPoint.Baseline;

    return {
      data,
      finalPoint,
      totalProjected,
      totalPrincipal,
      totalReturns,
      wealthMultiplier,
      compoundingShare,
      doublingYears,
      optimizationAlpha,
      fireTarget,
      fireAchievedYear,
    };
  }, [
    netWorth,
    monthlySavings,
    profile.monthlyExpenses,
    returnRate,
    projectionHorizon,
    adjustForInflation,
  ]);

  // Dynamic Strategic Optimization Insights
  const insights = useMemo(() => {
    const list = [];
    if (profile.assets.emergencyFund < emergencyTarget) {
      const shortfall = emergencyTarget - profile.assets.emergencyFund;
      list.push({
        type: 'warning',
        title: 'Emergency Buffer Shortfall',
        desc: `Target 6-month reserve requires ${formatINR(shortfall)} additional liquid coverage.`,
        actionLabel: 'Plan SIP Buffer',
        toolId: 'sip_planner',
        data: { monthlyInvestment: Math.max(5000, Math.round(shortfall / 12)), years: 1, expectedReturn: 7 },
      });
    } else {
      list.push({
        type: 'success',
        title: 'Sovereign Liquidity Verified',
        desc: `Liquid reserves cover ${emergencyMonths} months of statutory & household burn.`,
      });
    }

    const highInterestDebt =
      (profile.liabilities.creditCard || 0) + (profile.liabilities.personalLoan || 0);
    if (highInterestDebt > 0) {
      list.push({
        type: 'danger',
        title: 'High-Cost Debt Drag',
        desc: `You carry ${formatINR(highInterestDebt)} in unsecured debt. Prioritize immediate retirement.`,
        actionLabel: 'Simulate Payoff',
        toolId: 'emi_analyzer',
        data: { principal: highInterestDebt, rate: 16, tenureMonths: 12 },
      });
    }

    const idleCash = (profile.assets.cash || 0) - profile.monthlyExpenses * 2;
    if (idleCash > 50000) {
      list.push({
        type: 'opportunity',
        title: 'Unallocated Cash Drag',
        desc: `${formatINR(idleCash)} sits above 2x monthly burn. Deploy into Nifty/Arbitrage funds.`,
        actionLabel: 'Project Alpha',
        toolId: 'sip_planner',
        data: { monthlyInvestment: Math.round(idleCash / 12), years: 10, expectedReturn: 12 },
      });
    }

    if (estimatedAnnualTax > 50000) {
      list.push({
        type: 'opportunity',
        title: 'Statutory Tax Shield Audit',
        desc: `Estimated annual tax is ${formatINR(estimatedAnnualTax)}. Run regime & deduction audit.`,
        actionLabel: 'Run Tax Audit',
        toolId: 'tax_minimizer',
        data: { annualIncome },
      });
    }

    return list.slice(0, 4);
  }, [profile, emergencyTarget, emergencyMonths, estimatedAnnualTax, annualIncome, compactCurrency]);

  // Handlers for Profile Synchronization
  const handleSaveCashflow = () => {
    onUpdateProfile({
      ...profile,
      monthlyIncome: Math.max(0, Number(tempIncome) || 0),
      monthlyExpenses: Math.max(0, Number(tempExpenses) || 0),
    });
    setEditingCashflow(false);
  };

  const handleSaveBalanceSheet = () => {
    onUpdateProfile({
      ...profile,
      assets: {
        cash: Math.max(0, Number(tempAssets.cash) || 0),
        emergencyFund: Math.max(0, Number(tempAssets.emergencyFund) || 0),
        equity: Math.max(0, Number(tempAssets.equity) || 0),
        mutualFunds: Math.max(0, Number(tempAssets.mutualFunds) || 0),
        epfPpf: Math.max(0, Number(tempAssets.epfPpf) || 0),
        realEstate: Math.max(0, Number(tempAssets.realEstate) || 0),
        gold: Math.max(0, Number(tempAssets.gold) || 0),
        bonds: Math.max(0, Number(tempAssets.bonds) || 0),
        crypto: Math.max(0, Number(tempAssets.crypto) || 0),
      },
      liabilities: {
        homeLoan: Math.max(0, Number(tempLiabilities.homeLoan) || 0),
        personalLoan: Math.max(0, Number(tempLiabilities.personalLoan) || 0),
        creditCard: Math.max(0, Number(tempLiabilities.creditCard) || 0),
        autoLoan: Math.max(0, Number(tempLiabilities.autoLoan) || 0),
        educationLoan: Math.max(0, Number(tempLiabilities.educationLoan) || 0),
        businessLoan: Math.max(0, Number(tempLiabilities.businessLoan) || 0),
      },
    });
    setEditingBalanceSheet(false);
  };

  const handleAddGoalFunds = (goalId: string) => {
    const amount = Number(fundAmount) || 0;
    if (amount <= 0) return;
    const updatedGoals = profile.goals.map((g) =>
      g.id === goalId ? { ...g, currentAmount: g.currentAmount + amount } : g
    );
    onUpdateProfile({
      ...profile,
      goals: updatedGoals,
    });
    setAddingFundsGoalId(null);
    setFundAmount('');
  };

  const activeScrubPoint =
    scrubIndex !== null && streamData.points[scrubIndex]
      ? streamData.points[scrubIndex]
      : streamData.points[streamData.points.length - 1];

  const activeFlowPoint =
    flowHoverIndex !== null && cashflowWaveData.series[flowHoverIndex]
      ? cashflowWaveData.series[flowHoverIndex]
      : cashflowWaveData.series[cashflowWaveData.series.length - 1];

  return (
    <div className="space-y-6 pb-16 text-slate-900 dark:text-slate-100">
      {/* =====================================================================
          1. TOP EXECUTIVE COMMAND HEADER (Synced to Profile + Period Controls)
         ===================================================================== */}
      <div className="bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-widest bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
              Sovereign Telemetry Synced
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-400">
              {profile.personType}
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
              {profile.riskAppetite} Mandate
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-satoshi">
            {profile.name ? `${profile.name}'s Capital Command` : 'Executive Capital Command'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-general">
            Real-time deterministic synthesis of your Indian balance sheet, statutory tax outflow, and multi-asset velocity.
          </p>
        </div>

        {/* Right Controls: Period Segmented Pill + Exact/Compact Toggle + Sync Modals */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center bg-slate-100 dark:bg-[#141414] p-1 rounded-xl border border-slate-200/80 dark:border-white/[0.07]">
            {(['1M', '3M', '1Y', 'ALL'] as PeriodKey[]).map((key) => (
              <button
                key={key}
                onClick={() => setPeriod(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
                  period === key
                    ? 'bg-white dark:bg-white/15 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {key}
              </button>
            ))}
          </div>

          <button
            onClick={() => setCompactCurrency(!compactCurrency)}
            title="Toggle Compact (L/Cr) vs Exact INR"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-medium bg-slate-100 dark:bg-[#141414] hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.07] transition-colors"
          >
            {compactCurrency ? <Eye className="w-3.5 h-3.5 text-cyan-500" /> : <EyeOff className="w-3.5 h-3.5 text-indigo-500" />}
            {compactCurrency ? 'Cr / L' : 'Exact ₹'}
          </button>

          <button
            onClick={() => setEditingBalanceSheet(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Sync Balance Sheet
          </button>
        </div>
      </div>

      {/* =====================================================================
          2. CORE BENTO GRID (12-Column Responsive Architecture)
             Simple Platform-Matched Card Surfaces (bg-white dark:bg-[#0a0a0a])
         ===================================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-6 xl:grid-cols-12 gap-4">
        {/* -------------------------------------------------------------------
            CARD 1: NET WORTH SYMMETRICAL STREAM GRAPH (8 cols on XL)
           ------------------------------------------------------------------- */}
        <div className="md:col-span-6 xl:col-span-8 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between relative overflow-hidden">
          {/* Card Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  Net Worth Trajectory
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <ArrowUpRight className="w-3 h-3" />
                  +{streamData.deltaPct}% ({period})
                </span>
              </div>

              <div className="mt-2 flex items-baseline gap-3 flex-wrap">
                <span className="text-3xl sm:text-5xl font-bold tracking-tight font-mono tabular-nums text-slate-900 dark:text-white">
                  {formatINR(scrubIndex !== null ? activeScrubPoint.net : netWorth)}
                </span>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Gross Assets: <strong className="text-slate-700 dark:text-slate-200">{formatINR(totalAssets)}</strong>
                </span>
              </div>
            </div>

            {/* Stream Band Legend */}
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-[#141414] border border-slate-200/60 dark:border-white/[0.06]">
                <span className="w-2.5 h-2.5 rounded-xs bg-cyan-500" />
                <span className="text-slate-500 dark:text-slate-400">Liquid & Debt:</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">
                  {formatINR(activeScrubPoint.liquid)}
                </span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-[#141414] border border-slate-200/60 dark:border-white/[0.06]">
                <span className="w-2.5 h-2.5 rounded-xs bg-indigo-500" />
                <span className="text-slate-500 dark:text-slate-400">Equities & PF:</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">
                  {formatINR(activeScrubPoint.equity)}
                </span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-[#141414] border border-slate-200/60 dark:border-white/[0.06]">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
                <span className="text-slate-500 dark:text-slate-400">Hard & Alt:</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">
                  {formatINR(activeScrubPoint.hard)}
                </span>
              </div>
            </div>
          </div>

          {/* Symmetrical 3-Band SVG Stream Graph */}
          <div className="mt-5 relative select-none">
            <svg
              viewBox={`0 0 ${streamGeometry.W} ${streamGeometry.H}`}
              className="w-full h-[195px] sm:h-[225px] overflow-visible"
              onMouseLeave={() => setScrubIndex(null)}
            >
              <defs>
                <linearGradient id="bandLiquidGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.85" />
                </linearGradient>
                <linearGradient id="bandEquityGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#818cf8" stopOpacity="0.9" />
                </linearGradient>
                <linearGradient id="bandHardGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#34d399" stopOpacity="0.85" />
                </linearGradient>
              </defs>

              {/* Subtle Vertical Grid Guides */}
              {streamGeometry.xs.map((x, idx) => (
                <line
                  key={idx}
                  x1={x}
                  y1={14}
                  x2={x}
                  y2={streamGeometry.H - 22}
                  stroke="currentColor"
                  className="text-slate-200/70 dark:text-white/[0.05]"
                  strokeDasharray="2 4"
                />
              ))}

              {/* 3 Symmetrical Stream Layers */}
              <path d={streamGeometry.bandLiquid} fill="url(#bandLiquidGrad)" />
              <path d={streamGeometry.bandEquity} fill="url(#bandEquityGrad)" />
              <path d={streamGeometry.bandHard} fill="url(#bandHardGrad)" />

              {/* Crisp Layer Highlights */}
              <path
                d={streamGeometry.topEdge}
                fill="none"
                stroke="#06b6d4"
                strokeWidth="1.5"
                strokeOpacity="0.9"
              />
              <path
                d={streamGeometry.midEdge1}
                fill="none"
                stroke="#ffffff"
                strokeWidth="1"
                strokeOpacity="0.35"
              />
              <path
                d={streamGeometry.midEdge2}
                fill="none"
                stroke="#ffffff"
                strokeWidth="1"
                strokeOpacity="0.35"
              />
              <path
                d={streamGeometry.botEdge}
                fill="none"
                stroke="#10b981"
                strokeWidth="1.5"
                strokeOpacity="0.9"
              />

              {/* Callout Markers Inspired by FinanceBento */}
              {streamGeometry.calloutIndices.map((ci, markerIdx) => {
                const pt = streamData.points[ci];
                if (!pt) return null;
                const cx = streamGeometry.xs[ci];
                const cy =
                  markerIdx === 0
                    ? (streamGeometry.y0[ci][1] + streamGeometry.y1[ci][1]) / 2
                    : markerIdx === 1
                    ? (streamGeometry.y1[ci][1] + streamGeometry.y2[ci][1]) / 2
                    : (streamGeometry.y2[ci][1] + streamGeometry.y3[ci][1]) / 2;
                const val =
                  markerIdx === 0 ? pt.liquid : markerIdx === 1 ? pt.equity : pt.hard;

                return (
                  <g key={ci} className="pointer-events-none">
                    <line
                      x1={cx}
                      y1={cy - 22}
                      x2={cx}
                      y2={cy}
                      stroke="#ffffff"
                      strokeWidth="1.2"
                      strokeOpacity="0.75"
                    />
                    <circle cx={cx} cy={cy} r="3.5" fill="#ffffff" />
                    <rect
                      x={cx - 34}
                      y={cy - 40}
                      width="68"
                      height="18"
                      rx="5"
                      className="fill-slate-900/90 dark:fill-black/85"
                    />
                    <text
                      x={cx}
                      y={cy - 28}
                      textAnchor="middle"
                      className="fill-white text-[10px] font-mono font-semibold"
                    >
                      {formatINR(val)}
                    </text>
                  </g>
                );
              })}

              {/* Interactive Scrub Hairline */}
              {scrubIndex !== null && streamGeometry.xs[scrubIndex] !== undefined && (
                <g className="pointer-events-none">
                  <line
                    x1={streamGeometry.xs[scrubIndex]}
                    y1={8}
                    x2={streamGeometry.xs[scrubIndex]}
                    y2={streamGeometry.H - 18}
                    stroke="#06b6d4"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={streamGeometry.xs[scrubIndex]}
                    cy={streamGeometry.y0[scrubIndex][1]}
                    r="4"
                    fill="#06b6d4"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={streamGeometry.xs[scrubIndex]}
                    cy={streamGeometry.y2[scrubIndex][1]}
                    r="4"
                    fill="#6366f1"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={streamGeometry.xs[scrubIndex]}
                    cy={streamGeometry.y3[scrubIndex][1]}
                    r="4"
                    fill="#10b981"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                </g>
              )}

              {/* Axis Labels */}
              {streamData.points.map((pt, idx) => (
                <text
                  key={pt.label + idx}
                  x={streamGeometry.xs[idx]}
                  y={streamGeometry.H - 4}
                  textAnchor="middle"
                  className={`text-[10px] font-mono transition-colors ${
                    scrubIndex === idx
                      ? 'fill-cyan-500 font-bold'
                      : 'fill-slate-400 dark:fill-slate-500'
                  }`}
                >
                  {pt.label}
                </text>
              ))}

              {/* Invisible Hover Columns for Smooth Scrubbing */}
              {streamData.points.map((_, idx) => {
                const colW = streamGeometry.W / streamData.points.length;
                return (
                  <rect
                    key={idx}
                    x={idx * colW}
                    y={0}
                    width={colW}
                    height={streamGeometry.H}
                    fill="transparent"
                    className="cursor-crosshair"
                    onMouseEnter={() => setScrubIndex(idx)}
                  />
                );
              })}
            </svg>
          </div>

          {/* Bottom Summary Bar */}
          <div className="pt-3 mt-2 border-t border-slate-100 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="font-mono uppercase tracking-wider text-[11px] text-slate-400">
                Active Period Snapshot:
              </span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                {activeScrubPoint.label}
              </span>
            </div>
            <div className="flex items-center gap-4 font-mono">
              <span>
                Total Debt: <strong className="text-rose-500">-{formatINR(totalLiabilities)}</strong>
              </span>
              <span>
                Solvency: <strong className="text-emerald-500">{100 - debtToAssetRatio}%</strong>
              </span>
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------------
            CARD 2: 56-TICK RADIAL ALLOCATION GAUGE (4 cols on XL)
           ------------------------------------------------------------------- */}
        <div className="md:col-span-6 xl:col-span-4 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500">
                Capital Deployment
              </span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white font-satoshi mt-0.5">
                Allocation Velocity
              </h3>
            </div>
            <button
              onClick={() => setEditingBalanceSheet(true)}
              className="p-2 rounded-xl bg-slate-100 dark:bg-[#141414] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              title="Edit Asset Allocation"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          </div>

          {/* 56-Tick Semicircle Gauge with Center Readout */}
          <div className="relative my-2 flex flex-col items-center justify-center">
            <RadialTickGauge ratio={investedRatio} />
            <div className=" -mt-14 text-center">
              <div className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {Math.round(investedRatio * 100)}%
              </div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500 mt-0.5">
                Invested Capital
              </div>
            </div>
          </div>

          {/* 3 Indian Asset Class Breakdown Rows */}
          <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                Equities, MF & EPF/PPF
              </span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                {formatINR(equityAndRetirementAssets)} (
                {totalAssets > 0 ? Math.round((equityAndRetirementAssets / totalAssets) * 100) : 0}
                %)
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Real Estate, Gold & VDA
              </span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                {formatINR(hardAndAltAssets)} (
                {totalAssets > 0 ? Math.round((hardAndAltAssets / totalAssets) * 100) : 0}%)
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <span className="w-2 h-2 rounded-full bg-cyan-500" />
                Cash, Emergency & Bonds
              </span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                {formatINR(liquidAndFixedAssets)} (
                {totalAssets > 0 ? Math.round((liquidAndFixedAssets / totalAssets) * 100) : 0}%)
              </span>
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------------
            CARD 3: FINANCIAL VITALITY & SAVINGS RATE KPI (3 cols on XL)
           ------------------------------------------------------------------- */}
        <div className="md:col-span-3 xl:col-span-3 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Vitality Index
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold border ${
                healthScore >= 75
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                  : healthScore >= 50
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
              }`}
            >
              {healthScore >= 75 ? 'Optimal' : healthScore >= 50 ? 'Stable' : 'Vulnerable'}
            </span>
          </div>

          <div className="my-4">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {healthScore}
              </span>
              <span className="text-sm font-mono text-slate-400">/ 100</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Composite of savings velocity, runway & solvency
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
            <div className="bg-slate-50 dark:bg-[#141414] rounded-xl p-2.5">
              <div className="text-[10px] font-mono uppercase text-slate-400">Savings Rate</div>
              <div className="text-sm font-mono font-bold text-cyan-600 dark:text-cyan-400 mt-0.5">
                {savingsRate}%
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-[#141414] rounded-xl p-2.5">
              <div className="text-[10px] font-mono uppercase text-slate-400">Debt Ratio</div>
              <div className="text-sm font-mono font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                {debtToAssetRatio}%
              </div>
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------------
            CARD 4: FREE CASH & 36-TICK EMERGENCY RUNWAY (3 cols on XL)
           ------------------------------------------------------------------- */}
        <div className="md:col-span-3 xl:col-span-3 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Free Cash & Runway
            </span>
            <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              {emergencyMonths} / 6.0 Mo
            </span>
          </div>

          <div className="my-3">
            <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {formatINR(freeCashTotal)}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center justify-between">
              <span>Cash: {formatINR(profile.assets.cash || 0)}</span>
              <span>Buffer: {formatINR(profile.assets.emergencyFund || 0)}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <SegmentedTickBar
              ratio={emergencyRunwayRatio}
              ticks={32}
              activeColor={emergencyMonths >= 6 ? '#10b981' : '#06b6d4'}
              height={24}
            />
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>0 Mo</span>
              <span>Target: {formatINR(emergencyTarget)}</span>
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------------
            CARD 5: LIABILITIES & DEBT SERVICING LEDGER (3 cols on XL)
           ------------------------------------------------------------------- */}
        <div className="md:col-span-3 xl:col-span-3 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Liabilities Exposure
            </span>
            <button
              onClick={() => onLaunchTool('emi_analyzer')}
              className="text-[11px] font-mono text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              EMI Audit <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="my-3">
            <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {formatINR(totalLiabilities)}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {totalLiabilities === 0
                ? 'Zero leverage on balance sheet'
                : `${debtToAssetRatio}% leverage against gross assets`}
            </p>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
            {liabilityItems.slice(0, 3).map((item) => (
              <div key={item.key} className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400 truncate">{item.label}</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {formatINR(item.val)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* -------------------------------------------------------------------
            CARD 6: ACTIVE GOALS & 40-TICK PROGRESS BAR (3 cols on XL)
           ------------------------------------------------------------------- */}
        <div className="md:col-span-3 xl:col-span-3 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-5 shadow-xs flex flex-col justify-between">
          {profile.goals && profile.goals.length > 0 ? (
            (() => {
              const primaryGoal = profile.goals[0];
              const pct =
                primaryGoal.targetAmount > 0
                  ? Math.min(1, primaryGoal.currentAmount / primaryGoal.targetAmount)
                  : 0;
              return (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500">
                      Primary Milestone ({profile.goals.length})
                    </span>
                    <button
                      onClick={() => setAddingFundsGoalId(primaryGoal.id)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-mono font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Log Funds
                    </button>
                  </div>

                  <div className="my-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="text-base font-bold text-slate-900 dark:text-white truncate font-satoshi">
                        {primaryGoal.name}
                      </h4>
                      <span className="text-lg font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {Math.round(pct * 100)}%
                      </span>
                    </div>
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">
                      {formatINR(primaryGoal.currentAmount)} of {formatINR(primaryGoal.targetAmount)}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <SegmentedTickBar
                      ratio={pct}
                      ticks={32}
                      activeColor="#6366f1"
                      height={24}
                    />
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>Target: {primaryGoal.deadline}</span>
                      <span>{primaryGoal.priority} Priority</span>
                    </div>
                  </div>
                </>
              );
            })()
          ) : (
            <div className="h-full flex flex-col items-start justify-between">
              <span className="text-xs font-mono uppercase tracking-widest text-slate-400">
                Capital Milestones
              </span>
              <div className="my-3">
                <div className="text-lg font-bold text-slate-900 dark:text-white font-satoshi">
                  No Active Milestones
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Configure deterministic savings targets in your profile or launch Goal Wizard.
                </p>
              </div>
              <button
                onClick={() => onLaunchTool('goal_wizard')}
                className="w-full py-2 rounded-xl text-xs font-mono font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors cursor-pointer"
              >
                + Launch Goal Wizard
              </button>
            </div>
          )}
        </div>

        {/* -------------------------------------------------------------------
            CARD 7: MIRRORED CASH FLOW WAVES (5 cols on XL)
            Inspired by FinanceBento #flow (Inflow above axis, Outflow below)
           ------------------------------------------------------------------- */}
        <div className="md:col-span-6 xl:col-span-5 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  Mirrored Cash Flow
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  Net +{formatINR(monthlySavings)}/mo
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white font-satoshi mt-0.5">
                Inflow vs Burn & Tax
              </h3>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="w-2 h-2 rounded-full bg-cyan-500" />
                <span className="text-slate-500 dark:text-slate-400">Inflow</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                <span className="text-slate-500 dark:text-slate-400">Outflow</span>
              </div>
              <button
                onClick={() => setEditingCashflow(true)}
                className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-slate-100 dark:bg-[#141414] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                Adjust Flow
              </button>
            </div>
          </div>

          {/* Mirrored Dual Wave SVG */}
          <div className="my-3 relative select-none">
            <svg
              viewBox={`0 0 ${cashflowWaveData.W} ${cashflowWaveData.H}`}
              className="w-full h-[175px] overflow-visible"
              onMouseLeave={() => setFlowHoverIndex(null)}
            >
              <defs>
                <linearGradient id="inflowWaveGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.03" />
                </linearGradient>
                <linearGradient id="outflowWaveGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.03" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.55" />
                </linearGradient>
              </defs>

              {/* Center Zero Axis */}
              <line
                x1={16}
                y1={cashflowWaveData.midY}
                x2={cashflowWaveData.W - 16}
                y2={cashflowWaveData.midY}
                stroke="currentColor"
                className="text-slate-300 dark:text-white/15"
                strokeDasharray="3 4"
              />

              {/* Upper Inflow Wave & Lower Outflow Wave */}
              <path d={cashflowWaveData.incArea} fill="url(#inflowWaveGrad)" />
              <path d={cashflowWaveData.outArea} fill="url(#outflowWaveGrad)" />
              <path
                d={cashflowWaveData.incLine}
                fill="none"
                stroke="#06b6d4"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d={cashflowWaveData.outLine}
                fill="none"
                stroke="#6366f1"
                strokeWidth="2.4"
                strokeLinecap="round"
              />

              {/* Data Nodes & Month Labels */}
              {cashflowWaveData.series.map((s, idx) => {
                const x = cashflowWaveData.xs[idx];
                const iy = cashflowWaveData.incPts[idx][1];
                const oy = cashflowWaveData.outPts[idx][1];
                const isHovered = flowHoverIndex === idx || (flowHoverIndex === null && idx === cashflowWaveData.series.length - 1);

                return (
                  <g key={s.month}>
                    {isHovered && (
                      <line
                        x1={x}
                        y1={14}
                        x2={x}
                        y2={cashflowWaveData.H - 22}
                        stroke="currentColor"
                        className="text-slate-300 dark:text-white/20"
                        strokeWidth="1"
                      />
                    )}
                    <circle
                      cx={x}
                      cy={iy}
                      r={isHovered ? 4.2 : 2.8}
                      fill="#06b6d4"
                      stroke="#ffffff"
                      strokeWidth="1.2"
                    />
                    <circle
                      cx={x}
                      cy={oy}
                      r={isHovered ? 4.2 : 2.8}
                      fill="#6366f1"
                      stroke="#ffffff"
                      strokeWidth="1.2"
                    />
                    <text
                      x={x}
                      y={cashflowWaveData.H - 4}
                      textAnchor="middle"
                      className={`text-[10px] font-mono ${
                        isHovered
                          ? 'fill-cyan-500 font-bold'
                          : 'fill-slate-400 dark:fill-slate-500'
                      }`}
                    >
                      {s.month}
                    </text>
                  </g>
                );
              })}

              {/* Hover Scrub Rects */}
              {cashflowWaveData.series.map((_, idx) => {
                const colW = cashflowWaveData.W / cashflowWaveData.series.length;
                return (
                  <rect
                    key={idx}
                    x={idx * colW}
                    y={0}
                    width={colW}
                    height={cashflowWaveData.H}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setFlowHoverIndex(idx)}
                  />
                );
              })}
            </svg>
          </div>

          {/* Bottom Telemetry Strip */}
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-white/[0.06] text-xs font-mono">
            <div>
              <span className="text-[10px] uppercase text-slate-400 block">
                {activeFlowPoint.month} Inflow
              </span>
              <span className="font-bold text-cyan-600 dark:text-cyan-400">
                {formatINR(activeFlowPoint.income)}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase text-slate-400 block">
                Burn + Est. Tax
              </span>
              <span className="font-bold text-indigo-600 dark:text-indigo-400">
                {formatINR(activeFlowPoint.outflow)}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase text-slate-400 block">Net Retained</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                +{formatINR(activeFlowPoint.saved)}
              </span>
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------------
            CARD 8: HARD & SOVEREIGN ASSETS SPARKLINES (4 cols on XL)
            Inspired by FinanceBento #crypto card
           ------------------------------------------------------------------- */}
        <div className="md:col-span-3 xl:col-span-4 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500">
                Hard & Sovereign Assets
              </span>
              <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                {formatINR(hardAndAltRows.total)}
              </span>
            </div>

            {/* Segmented Share Bar */}
            <div className="flex w-full h-2 rounded-full overflow-hidden gap-1 my-3 bg-slate-100 dark:bg-white/5">
              {hardAndAltRows.items.map((item) => (
                <div
                  key={item.key}
                  style={{
                    width: `${item.sharePct}%`,
                    backgroundColor: item.color,
                  }}
                  className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-300"
                  title={`${item.name}: ${formatINR(item.val)}`}
                />
              ))}
            </div>
          </div>

          {/* 4 Sparkline Asset Rows */}
          <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {hardAndAltRows.items.map((item) => (
              <div
                key={item.key}
                className="py-2.5 first:pt-1 last:pb-0 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-mono font-bold text-white shrink-0"
                    style={{ backgroundColor: item.color }}
                  >
                    {item.code}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {item.name}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {formatINR(item.val)}
                    </div>
                  </div>
                </div>

                <AssetSparkline values={item.spark} color={item.color} />

                <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                  {item.delta}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* -------------------------------------------------------------------
            CARD 9: LIQUID & GROWTH CAPITAL CAPSULES (3 cols on XL)
            Inspired by FinanceBento #stocks vertical capsule columns
           ------------------------------------------------------------------- */}
        <div className="md:col-span-3 xl:col-span-3 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500">
                Financial Capital
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                5 Sleeves
              </span>
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
              {formatINR(capitalCapsules.total)}
            </div>
          </div>

          {/* 5 Vertical Capsule Columns */}
          <div className="grid grid-cols-5 gap-2.5 items-end h-[148px] my-4 pt-4">
            {capitalCapsules.cols.map((col) => (
              <div
                key={col.code}
                className="h-full flex flex-col items-center justify-end group"
                title={`${col.label}: ${formatINR(col.val)}`}
              >
                <div className="w-full h-full bg-slate-100 dark:bg-[#141414] rounded-2xl p-1 flex items-end overflow-hidden border border-slate-200/60 dark:border-white/[0.05]">
                  <div
                    className="w-full rounded-xl transition-all duration-500 flex flex-col items-center justify-between py-1.5"
                    style={{
                      height: `${col.heightPct}%`,
                      backgroundColor: col.color,
                    }}
                  >
                    <span className="text-[10px] font-mono font-bold text-white drop-shadow-2xs">
                      {col.code}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-1.5 truncate max-w-full">
                  {formatINR(col.val)}
                </span>
              </div>
            ))}
          </div>

          <button
            onClick={() => onLaunchTool('portfolio_rebalancer')}
            className="w-full py-2 rounded-xl text-xs font-mono font-semibold bg-slate-100 dark:bg-[#141414] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-800 dark:text-slate-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            Rebalance Portfolio <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* =====================================================================
          3. STRATEGIC OPTIMIZATION INSIGHTS & QUICK STATUTORY LAUNCHERS
         ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Advisory Findings (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-satoshi">
                Deterministic CA Audit Findings
              </h3>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              {insights.length} Active Signals
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {insights.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#141414] border border-slate-200/70 dark:border-white/[0.06] flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 shrink-0">
                    {item.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-500" />}
                    {item.type === 'danger' && <ShieldAlert className="w-4 h-4 text-rose-500" />}
                    {item.type === 'opportunity' && <TrendingUp className="w-4 h-4 text-cyan-500" />}
                    {item.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>

                {item.actionLabel && item.toolId && (
                  <button
                    onClick={() => onLaunchTool(item.toolId!, item.data)}
                    className="self-start inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
                  >
                    {item.actionLabel} <ArrowUpRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* One-Click Statutory & Tax Reconciliations (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400">
                Statutory Engines
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-satoshi">
                One-Click Reconciliations
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-slate-100 dark:bg-[#141414] text-slate-600 dark:text-slate-400">
              Est. Tax: {formatINR(estimatedAnnualTax)}/yr
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() =>
                onLaunchTool('income_tax_estimator', {
                  annualIncome,
                  deductions80C: Math.min(150000, profile.assets.epfPpf || 150000),
                })
              }
              className="p-3 rounded-2xl bg-slate-50 dark:bg-[#141414] hover:bg-cyan-500/10 border border-slate-200/70 dark:border-white/[0.06] hover:border-cyan-500/30 text-left transition-all group cursor-pointer"
            >
              <Landmark className="w-4 h-4 text-cyan-500 mb-1.5" />
              <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-cyan-500">
                Income Tax Audit
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Old vs New Regime
              </div>
            </button>

            <button
              onClick={() => onLaunchTool('tax_minimizer', { annualIncome })}
              className="p-3 rounded-2xl bg-slate-50 dark:bg-[#141414] hover:bg-indigo-500/10 border border-slate-200/70 dark:border-white/[0.06] hover:border-indigo-500/30 text-left transition-all group cursor-pointer"
            >
              <FileText className="w-4 h-4 text-indigo-500 mb-1.5" />
              <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-500">
                Tax Minimizer
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Sec 80C / 80D / NPS
              </div>
            </button>

            <button
              onClick={() =>
                onLaunchTool('sip_planner', {
                  monthlyInvestment: Math.max(5000, monthlySavings),
                  expectedReturn: returnRate,
                  years: 10,
                })
              }
              className="p-3 rounded-2xl bg-slate-50 dark:bg-[#141414] hover:bg-emerald-500/10 border border-slate-200/70 dark:border-white/[0.06] hover:border-emerald-500/30 text-left transition-all group cursor-pointer"
            >
              <PiggyBank className="w-4 h-4 text-emerald-500 mb-1.5" />
              <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-500">
                SIP Step-Up Lab
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Deploy {formatINR(monthlySavings)}/mo
              </div>
            </button>

            <button
              onClick={() =>
                onLaunchTool('fire_planner', {
                  monthlyExpenses: profile.monthlyExpenses,
                  currentCorpus: netWorth,
                })
              }
              className="p-3 rounded-2xl bg-slate-50 dark:bg-[#141414] hover:bg-amber-500/10 border border-slate-200/70 dark:border-white/[0.06] hover:border-amber-500/30 text-left transition-all group cursor-pointer"
            >
              <Flame className="w-4 h-4 text-amber-500 mb-1.5" />
              <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-amber-500">
                FIRE Simulator
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                25x Corpus Target
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================================
          4. MULTI-TRAJECTORY COMPOUND & FIRE SIMULATION LAB
         ===================================================================== */}
      <div className="bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-white/[0.06]">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-widest bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                Compound Trajectory Engine
              </span>
              {projectionMetrics.fireAchievedYear && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  FIRE Crossover: {projectionMetrics.fireAchievedYear}
                </span>
              )}
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white font-satoshi mt-1.5">
              {projectionHorizon}-Year Wealth & Freedom Projection
            </h3>
          </div>

          {/* Simulator Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Mode Switcher */}
            <div className="inline-flex bg-slate-100 dark:bg-[#141414] p-1 rounded-xl border border-slate-200/70 dark:border-white/[0.06]">
              {[
                { id: 'breakdown', label: 'Principal vs Yield' },
                { id: 'scenarios', label: 'Risk Cone' },
                { id: 'velocity', label: 'Passive Velocity' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setChartMode(m.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
                    chartMode === m.id
                      ? 'bg-white dark:bg-white/15 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Horizon Selector */}
            <div className="inline-flex bg-slate-100 dark:bg-[#141414] p-1 rounded-xl border border-slate-200/70 dark:border-white/[0.06]">
              {[5, 10, 15, 20].map((yr) => (
                <button
                  key={yr}
                  onClick={() => setProjectionHorizon(yr)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
                    projectionHorizon === yr
                      ? 'bg-cyan-500 text-white'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {yr}Y
                </button>
              ))}
            </div>

            {/* Inflation Toggle */}
            <button
              onClick={() => setAdjustForInflation(!adjustForInflation)}
              className={`px-3 py-2 rounded-xl text-xs font-mono font-medium border transition-colors cursor-pointer ${
                adjustForInflation
                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30'
                  : 'bg-slate-100 dark:bg-[#141414] text-slate-600 dark:text-slate-400 border-slate-200/70 dark:border-white/[0.06]'
              }`}
            >
              {adjustForInflation ? 'Real (-6% CPI)' : 'Nominal ₹'}
            </button>
          </div>
        </div>

        {/* CAGR Slider & Presets */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 my-6 items-center">
          <div className="lg:col-span-5 space-y-3 bg-slate-50 dark:bg-[#141414] p-4 rounded-2xl border border-slate-200/70 dark:border-white/[0.06]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-slate-500 dark:text-slate-400">
                Expected Portfolio CAGR
              </span>
              <span className="text-lg font-mono font-bold text-cyan-600 dark:text-cyan-400">
                {returnRate}% p.a.
              </span>
            </div>
            <input
              type="range"
              min={4}
              max={22}
              step={0.5}
              value={returnRate}
              onChange={(e) => setReturnRate( parseFloat(e.target.value) )}
              className="w-full accent-cyan-500 cursor-pointer"
            />
            <div className="flex items-center justify-between gap-2 pt-1">
              {[
                { label: '8% Debt/FD', val: 8 },
                { label: '12% Nifty', val: 12 },
                { label: '15% Alpha', val: 15 },
              ].map((preset) => (
                <button
                  key={preset.val}
                  onClick={() => setReturnRate(preset.val)}
                  className={`flex-1 py-1 rounded-lg text-[11px] font-mono border transition-colors cursor-pointer ${
                    returnRate === preset.val
                      ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-600 dark:text-cyan-300 font-semibold'
                      : 'border-slate-200 dark:border-white/10 text-slate-500'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4 Simulation KPI Tiles */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#141414] border border-slate-200/70 dark:border-white/[0.06]">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">
                {projectionHorizon}Y Terminal Corpus
              </span>
              <span className="text-lg font-mono font-bold text-slate-900 dark:text-white mt-1 block">
                {formatINR(projectionMetrics.totalProjected)}
              </span>
              <span className="text-[11px] font-mono text-emerald-500">
                +{formatINR(projectionMetrics.optimizationAlpha)} w/ Alpha
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#141414] border border-slate-200/70 dark:border-white/[0.06]">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">
                Wealth Multiplier
              </span>
              <span className="text-lg font-mono font-bold text-indigo-600 dark:text-indigo-400 mt-1 block">
                {projectionMetrics.wealthMultiplier}x
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                {projectionMetrics.compoundingShare}% from yield
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#141414] border border-slate-200/70 dark:border-white/[0.06]">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">
                Rule of 72 Doubling
              </span>
              <span className="text-lg font-mono font-bold text-cyan-600 dark:text-cyan-400 mt-1 block">
                {projectionMetrics.doublingYears} Yrs
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                At {returnRate}% CAGR
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#141414] border border-slate-200/70 dark:border-white/[0.06]">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">
                25x FIRE Target
              </span>
              <span className="text-lg font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-1 block">
                {formatINR(projectionMetrics.fireTarget)}
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                {projectionMetrics.fireAchievedYear
                  ? `Hit in ${projectionMetrics.fireAchievedYear}`
                  : 'Extend horizon'}
              </span>
            </div>
          </div>
        </div>

        {/* Recharts Composed Trajectory Chart */}
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={projectionMetrics.data}
              margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="projBaselineGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="projOptGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
              <XAxis
                dataKey="year"
                tick={{ fontSize: 11, fill: '#94a3b8', fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v) => formatINR(v)}
                tick={{ fontSize: 11, fill: '#94a3b8', fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
                width={76}
              />
              <RechartsTooltip
                formatter={(value: any, name: string) => [formatINR(Number(value)), name]}
                contentStyle={{
                  backgroundColor: '#0a0a0a',
                  borderColor: 'rgba(255,255,255,0.12)',
                  borderRadius: '14px',
                  fontSize: '12px',
                  fontFamily: 'JetBrains Mono',
                  color: '#fff',
                }}
              />
              <ReferenceLine
                y={projectionMetrics.fireTarget}
                stroke="#10b981"
                strokeDasharray="4 4"
                label={{
                  value: '25x FIRE Threshold',
                  position: 'insideTopRight',
                  fill: '#10b981',
                  fontSize: 10,
                }}
              />

              {chartMode === 'breakdown' && (
                <>
                  <Area
                    type="monotone"
                    dataKey="Principal"
                    name="Cumulative Principal"
                    stroke="#64748b"
                    fill="rgba(100,116,139,0.15)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="Baseline"
                    name="Projected Net Worth"
                    stroke="#06b6d4"
                    fill="url(#projBaselineGrad)"
                    strokeWidth={2.5}
                  />
                  <Line
                    type="monotone"
                    dataKey="Optimized"
                    name="CA Optimized (+Alpha)"
                    stroke="#6366f1"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </>
              )}

              {chartMode === 'scenarios' && (
                <>
                  <Area
                    type="monotone"
                    dataKey="Aggressive"
                    name="Bull Case (+4% CAGR)"
                    stroke="#10b981"
                    fill="url(#projOptGrad)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="Baseline"
                    name="Base Trajectory"
                    stroke="#06b6d4"
                    fill="url(#projBaselineGrad)"
                    strokeWidth={2.5}
                  />
                  <Line
                    type="monotone"
                    dataKey="Conservative"
                    name="Conservative (-4% CAGR)"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    strokeDasharray="3 3"
                    dot={false}
                  />
                </>
              )}

              {chartMode === 'velocity' && (
                <>
                  <Area
                    type="monotone"
                    dataKey="PassiveYield"
                    name="Annual Passive Investment Yield"
                    stroke="#10b981"
                    fill="url(#projBaselineGrad)"
                    strokeWidth={2.5}
                  />
                  <Line
                    type="monotone"
                    dataKey="AnnualContribution"
                    name="Annual Active Savings"
                    stroke="#6366f1"
                    strokeWidth={2}
                    dot={false}
                  />
                </>
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* =====================================================================
          5. HISTORICAL CASHFLOW & TRANSACTION LEDGER (Existing Feature Synced)
         ===================================================================== */}
      <HistoricalTrendsChart profile={profile} onUpdateProfile={onUpdateProfile} />

      {/* =====================================================================
          MODAL 1: ADJUST MONTHLY CASHFLOW (INCOME & EXPENSES)
         ===================================================================== */}
      {editingCashflow && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white font-satoshi">
                Adjust Monthly Cashflow
              </h3>
              <button
                onClick={() => setEditingCashflow(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase text-slate-500 dark:text-slate-400 mb-1.5">
                  Monthly Gross Inflow (₹)
                </label>
                <input
                  type="number"
                  value={tempIncome}
                  onChange={(e) => setTempIncome(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-white/10 font-mono text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-slate-500 dark:text-slate-400 mb-1.5">
                  Monthly Living & Operating Burn (₹)
                </label>
                <input
                  type="number"
                  value={tempExpenses}
                  onChange={(e) => setTempExpenses(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-white/10 font-mono text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setEditingCashflow(false)}
                className="px-4 py-2 rounded-xl text-xs font-mono text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveCashflow}
                className="px-4 py-2 rounded-xl text-xs font-mono font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 cursor-pointer"
              >
                Save & Sync Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: SYNC PROFILE BALANCE SHEET (ALL 9 ASSETS & 6 LIABILITIES)
         ===================================================================== */}
      {editingBalanceSheet && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white font-satoshi">
                  Sync Indian Balance Sheet
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Changes sync two-way with your Profile Panel and recalculate all dashboard telemetry.
                </p>
              </div>
              <button
                onClick={() => setEditingBalanceSheet(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Assets Column */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono uppercase tracking-wider text-cyan-600 dark:text-cyan-400 font-bold">
                  Assets (₹ INR)
                </h4>
                {[
                  { k: 'cash', label: 'Liquid Cash & Savings' },
                  { k: 'emergencyFund', label: 'Emergency Corpus' },
                  { k: 'equity', label: 'Direct Indian/US Equity' },
                  { k: 'mutualFunds', label: 'Mutual Funds (SIP/Lumpsum)' },
                  { k: 'epfPpf', label: 'EPF / PPF / NPS' },
                  { k: 'realEstate', label: 'Real Estate Property' },
                  { k: 'gold', label: 'Gold / SGBs' },
                  { k: 'bonds', label: 'Fixed Deposits & Bonds' },
                  { k: 'crypto', label: 'Digital Assets / VDA' },
                ].map((f) => (
                  <div key={f.k} className="flex items-center justify-between gap-2">
                    <label className="text-xs text-slate-600 dark:text-slate-300">
                      {f.label}
                    </label>
                    <input
                      type="number"
                      value={(tempAssets as any)[f.k]}
                      onChange={(e) =>
                        setTempAssets({
                          ...tempAssets,
                          [f.k]: Number(e.target.value) || 0,
                        })
                      }
                      className="w-36 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-white/10 font-mono text-xs text-right text-slate-900 dark:text-white"
                    />
                  </div>
                ))}
              </div>

              {/* Liabilities Column */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono uppercase tracking-wider text-rose-500 font-bold">
                  Liabilities & Loans (₹ INR)
                </h4>
                {[
                  { k: 'homeLoan', label: 'Home Mortgage Loan' },
                  { k: 'businessLoan', label: 'Business / Working Cap Loan' },
                  { k: 'autoLoan', label: 'Auto / Vehicle Loan' },
                  { k: 'educationLoan', label: 'Education Loan' },
                  { k: 'personalLoan', label: 'Personal Unsecured Loan' },
                  { k: 'creditCard', label: 'Credit Card Outstanding' },
                ].map((f) => (
                  <div key={f.k} className="flex items-center justify-between gap-2">
                    <label className="text-xs text-slate-600 dark:text-slate-300">
                      {f.label}
                    </label>
                    <input
                      type="number"
                      value={(tempLiabilities as any)[f.k]}
                      onChange={(e) =>
                        setTempLiabilities({
                          ...tempLiabilities,
                          [f.k]: Number(e.target.value) || 0,
                        })
                      }
                      className="w-36 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-white/10 font-mono text-xs text-right text-slate-900 dark:text-white"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-white/10">
              <button
                onClick={() => setEditingBalanceSheet(false)}
                className="px-4 py-2 rounded-xl text-xs font-mono text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveBalanceSheet}
                className="px-5 py-2 rounded-xl text-xs font-mono font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 cursor-pointer"
              >
                Update Balance Sheet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 3: LOG GOAL CONTRIBUTION
         ===================================================================== */}
      {addingFundsGoalId && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-satoshi">
                Log Milestone Contribution
              </h3>
              <button
                onClick={() => setAddingFundsGoalId(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">
                Contribution Amount (₹)
              </label>
              <input
                type="number"
                placeholder="e.g. 25000"
                value={fundAmount}
                onChange={(e) => setFundAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-white/10 font-mono text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setAddingFundsGoalId(null)}
                className="px-3.5 py-2 rounded-xl text-xs font-mono text-slate-500"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAddGoalFunds(addingFundsGoalId)}
                className="px-4 py-2 rounded-xl text-xs font-mono font-semibold bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
              >
                Add Funds
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinancialDashboard;
