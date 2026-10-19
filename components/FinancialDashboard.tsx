import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip as RechartsTooltip,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, LineChart, Line, BarChart, Bar, ReferenceLine
} from 'recharts';
import { UserProfile, FinancialGoal } from '../types';
import { HistoricalTrendsChart } from './HistoricalTrendsChart';
import { formatIndianUnits, clampSafe, LIMITS } from '../utils/numberLimits';
import { 
  TrendingUp, Wallet, ShieldCheck, 
  PlusCircle, Plus, Calculator, BarChart3, Zap,
  Target, Home, GraduationCap, Plane, Heart, Briefcase,
  Sliders, Edit3, X, Sparkles, Flame, Activity, Layers, 
  ArrowUpRight, Percent, Check, SlidersHorizontal, ArrowRight,
  TrendingDown, FileText, ChevronRight, Rocket
} from 'lucide-react';

const formatINR = (val: number): string => {
  if (Math.abs(val) >= 10000000) {
    return `₹${(val / 10000000).toFixed(2)} Cr`;
  }
  if (Math.abs(val) >= 100000) {
    return `₹${(val / 100000).toFixed(1)} L`;
  }
  if (Math.abs(val) >= 1000) {
    return `₹${(val / 1000).toFixed(0)}k`;
  }
  return `₹${Math.round(val).toLocaleString('en-IN')}`;
};

interface ProfileInsight {
  id: string;
  type: 'compliance' | 'finance' | 'opportunity' | 'tax';
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

interface Props {
  profile: UserProfile;
  onLaunchTool: (toolId: string, data?: any) => void;
  onUpdateProfile: (profile: UserProfile) => void;
}

const FinancialDashboard: React.FC<Props> = ({ profile, onLaunchTool, onUpdateProfile }) => {
  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const [projectionHorizon, setProjectionHorizon] = useState<number>(10);
  const [selectedProjectionYear, setSelectedProjectionYear] = useState<number>(new Date().getFullYear() + 10);
  const [customGrowthRate, setCustomGrowthRate] = useState<number>(() => {
    return profile.riskAppetite === 'Aggressive' ? 14 : profile.riskAppetite === 'Moderate' ? 11 : 8;
  });
  const [adjustForInflation, setAdjustForInflation] = useState<boolean>(false);
  const [projectionViewMode, setProjectionViewMode] = useState<'breakdown' | 'scenarios' | 'cashflow'>('breakdown');

  // Safe defaults
  const monthlyIncome = typeof profile?.monthlyIncome === 'number' ? profile.monthlyIncome : (Number(profile?.monthlyIncome) || 0);
  const monthlyExpenses = typeof profile?.monthlyExpenses === 'number' ? profile.monthlyExpenses : (Number(profile?.monthlyExpenses) || 0);

  // Modal States
  const [showGoalContributionModal, setShowGoalContributionModal] = useState<FinancialGoal | null>(null);
  const [contributionAmount, setContributionAmount] = useState('');
  const [showIncomeExpenseModal, setShowIncomeExpenseModal] = useState<boolean>(false);
  const [editIncome, setEditIncome] = useState(monthlyIncome.toString());
  const [editExpenses, setEditExpenses] = useState(monthlyExpenses.toString());

  // Synchronize values when profile prop updates
  useEffect(() => {
    setEditIncome((profile?.monthlyIncome ?? 0).toString());
    setEditExpenses((profile?.monthlyExpenses ?? 0).toString());
  }, [profile?.monthlyIncome, profile?.monthlyExpenses]);

  // Handle saving income and expenses to profile
  const handleSaveIncomeExpenses = (e: React.FormEvent) => {
    e.preventDefault();
    const inc = parseFloat(editIncome);
    const exp = parseFloat(editExpenses);
    if (isNaN(inc) || isNaN(exp) || inc < 0 || exp < 0) return;

    onUpdateProfile({
      ...profile,
      monthlyIncome: inc,
      monthlyExpenses: exp,
    });
    setShowIncomeExpenseModal(false);
  };

  // Handle adding goal contribution
  const handleSaveGoalContribution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showGoalContributionModal) return;
    const addAmt = parseFloat(contributionAmount);
    if (isNaN(addAmt) || addAmt <= 0) return;

    const updatedGoals = (profile?.goals || []).map(g => {
      if (g.id === showGoalContributionModal.id) {
        return {
          ...g,
          currentAmount: (g.currentAmount || 0) + addAmt
        };
      }
      return g;
    });

    onUpdateProfile({
      ...profile,
      goals: updatedGoals
    });

    setContributionAmount('');
    setShowGoalContributionModal(null);
  };

  // --- CORE COMPUTED CALCULATIONS ---
  const assetData = useMemo(() => [
    { name: 'Cash', value: Number(profile?.assets?.cash) || 0, color: '#14b8a6' },
    { name: 'Equity', value: Number(profile?.assets?.equity) || 0, color: '#6366f1' },
    { name: 'Real Estate', value: Number(profile?.assets?.realEstate) || 0, color: '#f59e0b' },
    { name: 'Gold', value: Number(profile?.assets?.gold) || 0, color: '#eab308' },
    { name: 'Emergency', value: Number(profile?.assets?.emergencyFund) || 0, color: '#ec4899' },
    { name: 'Mutual Funds', value: Number(profile?.assets?.mutualFunds) || 0, color: '#8b5cf6' },
    { name: 'Bonds', value: Number(profile?.assets?.bonds) || 0, color: '#3b82f6' },
    { name: 'Crypto', value: Number(profile?.assets?.crypto) || 0, color: '#ef4444' },
    { name: 'EPF/PPF', value: Number(profile?.assets?.epf_ppf) || 0, color: '#10b981' },
  ].filter(item => item.value > 0), [profile?.assets]);

  const totalAssetsSum = useMemo(() => assetData.reduce((acc, curr) => acc + curr.value, 0), [assetData]);
  const totalLiabilities = useMemo(() => (Object.values(profile?.liabilities || {}) as (number | undefined)[]).reduce<number>((a, b) => a + (Number(b) || 0), 0), [profile?.liabilities]);
  const netWorth = useMemo(() => totalAssetsSum - totalLiabilities, [totalAssetsSum, totalLiabilities]);
  const savings = useMemo(() => monthlyIncome - monthlyExpenses, [monthlyIncome, monthlyExpenses]);
  const savingsRate = useMemo(() => monthlyIncome > 0 ? (savings / monthlyIncome) * 100 : 0, [savings, monthlyIncome]);

  // Financial Vitality Health Score
  const healthScore = useMemo(() => {
    let score = 0;
    if (savingsRate > 25) score += 40;
    else if (savingsRate > 15) score += 30;
    else if (savingsRate > 5) score += 15;

    const debtRatio = totalLiabilities / (totalAssetsSum || 1);
    if (debtRatio < 0.1) score += 30;
    else if (debtRatio < 0.25) score += 20;
    else if (debtRatio < 0.4) score += 10;

    const emergencyCoverage = (Number(profile?.assets?.emergencyFund) || 0) / (monthlyExpenses || 1);
    if (emergencyCoverage >= 6) score += 30;
    else if (emergencyCoverage >= 3) score += 20;
    else if (emergencyCoverage >= 1) score += 10;

    return Math.min(100, Math.max(0, score));
  }, [savingsRate, totalLiabilities, totalAssetsSum, profile?.assets?.emergencyFund, monthlyExpenses]);

  const health = useMemo(() => {
    if (healthScore >= 80) return { label: 'Optimal', color: 'text-emerald-500 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-[#141414]', border: 'border-emerald-200/50 dark:border-white/10', description: 'Strong surplus liquidity & low debt leverage.' };
    if (healthScore >= 50) return { label: 'Stable', color: 'text-brand-500 dark:text-brand-400', bg: 'bg-brand-50 dark:bg-[#141414]', border: 'border-brand-200/50 dark:border-white/10', description: 'Positive wealth velocity with moderate debt exposure.' };
    return { label: 'Vulnerable', color: 'text-rose-500 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-[#141414]', border: 'border-rose-200/50 dark:border-white/10', description: 'Tight liquidity margin or high leverage ratio.' };
  }, [healthScore]);

  // Goal progress calculation
  const goalProgressMap = useMemo(() => {
    const progressMap: Record<string, number> = {};
    (profile.goals || []).forEach((goal) => {
      const current = goal.currentAmount || 0;
      if (goal.targetAmount > 0) {
        progressMap[goal.id] = Math.min(100, Math.max(0, Math.round((current / goal.targetAmount) * 100)));
      } else {
        progressMap[goal.id] = 0;
      }
    });
    return progressMap;
  }, [profile.goals]);

  // Advanced Projections Engine
  const projectionData = useMemo(() => {
    const data: any[] = [];
    const p = Math.max(0, netWorth);
    const annualSavings = Math.max(0, savings * 12);
    const r = customGrowthRate / 100;
    const rCons = 0.08;
    const rAggr = 0.15;
    const inf = 0.06; // 6% baseline CPI inflation rate

    for (let i = 0; i <= projectionHorizon; i++) {
      const year = currentYear + i;
      const t = i;
      
      const invested = Math.round(p + annualSavings * t);
      
      let fv = p * Math.pow(1 + r, t);
      if (t > 0 && r > 0) fv += annualSavings * ((Math.pow(1 + r, t) - 1) / r);
      else if (t > 0 && r === 0) fv += annualSavings * t;
      const nominalWealth = Math.round(fv);

      const realWealth = Math.round(nominalWealth / Math.pow(1 + inf, t));
      const wealth = adjustForInflation ? realWealth : nominalWealth;
      const investedDisplay = adjustForInflation ? Math.round(invested / Math.pow(1 + inf, t)) : invested;
      const returnsEarned = Math.max(0, wealth - investedDisplay);

      let fvCons = p * Math.pow(1 + rCons, t);
      if (t > 0 && rCons > 0) fvCons += annualSavings * ((Math.pow(1 + rCons, t) - 1) / rCons);
      const conservativeWealth = Math.round(adjustForInflation ? fvCons / Math.pow(1 + inf, t) : fvCons);

      let fvAggr = p * Math.pow(1 + rAggr, t);
      if (t > 0 && rAggr > 0) fvAggr += annualSavings * ((Math.pow(1 + rAggr, t) - 1) / rAggr);
      const aggressiveWealth = Math.round(adjustForInflation ? fvAggr / Math.pow(1 + inf, t) : fvAggr);

      const prevNominalWealth = i === 0 ? p : (data[i - 1]?.nominalWealth ?? p);
      const annualCompoundYield = i === 0 ? 0 : Math.round((prevNominalWealth + annualSavings) * r);
      const monthlyPassiveIncome = Math.round((nominalWealth * 0.04) / 12);

      data.push({
        year: year.toString(),
        yearIndex: t,
        invested: investedDisplay,
        returns: returnsEarned,
        wealth,
        nominalWealth,
        realWealth,
        conservativeWealth,
        aggressiveWealth,
        annualSavings: Math.round(annualSavings),
        annualCompoundYield: adjustForInflation ? Math.round(annualCompoundYield / Math.pow(1 + inf, t)) : annualCompoundYield,
        monthlyPassiveIncome
      });
    }
    return data;
  }, [netWorth, savings, customGrowthRate, projectionHorizon, adjustForInflation, currentYear]);

  const selectedYearData = useMemo(() => {
    return projectionData.find(d => d.year === selectedProjectionYear.toString()) || projectionData[projectionData.length - 1];
  }, [projectionData, selectedProjectionYear]);

  const crorepatiMilestone = useMemo(() => {
    return projectionData.find(d => d.nominalWealth >= 10000000);
  }, [projectionData]);

  const fireCrossoverMilestone = useMemo(() => {
    return projectionData.find(d => d.monthlyPassiveIncome >= monthlyExpenses && monthlyExpenses > 0);
  }, [projectionData, monthlyExpenses]);

  // Profile Insights
  const insights = useMemo<ProfileInsight[]>(() => {
    const list: ProfileInsight[] = [];
    const annualIncome = monthlyIncome * 12;

    if (annualIncome > 700000 && annualIncome < 1500000) {
      list.push({
        id: 'i1',
        type: 'tax',
        title: 'New Tax Regime Optimum',
        description: 'Your income slab benefits significantly from revised Section 115BAC tax brackets and higher rebate provisions.',
        icon: <ShieldCheck size={16} />,
        color: 'text-rose-500 bg-rose-500/10 border-rose-500/20'
      });
    }

    if (savings > (monthlyIncome * 0.35)) {
      list.push({
        id: 'i2',
        type: 'finance',
        title: 'High Surplus Allocation',
        description: 'Healthy surplus margin of 35%+. Channel excess liquidity into equity index SIPs or capital assets.',
        icon: <TrendingUp size={16} />,
        color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20'
      });
    }

    const monthsCoverage = (Number(profile?.assets?.emergencyFund) || 0) / (monthlyExpenses || 1);
    if (monthsCoverage < 6) {
      list.push({
        id: 'i3',
        type: 'opportunity',
        title: 'Emergency Reserve Target',
        description: `Current liquid emergency reserves cover ${monthsCoverage.toFixed(1)} months. Target 6 months for complete safety.`,
        icon: <Zap size={16} />,
        color: 'text-amber-500 bg-amber-500/10 border-amber-500/20'
      });
    }

    return list;
  }, [monthlyIncome, monthlyExpenses, profile?.assets?.emergencyFund, savings]);

  const getGoalIcon = (category: string) => {
    switch (category) {
      case 'House': return <Home size={18} />;
      case 'Education': return <GraduationCap size={18} />;
      case 'Retirement': return <Briefcase size={18} />;
      case 'Travel': return <Plane size={18} />;
      default: return <Heart size={18} />;
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-4 sm:space-y-6 md:space-y-8 animate-fade-in pb-24 px-1 sm:px-4 md:px-6 pt-1 sm:pt-3 overflow-x-hidden box-border">
      
      {/* 1. EXECUTIVE ACTION & STATUS BAR */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#0a0a0a] p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] shadow-xs w-full min-w-0 overflow-hidden">
        <div className="flex items-start sm:items-center gap-3 w-full sm:w-auto flex-1 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold shrink-0">
            <BarChart3 size={18} />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xs sm:text-base font-display font-black text-slate-900 dark:text-white uppercase tracking-wider leading-tight break-words sm:truncate">
              Financial Dashboard & Analytics
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400 font-medium leading-snug mt-0.5 break-words sm:truncate">
              Real-time wealth tracking, liquidity metrics & compound roadmap
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowIncomeExpenseModal(true)}
          className="h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#141414] dark:hover:bg-[#1f1f1f] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-neutral-200 text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto active:scale-98 shrink-0"
        >
          <Edit3 size={14} className="text-brand-500" />
          <span>Adjust Monthly Flow</span>
        </button>
      </div>

      {/* 2. HERO BENTO GRID: Financial Vitality Score & Quick Reconciliations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 w-full min-w-0">
        
        {/* Vitality Score Card (8 Columns) */}
        <div className="lg:col-span-8 bg-white dark:bg-[#0a0a0a] rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 dark:border-white/[0.08] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-5 sm:gap-6 relative overflow-hidden min-w-0">
          <div className="absolute top-0 left-0 w-80 h-80 bg-brand-500/5 dark:bg-white/[0.02] rounded-full -ml-40 -mt-40 blur-3xl pointer-events-none" />
          
          <div className="flex-1 space-y-3.5 relative z-10 text-center sm:text-left w-full min-w-0">
            <div className="inline-flex flex-wrap items-center justify-center sm:justify-start gap-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-neutral-400 font-mono">
              <ShieldCheck size={14} className="text-emerald-500 shrink-0" />
              <span>Statutory Health Framework</span>
              <span aria-hidden="true">·</span>
              <span className={`font-bold ${health.color}`}>{health.label}</span>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-display font-black text-slate-900 dark:text-white tracking-tight">
                Financial Vitality Score
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-neutral-300 mt-1 max-w-md mx-auto sm:mx-0 font-normal leading-relaxed">
                {health.description}
              </p>
            </div>
            
            {/* Contributor indicators */}
            <div className="grid grid-cols-2 gap-2 sm:gap-3 pt-1 w-full min-w-0">
              <div className="p-2.5 sm:p-3 rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200/80 dark:border-white/[0.08] text-left min-w-0 overflow-hidden">
                <span className="text-[9px] sm:text-[10px] font-mono uppercase text-slate-400 dark:text-neutral-500 block leading-tight">
                  Savings Ratio
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-1 block leading-snug break-words">
                  {savingsRate.toFixed(0)}% of monthly revenue
                </span>
              </div>
              <div className="p-2.5 sm:p-3 rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200/80 dark:border-white/[0.08] text-left min-w-0 overflow-hidden">
                <span className="text-[9px] sm:text-[10px] font-mono uppercase text-slate-400 dark:text-neutral-500 block leading-tight">
                  Debt-to-Asset Leverage
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-1 block leading-snug break-words">
                  {((totalLiabilities / (totalAssetsSum || 1)) * 100).toFixed(0)}% debt ratio
                </span>
              </div>
            </div>
          </div>

          {/* Radial Circular Progress Score */}
          <div className="relative shrink-0 flex items-center justify-center z-10 bg-slate-50 dark:bg-[#141414] p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200/80 dark:border-white/[0.08]">
            <svg className="w-32 h-32 sm:w-36 sm:h-36 transform -rotate-90">
              <circle 
                cx="64" 
                cy="64" 
                r="52" 
                className="stroke-slate-200 dark:stroke-white/10" 
                strokeWidth="9" 
                fill="transparent" 
              />
              <circle 
                cx="64" 
                cy="64" 
                r="52" 
                className={`stroke-current ${healthScore >= 80 ? 'text-emerald-500' : healthScore >= 50 ? 'text-brand-500' : 'text-rose-500'}`} 
                strokeWidth="9" 
                fill="transparent" 
                strokeDasharray={2 * Math.PI * 52} 
                strokeDashoffset={2 * Math.PI * 52 * (1 - healthScore / 100)} 
                strokeLinecap="round" 
                style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.16, 1, 0.3, 1)' }}
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-3xl sm:text-4xl font-mono font-black text-slate-900 dark:text-white leading-none tracking-tight">
                {healthScore}
              </span>
              <span className="text-[10px] block font-mono font-bold text-slate-500 dark:text-neutral-400 uppercase tracking-widest mt-1">
                Vitality
              </span>
            </div>
          </div>
        </div>

        {/* Quick Advisor Actions (4 Columns) */}
        <div className="lg:col-span-4 bg-[#0a0a0a] text-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-white/[0.08] shadow-xl flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs text-amber-400 font-mono">
              <Zap size={13} className="text-amber-400" />
              <span>Interactive Utilities</span>
            </div>
            <h3 className="text-lg font-display font-bold text-white tracking-tight leading-snug">
              Financial Reconciliations
            </h3>
            <p className="text-xs text-neutral-300 leading-relaxed font-normal">
              Quick launch specialized calculators and statutory tax optimizers.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-5">
            <button 
              onClick={() => onLaunchTool('income_tax_estimator')} 
              className="h-14 sm:h-16 flex flex-col items-center justify-center p-2 rounded-xl bg-[#141414] hover:bg-[#1f1f1f] active:bg-[#262626] border border-white/[0.08] text-center transition-all cursor-pointer group"
            >
              <Calculator size={18} className="text-brand-400 group-hover:scale-110 transition-transform mb-1" />
              <span className="text-[10px] font-bold text-neutral-200">Tax Matrix</span>
            </button>

            <button 
              onClick={() => onLaunchTool('tax_minimizer')} 
              className="h-14 sm:h-16 flex flex-col items-center justify-center p-2 rounded-xl bg-[#141414] hover:bg-[#1f1f1f] active:bg-[#262626] border border-white/[0.08] text-center transition-all cursor-pointer group"
            >
              <ShieldCheck size={18} className="text-emerald-400 group-hover:scale-110 transition-transform mb-1" />
              <span className="text-[10px] font-bold text-neutral-200">Tax Minimizer</span>
            </button>

            <button 
              onClick={() => onLaunchTool('hra_calculator')} 
              className="h-14 sm:h-16 flex flex-col items-center justify-center p-2 rounded-xl bg-[#141414] hover:bg-[#1f1f1f] active:bg-[#262626] border border-white/[0.08] text-center transition-all cursor-pointer group"
            >
              <Home size={18} className="text-amber-400 group-hover:scale-110 transition-transform mb-1" />
              <span className="text-[10px] font-bold text-neutral-200">HRA Exemption</span>
            </button>

            <button 
              onClick={() => onLaunchTool('startup_runway')} 
              className="h-14 sm:h-16 flex flex-col items-center justify-center p-2 rounded-xl bg-[#141414] hover:bg-[#1f1f1f] active:bg-[#262626] border border-white/[0.08] text-center transition-all cursor-pointer group"
            >
              <Rocket size={18} className="text-sky-400 group-hover:scale-110 transition-transform mb-1" />
              <span className="text-[10px] font-bold text-neutral-200">Runway Planner</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. CORE FINANCIAL STATS ROW (1 col mobile, 2x2 tablet, 4-col executive ribbon desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {/* Net Worth Card */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.015 }}
          transition={{ type: "spring", stiffness: 350, damping: 25 }}
          className="bg-white dark:bg-neutral-900 p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-neutral-800 shadow-xs relative overflow-hidden transition-colors min-w-0"
        >
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Wallet size={20} />
            </div>
            <span className="text-[11px] font-mono text-slate-500 dark:text-neutral-400">
              Solvency Ratio
            </span>
          </div>

          <div className="mt-4 min-w-0">
            <span className="text-[10px] font-mono uppercase text-slate-500 dark:text-neutral-400 tracking-wider">
              Net Solvency Value
            </span>
            <div className="text-2xl sm:text-3xl font-mono tabular-nums font-black text-slate-900 dark:text-white mt-0.5 break-words">
              {formatINR(netWorth)}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-neutral-800 flex items-center justify-between text-xs font-mono tabular-nums text-slate-600 dark:text-neutral-400">
            <span>Assets: {formatINR(totalAssetsSum)}</span>
            <span className="text-rose-600 dark:text-rose-400">Debt: {formatINR(totalLiabilities)}</span>
          </div>
        </motion.div>

        {/* Monthly Flow Card */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.015 }}
          transition={{ type: "spring", stiffness: 350, damping: 25 }}
          className="bg-white dark:bg-neutral-900 p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-neutral-800 shadow-xs relative overflow-hidden transition-colors min-w-0"
        >
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <TrendingUp size={20} />
            </div>
            <button 
              onClick={() => setShowIncomeExpenseModal(true)}
              className="min-h-[32px] px-2 -mr-2 text-[11px] font-semibold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
            >
              Edit Flow
            </button>
          </div>

          <div className="mt-4 min-w-0">
            <span className="text-[10px] font-mono uppercase text-slate-500 dark:text-neutral-400 tracking-wider">
              Monthly Surplus
            </span>
            <div className="text-2xl sm:text-3xl font-mono tabular-nums font-black text-slate-900 dark:text-white mt-0.5 break-words">
              {formatINR(savings)}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-neutral-800 flex items-center justify-between text-xs font-mono tabular-nums text-slate-600 dark:text-neutral-400">
            <span>Inflow: {formatINR(monthlyIncome)}</span>
            <span>Outflow: {formatINR(monthlyExpenses)}</span>
          </div>
        </motion.div>

        {/* Liquidity & Emergency Runway Card */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.015 }}
          transition={{ type: "spring", stiffness: 350, damping: 25 }}
          className="bg-white dark:bg-neutral-900 p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-neutral-800 shadow-xs relative overflow-hidden transition-colors min-w-0"
        >
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
              <ShieldCheck size={20} />
            </div>
            <span className="text-[11px] font-mono text-slate-500 dark:text-neutral-400">
              Liquidity Cushion
            </span>
          </div>

          <div className="mt-4 min-w-0">
            <span className="text-[10px] font-mono uppercase text-slate-500 dark:text-neutral-400 tracking-wider">
              Emergency Reserve
            </span>
            <div className="text-2xl sm:text-3xl font-mono tabular-nums font-black text-slate-900 dark:text-white mt-0.5 break-words">
              {((Number(profile?.assets?.emergencyFund) || 0) / (monthlyExpenses || 1)).toFixed(1)} Mo
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-neutral-800 flex items-center justify-between text-xs font-mono tabular-nums text-slate-600 dark:text-neutral-400">
            <span>Fund: {formatINR(Number(profile?.assets?.emergencyFund) || 0)}</span>
            <span className="text-teal-600 dark:text-teal-400">Target: 6.0 Mo</span>
          </div>
        </motion.div>

        {/* Milestones Card */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.015 }}
          transition={{ type: "spring", stiffness: 350, damping: 25 }}
          className="bg-white dark:bg-neutral-900 p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-neutral-800 shadow-xs relative overflow-hidden transition-colors min-w-0"
        >
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Target size={20} />
            </div>
            <span className="text-[11px] font-mono text-slate-500 dark:text-neutral-400">
              {profile.riskAppetite} Risk
            </span>
          </div>

          <div className="mt-4 min-w-0">
            <span className="text-[10px] font-mono uppercase text-slate-500 dark:text-neutral-400 tracking-wider">
              Active Goals
            </span>
            <div className="text-2xl sm:text-3xl font-mono tabular-nums font-black text-slate-900 dark:text-white mt-0.5">
              {(profile.goals || []).length} Milestones
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-neutral-800 flex items-center justify-between text-xs font-semibold">
            <button onClick={() => onLaunchTool('goal_wizard')} className="text-brand-600 dark:text-brand-400 hover:underline cursor-pointer">
              + Add Goal
            </button>
            <button onClick={() => onLaunchTool('sip_planner')} className="text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white cursor-pointer">
              SIP Planner
            </button>
          </div>
        </motion.div>
      </div>

      {/* 4. ADVISORY PROFILE INSIGHTS */}
      {insights.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400 flex items-center gap-1.5">
              <Zap size={13} className="text-amber-500" />
              Strategic Optimization Findings
            </h2>
            <span className="text-xs text-slate-400 dark:text-neutral-500 font-mono">
              {insights.length} Actionable Notes
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {insights.map((insight, idx) => (
              <motion.div 
                key={insight.id}
                initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ delay: idx * 0.05, type: "spring", stiffness: 320, damping: 28 }}
                className="bg-white dark:bg-neutral-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-xs space-y-2.5 apple-card"
              >
                <div className="flex items-center gap-3 relative z-10">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${insight.color}`}>
                    {insight.icon}
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono uppercase text-slate-400 dark:text-neutral-500 block">
                      {insight.type}
                    </span>
                    <h3 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm leading-tight truncate">
                      {insight.title}
                    </h3>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed font-normal relative z-10">
                  {insight.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* 5. HISTORICAL CASHFLOW & BALANCE SHEET LEDGER */}
      <HistoricalTrendsChart profile={profile} onUpdateProfile={onUpdateProfile} />

      {/* 6. GOAL PROGRESS & CAPITALIZATION MILESTONES */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400 flex items-center gap-1.5">
            <Target size={14} className="text-brand-500" />
            Goal Capitalizations
          </h2>
          <button 
            onClick={() => onLaunchTool('goal_wizard')}
            className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
          >
            + Create Goal
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(profile.goals || []).map(goal => {
            const progress = goalProgressMap[goal.id] || 0;
            const currentVal = goal.currentAmount || 0;

            return (
              <div 
                key={goal.id} 
                className="bg-white dark:bg-neutral-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-xs space-y-3 flex flex-col justify-between apple-card"
              >
                <div className="flex items-center justify-between gap-2 relative z-10">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-neutral-800 flex items-center justify-center text-slate-700 dark:text-neutral-300 shrink-0">
                      {getGoalIcon(goal.category)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight truncate">
                        {goal.name}
                      </h3>
                      <span className="text-[10px] font-mono text-slate-400 dark:text-neutral-500 uppercase">
                        {goal.category}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 dark:text-neutral-400 px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-neutral-800 shrink-0">
                    {new Date(goal.targetDate).getFullYear()}
                  </span>
                </div>

                <div className="space-y-2 relative z-10">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="text-slate-500 dark:text-neutral-400">Progress</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      ₹{(currentVal / 100000).toFixed(1)}L <span className="text-slate-400 font-normal">/ ₹{(goal.targetAmount / 100000).toFixed(0)}L</span>
                    </span>
                  </div>

                  <div className="w-full h-2 bg-slate-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ type: "spring", stiffness: 90, damping: 18 }}
                      className={`h-full rounded-full ${progress >= 70 ? 'bg-emerald-500' : progress >= 40 ? 'bg-brand-500' : 'bg-amber-500'}`}
                    />
                  </div>

                  <div className="flex justify-between text-[10px] font-mono text-slate-500 dark:text-neutral-400">
                    <span>{progress}% Achieved</span>
                    <span>₹{Math.max(0, Math.round((goal.targetAmount - currentVal) / 100000))}L remaining</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setShowGoalContributionModal(goal);
                    setContributionAmount('');
                  }}
                  className="h-10 w-full rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-neutral-800 dark:hover:bg-neutral-750 text-slate-800 dark:text-neutral-200 border border-slate-200 dark:border-neutral-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 relative z-10"
                >
                  <Plus size={14} />
                  <span>Log Contribution</span>
                </button>
              </div>
            );
          })}

          <button 
            onClick={() => onLaunchTool('goal_wizard')}
            className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-slate-200 dark:border-neutral-800 hover:border-brand-500 dark:hover:border-brand-500/50 transition-all text-slate-500 dark:text-neutral-400 hover:text-brand-600 dark:hover:text-brand-400 cursor-pointer min-h-[160px] bg-slate-50/50 dark:bg-neutral-900/50 apple-card"
          >
            <PlusCircle size={28} className="mb-2 text-slate-400 dark:text-neutral-500" />
            <span className="text-xs font-bold uppercase tracking-wider">Set New Financial Goal</span>
            <span className="text-[11px] text-slate-400 dark:text-neutral-500 mt-1">Retirement, Home, Travel or Fund</span>
          </button>
        </div>
      </div>

      {/* 7. ASSET DISTRIBUTION & CASH FLOW RATIO */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Asset Distribution Card */}
        <div className="bg-white dark:bg-neutral-900 p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-neutral-800 shadow-xs space-y-4 apple-card">
          <div className="relative z-10">
            <h3 className="text-base font-display font-bold text-slate-900 dark:text-white uppercase tracking-tight">
              Asset Allocation Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400 font-medium">
              Portfolio distribution across liquid, equity, and physical capital
            </p>
          </div>

          <div className="h-56 sm:h-64 relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={assetData} 
                  cx="50%" 
                  cy="50%" 
                  innerRadius={55} 
                  outerRadius={85} 
                  paddingAngle={3} 
                  dataKey="value"
                >
                  {assetData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', fontSize: '11px' }} 
                  formatter={(val: number) => [`₹${val.toLocaleString('en-IN')}`, 'Value']}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Asset list chips for mobile readability */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-neutral-800 relative z-10">
            {assetData.slice(0, 6).map(asset => (
              <div key={asset.name} className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-neutral-400">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: asset.color }} />
                <span className="truncate">{asset.name}:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-neutral-200">{formatINR(asset.value)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Cash Flow Ratio Card */}
        <div className="bg-white dark:bg-neutral-900 p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-neutral-800 shadow-xs flex flex-col justify-between space-y-4 apple-card">
          <div className="space-y-1.5 relative z-10">
            <h3 className="text-base font-display font-bold text-slate-900 dark:text-white uppercase tracking-tight">
              Inflow vs Outflow Efficiency
            </h3>
            <p className="text-xs text-slate-600 dark:text-neutral-300 font-normal leading-relaxed">
              Out of ₹{monthlyIncome.toLocaleString()} monthly revenue, ₹{monthlyExpenses.toLocaleString()} goes to living expenses, retaining a net surplus of ₹{savings.toLocaleString()} ({savingsRate.toFixed(0)}%).
            </p>
          </div>

          <div className="space-y-4 pt-2 relative z-10">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-neutral-400 mb-1.5">
                <span>Expenses ({((monthlyExpenses / (monthlyIncome || 1)) * 100).toFixed(0)}%)</span>
                <span>Surplus ({savingsRate.toFixed(0)}%)</span>
              </div>
              <div className="w-full h-3.5 bg-slate-100 dark:bg-neutral-800 rounded-full overflow-hidden flex">
                <div className="h-full bg-rose-500 transition-all duration-500" style={{ width: `${Math.min(100, (monthlyExpenses / (monthlyIncome || 1)) * 100)}%` }} />
                <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${Math.max(0, savingsRate)}%` }} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200/80 dark:border-white/[0.08] text-xs font-mono">
              <div>
                <span className="text-[10px] text-slate-400 dark:text-neutral-500 uppercase block">Total Expenses</span>
                <span className="text-sm font-bold text-rose-600 dark:text-rose-400">₹{monthlyExpenses.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 dark:text-neutral-500 uppercase block">Monthly Surplus</span>
                <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">₹{savings.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 8. COMPOUND TRAJECTORY & FIRE SIMULATION ENGINE */}
      <div className="bg-white dark:bg-[#0a0a0a] p-4 sm:p-7 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-white/[0.08] shadow-xs space-y-5 sm:space-y-6 apple-card min-w-0 overflow-hidden">
        {/* Top Header & Inspected Year Card */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/[0.08] relative z-10 min-w-0">
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex items-center gap-2 text-xs text-brand-600 dark:text-brand-400 font-mono">
              <Sparkles size={13} className="shrink-0" />
              <span className="truncate">Multi-Trajectory Compound Simulation</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-black text-slate-900 dark:text-white tracking-tight">
              Financial Freedom Trajectory
            </h2>
            <p className="text-xs text-slate-500 dark:text-neutral-400 font-medium">
              Autonomous compound interest projection with 4% Safe Withdrawal Rate (SWR) modeling.
            </p>
          </div>

          {/* Inspected Target Card */}
          <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200/80 dark:border-white/[0.08] shrink-0 w-full sm:w-auto min-w-0 sm:min-w-[220px]">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 dark:text-neutral-500 uppercase">
              <span>Inspecting Year {selectedProjectionYear}</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">+{selectedYearData.yearIndex} Yrs</span>
            </div>
            <div className="text-2xl sm:text-3xl font-mono font-black text-brand-600 dark:text-brand-400 mt-0.5">
              {formatINR(selectedYearData.wealth)}
            </div>
            <div className="flex items-center justify-between text-xs font-mono text-slate-600 dark:text-neutral-400 mt-2 pt-2 border-t border-slate-200 dark:border-white/[0.08]">
              <span>4% SWR Cashflow:</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">{formatINR(selectedYearData.monthlyPassiveIncome)}/mo</span>
            </div>
          </div>
        </div>

        {/* Responsive Controls Toolbar */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-between gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200/80 dark:border-white/[0.08] relative z-10 w-full min-w-0">
          {/* Segmented View Mode Tabs with Apple Fluid Spring Pill */}
          <div className="relative grid grid-cols-3 sm:flex items-center bg-slate-200/70 dark:bg-[#0a0a0a] p-1 rounded-xl border border-transparent dark:border-white/[0.06] w-full sm:w-auto min-w-0">
            {(['breakdown', 'scenarios', 'cashflow'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => setProjectionViewMode(mode)}
                className={`relative z-10 px-2 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors duration-200 cursor-pointer flex items-center justify-center gap-1 sm:gap-1.5 min-w-0 ${
                  projectionViewMode === mode
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {projectionViewMode === mode && (
                  <motion.div
                    layoutId="projectionModePill"
                    className="absolute inset-0 bg-white dark:bg-[#1f1f1f] rounded-lg shadow-xs"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                  />
                )}
                <span className="relative z-10 flex items-center justify-center gap-1 sm:gap-1.5 min-w-0 truncate">
                  {mode === 'breakdown' && <><Layers size={12} className="text-teal-500 shrink-0" /><span className="truncate">Breakdown</span></>}
                  {mode === 'scenarios' && <><Activity size={12} className="text-brand-500 shrink-0" /><span className="truncate">Scenarios</span></>}
                  {mode === 'cashflow' && <><BarChart3 size={12} className="text-indigo-500 shrink-0" /><span className="truncate">Velocity</span></>}
                </span>
              </button>
            ))}
          </div>

          {/* Time Horizon Selector & Inflation Toggle */}
          <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto min-w-0">
            <div className="relative flex items-center bg-slate-200/70 dark:bg-[#0a0a0a] p-1 rounded-xl border border-transparent dark:border-white/[0.06] shrink-0">
              {[5, 10, 15, 20].map((horizon) => (
                <button
                  key={horizon}
                  onClick={() => {
                    setProjectionHorizon(horizon);
                    setSelectedProjectionYear(currentYear + horizon);
                  }}
                  className={`relative z-10 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-mono font-bold transition-colors duration-200 cursor-pointer ${
                    projectionHorizon === horizon
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
                  }`}
                >
                  {projectionHorizon === horizon && (
                    <motion.div
                      layoutId="horizonPill"
                      className="absolute inset-0 bg-white dark:bg-[#1f1f1f] rounded-lg shadow-xs"
                      transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    />
                  )}
                  <span className="relative z-10">{horizon}Y</span>
                </button>
              ))}
            </div>

            <button
              onClick={() => setAdjustForInflation(!adjustForInflation)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-all border flex items-center gap-1.5 cursor-pointer shrink-0 ${
                adjustForInflation 
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400' 
                  : 'bg-white dark:bg-[#0a0a0a] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-neutral-400'
              }`}
              title="Toggle between Nominal Value and Inflation-Adjusted (6% CPI)"
            >
              <Flame size={13} className={adjustForInflation ? "text-amber-500 shrink-0" : "text-slate-400 shrink-0"} />
              <span className="whitespace-nowrap">{adjustForInflation ? 'Real (-6%)' : 'Nominal'}</span>
            </button>
          </div>
        </div>

        {/* Dynamic CAGR Slider & Preset Strategy Buttons */}
        <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200/80 dark:border-white/[0.08] space-y-3 relative z-10 w-full min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center justify-between sm:justify-start gap-2">
              <div className="flex items-center gap-2">
                <Sliders size={14} className="text-brand-500 shrink-0" />
                <span className="text-xs font-mono font-bold text-slate-700 dark:text-neutral-300 uppercase tracking-wider">
                  Compounding Yield:
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-brand-600 dark:text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-lg border border-brand-500/20">
                {customGrowthRate}% p.a.
              </span>
            </div>

            <div className="grid grid-cols-3 sm:flex items-center gap-1.5 w-full sm:w-auto">
              {[
                { rate: 8, label: '8% FD/Debt', activeBg: 'bg-indigo-600' },
                { rate: 12, label: '12% Nifty', activeBg: 'bg-teal-600' },
                { rate: 15, label: '15% Alpha', activeBg: 'bg-emerald-600' },
              ].map((preset) => (
                <button
                  key={preset.rate}
                  onClick={() => setCustomGrowthRate(preset.rate)}
                  className={`relative z-10 px-2 sm:px-2.5 py-1.5 sm:py-1 rounded-lg text-[10px] font-bold uppercase transition-colors cursor-pointer text-center justify-center flex items-center ${
                    customGrowthRate === preset.rate
                      ? 'text-white'
                      : 'bg-white dark:bg-[#0a0a0a] text-slate-600 dark:text-neutral-400 border border-slate-200 dark:border-white/[0.08]'
                  }`}
                >
                  {customGrowthRate === preset.rate && (
                    <motion.div
                      layoutId="dashboardYieldPresetPill"
                      className={`absolute inset-0 rounded-lg ${preset.activeBg} shadow-xs -z-10`}
                      transition={{ type: "spring", stiffness: 450, damping: 32 }}
                    />
                  )}
                  <span className="truncate">{preset.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono text-slate-400 shrink-0">4%</span>
            <input 
              type="range" 
              min={4} 
              max={22} 
              step={0.5} 
              value={customGrowthRate} 
              onChange={(e) => setCustomGrowthRate(parseFloat(e.target.value))}
              className="flex-1 h-2 bg-slate-200 dark:bg-[#1f1f1f] rounded-lg appearance-none cursor-pointer accent-brand-500"
            />
            <span className="text-[10px] font-mono text-slate-400 shrink-0">22%</span>
          </div>
        </div>

        {/* Recharts Canvas */}
        <div className="h-64 sm:h-80 md:h-96 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            {projectionViewMode === 'breakdown' ? (
              <AreaChart 
                data={projectionData} 
                margin={{ top: 15, right: 8, left: 0, bottom: 0 }}
                onClick={(e: any) => {
                  if (e && e.activeLabel) setSelectedProjectionYear(parseInt(e.activeLabel));
                }}
                className="cursor-pointer"
              >
                <defs>
                  <linearGradient id="wealthTealGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.6}/>
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.05}/>
                  </linearGradient>
                  <linearGradient id="investedSlateGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.05}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.15)" />
                <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 10, fontWeight: 500 }}
                  tickFormatter={(v) => formatINR(v)}
                  width={54}
                />
                <ReferenceLine 
                  x={selectedProjectionYear.toString()} 
                  stroke="#0ea5e9" 
                  strokeWidth={2} 
                  strokeDasharray="3 3" 
                />
                {projectionData.some(d => d.wealth >= 10000000) && (
                  <ReferenceLine 
                    y={10000000} 
                    stroke="#f59e0b" 
                    strokeDasharray="4 4" 
                    label={{ value: '₹1 Cr Club', position: 'top', fill: '#f59e0b', fontSize: 10, fontWeight: 700 }} 
                  />
                )}
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '14px' }} 
                  formatter={(val: number, name: string) => [
                    formatINR(val),
                    name === 'invested' ? 'Invested Capital' : name === 'returns' ? 'Compounded Gains' : 'Total Net Worth'
                  ]}
                />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  wrapperStyle={{ fontSize: '11px', fontWeight: 600, paddingBottom: '8px' }} 
                />
                <Area type="monotone" stackId="1" dataKey="invested" name="Invested Capital" stroke="#6366f1" strokeWidth={2} fill="url(#investedSlateGrad)" />
                <Area type="monotone" stackId="1" dataKey="returns" name="Compounded Gains" stroke="#14b8a6" strokeWidth={2} fill="url(#wealthTealGrad)" />
              </AreaChart>
            ) : projectionViewMode === 'scenarios' ? (
              <LineChart 
                data={projectionData} 
                margin={{ top: 15, right: 8, left: 0, bottom: 0 }}
                onClick={(e: any) => {
                  if (e && e.activeLabel) setSelectedProjectionYear(parseInt(e.activeLabel));
                }}
                className="cursor-pointer"
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.15)" />
                <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 10, fontWeight: 500 }}
                  tickFormatter={(v) => formatINR(v)}
                  width={54}
                />
                <ReferenceLine 
                  x={selectedProjectionYear.toString()} 
                  stroke="#0ea5e9" 
                  strokeWidth={2} 
                  strokeDasharray="3 3" 
                />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '14px' }} 
                  formatter={(val: number, name: string) => [
                    formatINR(val),
                    name === 'conservativeWealth' ? 'Conservative (8%)' : name === 'aggressiveWealth' ? 'Aggressive Alpha (15%)' : `Target (${customGrowthRate}%)`
                  ]}
                />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  wrapperStyle={{ fontSize: '11px', fontWeight: 600, paddingBottom: '8px' }} 
                />
                <Line type="monotone" dataKey="conservativeWealth" name="Conservative (8%)" stroke="#94a3b8" strokeWidth={2} strokeDasharray="3 3" dot={{ r: 2 }} />
                <Line type="monotone" dataKey="wealth" name={`Target (${customGrowthRate}%)`} stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981' }} />
                <Line type="monotone" dataKey="aggressiveWealth" name="Aggressive Alpha (15%)" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 2 }} />
              </LineChart>
            ) : (
              <BarChart 
                data={projectionData} 
                margin={{ top: 15, right: 8, left: 0, bottom: 0 }}
                onClick={(e: any) => {
                  if (e && e.activeLabel) setSelectedProjectionYear(parseInt(e.activeLabel));
                }}
                className="cursor-pointer"
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.15)" />
                <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 10, fontWeight: 500 }}
                  tickFormatter={(v) => formatINR(v)}
                  width={54}
                />
                <ReferenceLine 
                  x={selectedProjectionYear.toString()} 
                  stroke="#0ea5e9" 
                  strokeWidth={2} 
                  strokeDasharray="3 3" 
                />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '14px' }} 
                  formatter={(val: number, name: string) => [
                    formatINR(val),
                    name === 'annualSavings' ? 'Annual Inflow (Savings)' : 'Annual Compound Interest'
                  ]}
                />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  wrapperStyle={{ fontSize: '11px', fontWeight: 600, paddingBottom: '8px' }} 
                />
                <Bar dataKey="annualSavings" name="Annual Inflow (Savings)" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="annualCompoundYield" name="Annual Compound Interest" fill="#14b8a6" radius={[4, 4, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* 4 Strategic KPI Cards - 2x2 Grid on Mobile, 4 Columns on Desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 pt-1">
          <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200/80 dark:border-white/[0.08] space-y-1">
            <span className="text-[10px] font-mono uppercase text-slate-400 dark:text-neutral-500 block truncate">
              Compounding Share
            </span>
            <div className="text-base sm:text-xl font-mono font-black text-slate-900 dark:text-white">
              {((selectedYearData.returns / (selectedYearData.wealth || 1)) * 100).toFixed(0)}%
            </div>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400 font-medium truncate">
              {formatINR(selectedYearData.returns)} interest
            </p>
          </div>

          <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200/80 dark:border-white/[0.08] space-y-1">
            <span className="text-[10px] font-mono uppercase text-slate-400 dark:text-neutral-500 block truncate">
              Wealth Multiplier
            </span>
            <div className="text-base sm:text-xl font-mono font-black text-slate-900 dark:text-white">
              {(selectedYearData.wealth / (selectedYearData.invested || 1)).toFixed(1)}x
            </div>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400 font-medium truncate">
              On capital invested
            </p>
          </div>

          <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200/80 dark:border-white/[0.08] space-y-1">
            <span className="text-[10px] font-mono uppercase text-slate-400 dark:text-neutral-500 block truncate">
              Rule of 72 Doubling
            </span>
            <div className="text-base sm:text-xl font-mono font-black text-slate-900 dark:text-white">
              {(72 / (customGrowthRate || 1)).toFixed(1)} Yrs
            </div>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400 font-medium truncate">
              Doubling velocity
            </p>
          </div>

          <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200/80 dark:border-white/[0.08] space-y-1">
            <span className="text-[10px] font-mono uppercase text-slate-400 dark:text-neutral-500 block truncate">
              FIRE Freedom Year
            </span>
            <div className="text-base sm:text-xl font-mono font-black text-slate-900 dark:text-white">
              {fireCrossoverMilestone ? `Year ${fireCrossoverMilestone.year}` : `> ${currentYear + projectionHorizon}`}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400 font-medium truncate">
              {fireCrossoverMilestone ? 'Passive covers burn' : 'Requires higher savings'}
            </p>
          </div>
        </div>
      </div>

      {/* 9. EDIT INCOME & EXPENSE MODAL */}
      {showIncomeExpenseModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-2xl sm:rounded-3xl p-5 sm:p-6 max-w-sm w-full shadow-2xl space-y-4 animate-scale-in relative">
            <button 
              onClick={() => setShowIncomeExpenseModal(false)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 cursor-pointer"
            >
              <X size={18} />
            </button>

            <div>
              <h3 className="text-base font-display font-bold text-slate-900 dark:text-white uppercase tracking-tight">
                Adjust Monthly Flow
              </h3>
              <p className="text-xs text-slate-500 dark:text-neutral-400 font-medium">
                Update recurring monthly revenue and expenditure.
              </p>
            </div>

            <form onSubmit={handleSaveIncomeExpenses} className="space-y-3.5">
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <label className="text-[10px] font-mono uppercase text-slate-500 dark:text-neutral-400">Monthly Inflow (₹)</label>
                  {Number(editIncome) > 0 && (
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {formatIndianUnits(Number(editIncome))}
                    </span>
                  )}
                </div>
                <input
                  type="number"
                  required
                  max={LIMITS.CURRENCY_MAX}
                  maxLength={15}
                  value={editIncome}
                  onChange={(e) => {
                    const raw = e.target.value.slice(0, 15);
                    const parsed = parseFloat(raw);
                    if (isNaN(parsed) || raw === '') {
                      setEditIncome('');
                    } else {
                      setEditIncome(String(clampSafe(parsed, 0, LIMITS.CURRENCY_MAX)));
                    }
                  }}
                  className="w-full bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <label className="text-[10px] font-mono uppercase text-slate-500 dark:text-neutral-400">Monthly Expenses (₹)</label>
                  {Number(editExpenses) > 0 && (
                    <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                      {formatIndianUnits(Number(editExpenses))}
                    </span>
                  )}
                </div>
                <input
                  type="number"
                  required
                  max={LIMITS.CURRENCY_MAX}
                  maxLength={15}
                  value={editExpenses}
                  onChange={(e) => {
                    const raw = e.target.value.slice(0, 15);
                    const parsed = parseFloat(raw);
                    if (isNaN(parsed) || raw === '') {
                      setEditExpenses('');
                    } else {
                      setEditExpenses(String(clampSafe(parsed, 0, LIMITS.CURRENCY_MAX)));
                    }
                  }}
                  className="w-full bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button 
                  type="button" 
                  onClick={() => setShowIncomeExpenseModal(false)} 
                  className="h-10 px-4 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="h-10 px-5 rounded-xl text-xs font-bold bg-brand-500 hover:bg-brand-400 text-neutral-950 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 10. LOG GOAL CONTRIBUTION MODAL */}
      {showGoalContributionModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-2xl sm:rounded-3xl p-5 sm:p-6 max-w-sm w-full shadow-2xl space-y-4 animate-scale-in relative">
            <button 
              onClick={() => setShowGoalContributionModal(null)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 cursor-pointer"
            >
              <X size={18} />
            </button>

            <div>
              <h3 className="text-base font-display font-bold text-slate-900 dark:text-white uppercase tracking-tight">
                Log Contribution
              </h3>
              <p className="text-xs text-slate-500 dark:text-neutral-400 font-medium">
                Add savings towards <span className="font-bold text-slate-900 dark:text-white">{showGoalContributionModal.name}</span>
              </p>
            </div>

            <form onSubmit={handleSaveGoalContribution} className="space-y-3.5">
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <label className="text-[10px] font-mono uppercase text-slate-500 dark:text-neutral-400">Contribution Amount (₹)</label>
                  {Number(contributionAmount) > 0 && (
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {formatIndianUnits(Number(contributionAmount))}
                    </span>
                  )}
                </div>
                <input
                  type="number"
                  required
                  placeholder="e.g. 25000"
                  max={LIMITS.INVESTMENT_MAX}
                  maxLength={15}
                  value={contributionAmount}
                  onChange={(e) => {
                    const raw = e.target.value.slice(0, 15);
                    const parsed = parseFloat(raw);
                    if (isNaN(parsed) || raw === '') {
                      setContributionAmount('');
                    } else {
                      setContributionAmount(String(clampSafe(parsed, 0, LIMITS.INVESTMENT_MAX)));
                    }
                  }}
                  className="w-full bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button 
                  type="button" 
                  onClick={() => setShowGoalContributionModal(null)} 
                  className="h-10 px-4 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="h-10 px-5 rounded-xl text-xs font-bold bg-brand-500 hover:bg-brand-400 text-neutral-950 cursor-pointer"
                >
                  Add Savings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default FinancialDashboard;
