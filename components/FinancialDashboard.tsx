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
  ArrowUpRight, Percent, Check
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
    if (healthScore >= 80) return { label: 'Optimal', color: 'text-emerald-500 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/20', border: 'border-emerald-200/50 dark:border-emerald-900/30', description: 'Excellent liquidity ratio & low statutory exposure.' };
    if (healthScore >= 50) return { label: 'Stable', color: 'text-brand-500 dark:text-brand-400', bg: 'bg-brand-50 dark:bg-brand-950/20', border: 'border-brand-200/50 dark:border-brand-900/30', description: 'Consistent cash flow with positive wealth accumulation.' };
    return { label: 'Vulnerable', color: 'text-rose-500 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-950/20', border: 'border-rose-200/50 dark:border-rose-900/30', description: 'High debt loading or low liquid emergency provisions.' };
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
        title: 'New Regime Advantage',
        description: 'Your income slab benefits significantly from Finance Act tax revisions under the New Regime.',
        icon: <ShieldCheck size={16} />,
        color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20 border-rose-200/50 dark:border-rose-900/30'
      });
    }

    if (savings > (monthlyIncome * 0.35)) {
      list.push({
        id: 'i2',
        type: 'finance',
        title: 'Surplus Deployment',
        description: 'High surplus velocity! Consider deploying excess cash into systematic equity index SIPs.',
        icon: <TrendingUp size={16} />,
        color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200/50 dark:border-emerald-900/30'
      });
    }

    const monthsCoverage = (Number(profile?.assets?.emergencyFund) || 0) / (monthlyExpenses || 1);
    if (monthsCoverage < 6) {
      list.push({
        id: 'i3',
        type: 'opportunity',
        title: 'Emergency Buffer',
        description: `Current buffer covers ${monthsCoverage.toFixed(1)} months. Target 6 months for optimal safety.`,
        icon: <Zap size={16} />,
        color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-200/50 dark:border-amber-900/30'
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
    <div className="space-y-8 animate-fade-in pb-24 px-4 md:px-8 max-w-7xl mx-auto pt-4">
      
      {/* HEADER ACTION BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#0c0c0c] p-3 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center font-bold">
            <BarChart3 size={18} />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
              Financial Dashboard & Analytics
            </h2>
            <p className="text-[10px] text-slate-400 font-medium">
              Real-time wealth tracking, liquidity metrics & roadmap projections
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowIncomeExpenseModal(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 text-[10px] font-black uppercase tracking-wider hover:bg-slate-200 dark:hover:bg-white/10 transition-all ml-auto sm:ml-0"
        >
          <Edit3 size={12} /> Adjust Monthly Flow
        </button>
      </div>

      {/* 1. HERO BENTO GRID: Financial Health Score & Quick Launch Tools */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Glowing Score Wheel Card (8 Columns) */}
        <div className="lg:col-span-8 bg-white dark:bg-[#0c0c0c] rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-white/10 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-8 relative overflow-hidden transition-all hover:border-slate-300 dark:hover:border-white/15">
          <div className="absolute top-0 left-0 w-80 h-80 bg-brand-500/5 dark:bg-brand-500/10 rounded-full -ml-40 -mt-40 blur-3xl pointer-events-none" />
          
          <div className="flex-1 space-y-4 relative z-10 text-center sm:text-left">
            <div className="inline-flex items-center gap-2 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-400">
              <ShieldCheck size={12} className="text-brand-500" /> Statutory Algorithmic Vitality
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight sm:text-3xl">
                Financial Vitality Score
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-md font-medium leading-relaxed">
                Your vitality rating is <span className={`font-bold ${health.color}`}>{health.label}</span>. {health.description}
              </p>
            </div>
            
            {/* Health contributor indicators */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="flex items-center gap-2 text-[11px] font-bold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-white/[0.02] p-2.5 rounded-xl border border-slate-200 dark:border-white/5">
                <div className={`w-1.5 h-1.5 rounded-full ${savingsRate > 15 ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                <span>Savings Ratio: {savingsRate.toFixed(0)}%</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-bold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-white/[0.02] p-2.5 rounded-xl border border-slate-200 dark:border-white/5">
                <div className={`w-1.5 h-1.5 rounded-full ${(totalLiabilities / (totalAssetsSum || 1)) < 0.25 ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                <span>Leverage: {((totalLiabilities / (totalAssetsSum || 1)) * 100).toFixed(0)}%</span>
              </div>
            </div>
          </div>

          {/* Radial Circular Progress Score */}
          <div className="relative shrink-0 flex items-center justify-center z-10 bg-slate-50 dark:bg-white/[0.01] p-6 rounded-3xl border border-slate-200 dark:border-white/5">
            <svg className="w-36 h-36 transform -rotate-90">
              <circle 
                cx="72" 
                cy="72" 
                r="60" 
                className="stroke-slate-200 dark:stroke-white/10" 
                strokeWidth="10" 
                fill="transparent" 
              />
              <circle 
                cx="72" 
                cy="72" 
                r="60" 
                className={`stroke-current ${healthScore >= 80 ? 'text-emerald-500' : healthScore >= 50 ? 'text-brand-500' : 'text-rose-500'}`} 
                strokeWidth="10" 
                fill="transparent" 
                strokeDasharray={2 * Math.PI * 60} 
                strokeDashoffset={2 * Math.PI * 60 * (1 - healthScore / 100)} 
                strokeLinecap="round" 
                style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.16, 1, 0.3, 1)' }}
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-4xl font-mono font-black text-slate-800 dark:text-white leading-none tracking-tight">{healthScore}</span>
              <span className="text-[10px] block font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest mt-1">VITALITY</span>
            </div>
          </div>
        </div>

        {/* Quick Advisor Actions (4 Columns) */}
        <div className="lg:col-span-4 bg-slate-900 dark:bg-[#080808] text-white rounded-3xl p-6 sm:p-8 border border-slate-800 dark:border-white/5 shadow-2xl relative overflow-hidden flex flex-col justify-between hover:border-slate-700 dark:hover:border-white/10 transition-all">
          <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/10 rounded-full -mr-24 -mt-24 blur-2xl pointer-events-none" />
          
          <div className="relative z-10 space-y-2">
            <div className="inline-flex items-center gap-1.5 bg-white/10 px-2.5 py-0.5 rounded-full text-[9px] font-bold text-brand-300 uppercase tracking-widest border border-white/5">
              <Zap size={10} className="fill-brand-400 text-brand-400" /> Interactive Tools
            </div>
            <h3 className="text-lg font-black tracking-tight leading-tight">Financial Reconciliations</h3>
            <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
              Launch dedicated calculators and optimization tools from the tools ecosystem.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-6 relative z-10">
            <button 
              onClick={() => onLaunchTool('income_tax_estimator')} 
              className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 text-center transition-all group"
            >
              <Calculator size={18} className="text-brand-400 group-hover:scale-110 transition-transform mb-1.5" />
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-300">Tax Matrix</span>
            </button>
            <button 
              onClick={() => onLaunchTool('rebalancer')} 
              className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 text-center transition-all group"
            >
              <Sliders size={18} className="text-indigo-400 group-hover:scale-110 transition-transform mb-1.5" />
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-300">Rebalancer</span>
            </button>
          </div>
        </div>
      </div>

      {/* MAIN OVERVIEW & ANALYTICS CONTENT */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 30, mass: 0.8 }}
        className="space-y-8"
      >
        {/* PROFILE INSIGHTS */}
        {insights.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-[10px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <Zap size={14} className="text-emerald-500 animate-pulse" /> Profile Insights & Milestones
              </h3>
              <span className="text-[9px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest">{insights.length} Advisory Suggestions</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {insights.map(insight => (
                <div 
                  key={insight.id} 
                  className="bg-white dark:bg-[#0c0c0c] p-5 rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm transition-all duration-300 relative overflow-hidden"
                >
                  <div className="flex gap-4 items-start">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border shadow-sm ${insight.color}`}>
                      {insight.icon}
                    </div>
                    <div className="space-y-1">
                      <span className="text-[8px] font-black bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-md uppercase tracking-wider">
                        {insight.type}
                      </span>
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm leading-snug">
                        {insight.title}
                      </h4>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                        {insight.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STATS ROW */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-[#0c0c0c] p-6 rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm relative overflow-hidden transition-all group">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shadow-inner shrink-0">
                <Wallet size={20} />
              </div>
              <span className="text-[9px] font-black bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-2 py-1 rounded-lg uppercase tracking-wider">
                Liquid Index
              </span>
            </div>
            <div className="mt-4">
              <div className="text-[9px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest">
                Net Worth Capital
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1 leading-none">
                ₹{(netWorth / 100000).toFixed(2)}L
              </h3>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-white/5 flex items-center justify-between text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase">
              <span>Assets: ₹{(totalAssetsSum / 100000).toFixed(1)}L</span>
              <span className="text-rose-600 dark:text-rose-400">Debt: ₹{(totalLiabilities / 100000).toFixed(1)}L</span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0c0c0c] p-6 rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm relative overflow-hidden transition-all group">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 flex items-center justify-center shadow-inner shrink-0">
                <TrendingUp size={20} />
              </div>
              <button 
                onClick={() => setShowIncomeExpenseModal(true)}
                className="text-[9px] font-black px-2 py-1 rounded-lg uppercase tracking-wider bg-slate-100 hover:bg-slate-200 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-transparent transition-all"
              >
                Edit Flow
              </button>
            </div>
            <div className="mt-4">
              <div className="text-[9px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest">
                Monthly Surplus
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1 leading-none">
                ₹{(savings / 1000).toFixed(1)}k
              </h3>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-white/5 flex items-center justify-between text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase">
              <span>Inflow: ₹{(monthlyIncome / 1000).toFixed(0)}k</span>
              <span>Outflow: ₹{(monthlyExpenses / 1000).toFixed(0)}k</span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0c0c0c] p-6 rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm relative overflow-hidden transition-all group">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 flex items-center justify-center shadow-inner shrink-0">
                <Target size={20} />
              </div>
              <span className="text-[9px] font-black bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 px-2 py-1 rounded-lg uppercase tracking-wider">
                {profile.riskAppetite} Risk
              </span>
            </div>
            <div className="mt-4">
              <p className="text-[9px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest">Active Goals</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1 leading-none">
                {(profile.goals || []).length} Milestones
              </h3>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-white/5 flex items-center justify-between text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase">
              <button onClick={() => onLaunchTool('goal_wizard')} className="text-brand-600 dark:text-brand-400 hover:underline">+ Add Goal</button>
              <button onClick={() => onLaunchTool('rebalancer')} className="text-indigo-600 dark:text-indigo-400 hover:underline">Rebalance</button>
            </div>
          </div>
        </div>

        {/* HISTORICAL TRENDS CHART COMPONENT */}
        <HistoricalTrendsChart profile={profile} onUpdateProfile={onUpdateProfile} />

        {/* GOAL CAPITALIZATIONS */}
        {(profile.goals || []).length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                <Target size={14} className="text-brand-500" /> Goal Milestones Progress
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {(profile.goals || []).map(goal => {
                const progress = goalProgressMap[goal.id] || 0;
                const currentVal = goal.currentAmount || 0;
                return (
                  <div 
                    key={goal.id} 
                    className="bg-white dark:bg-[#0c0c0c] p-5 rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm transition-all group relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-700 dark:text-slate-400 shadow-inner shrink-0">
                          {getGoalIcon(goal.category)}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight truncate">
                            {goal.name}
                          </h4>
                          <p className="text-[9px] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                            {goal.category}
                          </p>
                        </div>
                      </div>
                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-slate-700 dark:text-slate-400 shrink-0">
                        {new Date(goal.targetDate).getFullYear()}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-baseline">
                        <span className="text-[9px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-wider">Accumulated</span>
                        <span className="text-lg font-mono font-black text-slate-900 dark:text-white">
                          ₹{(currentVal / 100000).toFixed(1)}L <span className="text-[10px] text-slate-500 font-normal">/ ₹{(goal.targetAmount / 100000).toFixed(0)}L</span>
                        </span>
                      </div>
                      <div>
                        <div className="w-full h-1.5 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ${progress >= 70 ? 'bg-emerald-500' : progress >= 40 ? 'bg-brand-500' : 'bg-amber-500'}`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[8px] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-widest mt-1">
                          <span>Saved: {progress}%</span>
                          <span>₹{Math.max(0, Math.round((goal.targetAmount - currentVal) / 100000))}L remaining</span>
                        </div>
                      </div>

                      <div className="pt-2">
                        <button
                          onClick={() => {
                            setShowGoalContributionModal(goal);
                            setContributionAmount('');
                          }}
                          className="w-full py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/5 hover:bg-slate-200 dark:hover:bg-white/10 transition-all flex items-center justify-center gap-1.5"
                        >
                          <Plus size={12} /> Log Contribution
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              <button 
                onClick={() => onLaunchTool('goal_wizard')}
                className="flex flex-col items-center justify-center p-5 rounded-3xl border-2 border-dashed border-slate-300 dark:border-white/10 hover:border-brand-500 dark:hover:border-brand-500/30 transition-all text-slate-600 hover:text-brand-600 group h-full min-h-[140px] bg-slate-50/50 dark:bg-white/[0.01]"
              >
                <PlusCircle size={28} className="mb-2 group-hover:scale-110 transition-transform text-slate-500" />
                <span className="text-[10px] font-black uppercase tracking-widest">Add New Goal</span>
              </button>
            </div>
          </div>
        )}

        {/* PORTFOLIO PIE CHART & CASHFLOW BAR */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-[#0c0c0c] p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm relative group">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight">Portfolio Asset Distribution</h4>
                <p className="text-[9px] text-slate-400 uppercase tracking-widest font-black mt-0.5">Asset Breakdown</p>
              </div>
            </div>
            <div className="h-64 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie 
                    data={assetData} 
                    cx="50%" 
                    cy="50%" 
                    innerRadius={65} 
                    outerRadius={90} 
                    paddingAngle={3} 
                    dataKey="value"
                  >
                    {assetData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#0a0a0a', borderRadius: '12px', color: '#fff', fontSize: '11px' }} 
                    formatter={(val: number) => [`₹${val.toLocaleString('en-IN')}`, 'Value']}
                  />
                  <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0c0c0c] p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between">
            <div className="space-y-3">
              <h4 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight">Monthly Inflow vs Outflow Ratio</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                Out of ₹{monthlyIncome.toLocaleString()} monthly revenue, ₹{monthlyExpenses.toLocaleString()} goes to expenses, leaving a surplus of ₹{savings.toLocaleString()} ({savingsRate.toFixed(0)}%).
              </p>
            </div>
            <div className="space-y-3 pt-4">
              <div>
                <div className="flex justify-between text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  <span>Expenses ({((monthlyExpenses / (monthlyIncome || 1)) * 100).toFixed(0)}%)</span>
                  <span>Surplus ({savingsRate.toFixed(0)}%)</span>
                </div>
                <div className="w-full h-4 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden flex">
                  <div className="h-full bg-rose-500" style={{ width: `${Math.min(100, (monthlyExpenses / (monthlyIncome || 1)) * 100)}%` }} />
                  <div className="h-full bg-emerald-500" style={{ width: `${Math.max(0, savingsRate)}%` }} />
                </div>
              </div>
              <div className="flex justify-between text-xs font-mono font-bold pt-2 border-t border-slate-200 dark:border-white/5">
                <span className="text-rose-600 dark:text-rose-400">Expenses: ₹{monthlyExpenses.toLocaleString()}</span>
                <span className="text-emerald-600 dark:text-emerald-400">Surplus: ₹{savings.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ADVANCED ROADMAP PROJECTIONS & COMPOUND SIMULATION ENGINE */}
        <div className="bg-white dark:bg-[#0c0c0c] p-5 sm:p-7 md:p-8 rounded-3xl shadow-sm dark:shadow-2xl relative overflow-hidden border border-slate-200 dark:border-white/10 transition-colors space-y-6">
          <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/5 dark:bg-brand-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

          {/* Top Bar Header & Live Milestone Tags */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-5 border-b border-slate-200 dark:border-white/10 relative z-10">
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 bg-brand-500/10 px-2.5 py-0.5 rounded-full text-[10px] font-black text-brand-600 dark:text-brand-400 uppercase tracking-widest border border-brand-500/20">
                  <Sparkles size={11} /> Wealth Engine
                </span>
                {crorepatiMilestone && (
                  <span className="inline-flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded-full text-[10px] font-black text-amber-700 dark:text-amber-400 border border-amber-500/30">
                    <Check size={11} className="text-amber-500" /> ₹1 Cr by {crorepatiMilestone.year}
                  </span>
                )}
                {fireCrossoverMilestone && (
                  <span className="inline-flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded-full text-[10px] font-black text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                    <Flame size={11} className="text-emerald-500" /> FIRE Freedom: {fireCrossoverMilestone.year}
                  </span>
                )}
              </div>
              <h4 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight truncate">
                Financial Freedom Trajectory
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-xl">
                Interactive multi-trajectory compound simulation with statutory 4% Safe Withdrawal Rate (SWR) modeling.
              </p>
            </div>

            {/* Target Value Card */}
            <div className="bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 p-4 rounded-2xl backdrop-blur-md shrink-0 flex flex-col justify-between w-full sm:w-auto min-w-[220px]">
              <div className="flex items-center justify-between gap-3 text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-0.5">
                <span>Inspecting Year {selectedProjectionYear}</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-mono">+{selectedYearData.yearIndex} Yrs</span>
              </div>
              <div className="text-2xl sm:text-3xl font-mono font-black text-brand-600 dark:text-brand-400">
                {formatINR(selectedYearData.wealth)}
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono font-bold text-slate-600 dark:text-slate-400 mt-2 pt-2 border-t border-slate-200 dark:border-white/10">
                <span>4% SWR Cashflow:</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">{formatINR(selectedYearData.monthlyPassiveIncome)}/mo</span>
              </div>
            </div>
          </div>

          {/* Interactive Graph Control Toolbar - Fully Responsive without Clashing */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-white/[0.02] p-2.5 sm:p-3 rounded-2xl border border-slate-200/80 dark:border-white/5 relative z-10">
            
            {/* View Mode Segmented Controls */}
            <div className="flex items-center bg-slate-200/70 dark:bg-white/5 p-1 rounded-xl w-full sm:w-auto">
              <button
                onClick={() => setProjectionViewMode('breakdown')}
                className={`flex-1 sm:flex-initial py-1.5 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                  projectionViewMode === 'breakdown'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Invested capital stacked with compounded gains"
              >
                <Layers size={13} className="text-teal-500" />
                <span>Breakdown</span>
              </button>
              <button
                onClick={() => setProjectionViewMode('scenarios')}
                className={`flex-1 sm:flex-initial py-1.5 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                  projectionViewMode === 'scenarios'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Conservative vs Target vs Alpha scenarios"
              >
                <Activity size={13} className="text-brand-500" />
                <span>Scenarios</span>
              </button>
              <button
                onClick={() => setProjectionViewMode('cashflow')}
                className={`flex-1 sm:flex-initial py-1.5 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                  projectionViewMode === 'cashflow'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Annual Inflow vs Compounding Velocity"
              >
                <BarChart3 size={13} className="text-indigo-500" />
                <span>Velocity</span>
              </button>
            </div>

            {/* Horizon Selector Pills */}
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-1 hidden md:inline">Horizon:</span>
              {[5, 10, 15, 20].map((horizon) => (
                <button
                  key={horizon}
                  onClick={() => {
                    setProjectionHorizon(horizon);
                    setSelectedProjectionYear(currentYear + horizon);
                  }}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold transition-all ${
                    projectionHorizon === horizon
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-black shadow-xs'
                      : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10'
                  }`}
                >
                  {horizon}Y
                </button>
              ))}
            </div>

            {/* Inflation Toggle */}
            <div className="flex items-center w-full sm:w-auto justify-end">
              <button
                onClick={() => setAdjustForInflation(!adjustForInflation)}
                className={`w-full sm:w-auto px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 border ${
                  adjustForInflation 
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300 shadow-xs' 
                    : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10'
                }`}
                title="Toggle between Nominal Value and Real Purchasing Power (-6% CPI)"
              >
                <Flame size={12} className={adjustForInflation ? "text-amber-500 animate-pulse" : "text-slate-400"} />
                <span>{adjustForInflation ? 'Real Value (6% CPI)' : 'Nominal Value'}</span>
              </button>
            </div>
          </div>

          {/* Interactive CAGR Rate Controller Slider & Presets */}
          <div className="bg-slate-50/60 dark:bg-white/[0.015] p-3.5 sm:p-4 rounded-2xl border border-slate-200/60 dark:border-white/5 space-y-3 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <Sliders size={14} className="text-brand-500 shrink-0" />
                <span className="text-[10px] font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest">
                  Compounding Yield Rate (CAGR):
                </span>
                <span className="text-xs sm:text-sm font-mono font-black text-brand-600 dark:text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-lg border border-brand-500/20">
                  {customGrowthRate}% p.a.
                </span>
              </div>

              {/* Quick Strategy Presets */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  onClick={() => setCustomGrowthRate(8)}
                  className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all ${
                    customGrowthRate === 8
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-white dark:bg-white/5 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/10'
                  }`}
                >
                  8% Fixed/FD
                </button>
                <button
                  onClick={() => setCustomGrowthRate(12)}
                  className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all ${
                    customGrowthRate === 12
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'bg-white dark:bg-white/5 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/10'
                  }`}
                >
                  12% Nifty Index
                </button>
                <button
                  onClick={() => setCustomGrowthRate(15)}
                  className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all ${
                    customGrowthRate === 15
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white dark:bg-white/5 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/10'
                  }`}
                >
                  15% Alpha Equity
                </button>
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
                className="flex-1 h-2 bg-slate-200 dark:bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-500"
              />
              <span className="text-[10px] font-mono text-slate-400 shrink-0">22%</span>
            </div>
          </div>

          {/* MAIN ADVANCED RECHARTS CANVAS - Fully Interactive with Click-to-Select */}
          <div className="h-72 sm:h-80 md:h-96 w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              {projectionViewMode === 'breakdown' ? (
                <AreaChart 
                  data={projectionData} 
                  margin={{ top: 15, right: 8, left: -10, bottom: 0 }}
                  onClick={(e: any) => {
                    if (e && e.activeLabel) setSelectedProjectionYear(parseInt(e.activeLabel));
                  }}
                  className="cursor-pointer"
                >
                  <defs>
                    <linearGradient id="wealthTealGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.65}/>
                      <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.05}/>
                    </linearGradient>
                    <linearGradient id="investedSlateGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.55}/>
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
                    width={52}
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
                    contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)' }} 
                    formatter={(val: number, name: string) => [
                      formatINR(val),
                      name === 'invested' ? 'Invested Capital' : name === 'returns' ? 'Compounded Gains' : 'Total Net Worth'
                    ]}
                  />
                  <Legend 
                    verticalAlign="top" 
                    height={36} 
                    wrapperStyle={{ fontSize: '11px', fontWeight: 600, paddingBottom: '10px' }} 
                  />
                  <Area type="monotone" stackId="1" dataKey="invested" name="Invested Capital" stroke="#6366f1" strokeWidth={2} fill="url(#investedSlateGrad)" />
                  <Area type="monotone" stackId="1" dataKey="returns" name="Compounded Gains" stroke="#14b8a6" strokeWidth={2.5} fill="url(#wealthTealGrad)" />
                </AreaChart>
              ) : projectionViewMode === 'scenarios' ? (
                <LineChart 
                  data={projectionData} 
                  margin={{ top: 15, right: 8, left: -10, bottom: 0 }}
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
                    width={52}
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
                    contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '16px' }} 
                    formatter={(val: number, name: string) => [
                      formatINR(val),
                      name === 'conservativeWealth' ? 'Conservative (8%)' : name === 'aggressiveWealth' ? 'Aggressive Alpha (15%)' : `Target (${customGrowthRate}%)`
                    ]}
                  />
                  <Legend 
                    verticalAlign="top" 
                    height={36} 
                    wrapperStyle={{ fontSize: '11px', fontWeight: 600, paddingBottom: '10px' }} 
                  />
                  <Line type="monotone" dataKey="conservativeWealth" name="Conservative (8%)" stroke="#94a3b8" strokeWidth={2} strokeDasharray="3 3" dot={{ r: 2 }} />
                  <Line type="monotone" dataKey="wealth" name={`Target (${customGrowthRate}%)`} stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981' }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="aggressiveWealth" name="Aggressive Alpha (15%)" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 2 }} />
                </LineChart>
              ) : (
                <BarChart 
                  data={projectionData} 
                  margin={{ top: 15, right: 8, left: -10, bottom: 0 }}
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
                    width={52}
                  />
                  <ReferenceLine 
                    x={selectedProjectionYear.toString()} 
                    stroke="#0ea5e9" 
                    strokeWidth={2} 
                    strokeDasharray="3 3" 
                  />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '16px' }} 
                    formatter={(val: number, name: string) => [
                      formatINR(val),
                      name === 'annualSavings' ? 'Annual Inflow (Savings)' : 'Annual Compound Interest'
                    ]}
                  />
                  <Legend 
                    verticalAlign="top" 
                    height={36} 
                    wrapperStyle={{ fontSize: '11px', fontWeight: 600, paddingBottom: '10px' }} 
                  />
                  <Bar dataKey="annualSavings" name="Annual Inflow (Savings)" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="annualCompoundYield" name="Annual Compound Interest" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-600 dark:text-slate-400 font-medium px-1">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-ping" />
              Click any year column on the graph to inspect that horizon
            </span>
            <span className="font-mono text-slate-600 dark:text-slate-400">
              Active: Year {selectedProjectionYear}
            </span>
          </div>

          {/* 4 STRATEGIC INTELLIGENCE KPI CARDS - Responsive 2x2 on mobile, 4x1 on desktop */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 pt-1 relative z-10">
            
            <div className="bg-slate-50 dark:bg-white/[0.02] p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-white/5 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <span className="truncate">Compounding Share</span>
                <Percent size={13} className="text-teal-500 shrink-0" />
              </div>
              <div className="text-lg sm:text-xl font-mono font-black text-slate-900 dark:text-white">
                {((selectedYearData.returns / (selectedYearData.wealth || 1)) * 100).toFixed(0)}%
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium line-clamp-1">
                {formatINR(selectedYearData.returns)} pure interest yield.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-white/[0.02] p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-white/5 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <span className="truncate">Wealth Multiplier</span>
                <TrendingUp size={13} className="text-brand-500 shrink-0" />
              </div>
              <div className="text-lg sm:text-xl font-mono font-black text-slate-900 dark:text-white">
                {(selectedYearData.wealth / (selectedYearData.invested || 1)).toFixed(1)}x
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium line-clamp-1">
                Multiple on every ₹1 invested.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-white/[0.02] p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-white/5 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <span className="truncate">Rule of 72 Doubling</span>
                <Zap size={13} className="text-amber-500 shrink-0" />
              </div>
              <div className="text-lg sm:text-xl font-mono font-black text-slate-900 dark:text-white">
                {(72 / (customGrowthRate || 1)).toFixed(1)} Yrs
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium line-clamp-1">
                Speed for net worth to double.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-white/[0.02] p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-white/5 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <span className="truncate">FIRE Runway Status</span>
                <Flame size={13} className="text-emerald-500 shrink-0" />
              </div>
              <div className="text-lg sm:text-xl font-mono font-black text-slate-900 dark:text-white">
                {fireCrossoverMilestone ? `Year ${fireCrossoverMilestone.year}` : `> ${currentYear + projectionHorizon}`}
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium line-clamp-1">
                {fireCrossoverMilestone ? 'Passive income covers living' : 'Requires higher yield'}
              </p>
            </div>

          </div>

        </div>
      </motion.div>

      {/* EDIT INCOME & EXPENSE MODAL */}
      {showIncomeExpenseModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-[#0c0c0c] border border-slate-200 dark:border-white/10 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4 animate-scale-in relative">
            <button onClick={() => setShowIncomeExpenseModal(false)} className="absolute top-4 right-4 text-slate-400 p-1">
              <X size={18} />
            </button>

            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight">Adjust Monthly Flow</h3>
            <p className="text-xs text-slate-400 font-medium">Update real monthly revenue and expenses.</p>

            <form onSubmit={handleSaveIncomeExpenses} className="space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-400">Monthly Inflow / Revenue (₹)</label>
                  {Number(editIncome) > 0 && (
                    <span className="text-[9.5px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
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
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-400">Monthly Expenses / Outflow (₹)</label>
                  {Number(editExpenses) > 0 && (
                    <span className="text-[9.5px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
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
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowIncomeExpenseModal(false)} className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider bg-slate-100 dark:bg-white/5 text-slate-600">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider bg-brand-600 dark:bg-brand-500 text-white dark:text-black">
                  Save Flow
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LOG GOAL CONTRIBUTION MODAL */}
      {showGoalContributionModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-[#0c0c0c] border border-slate-200 dark:border-white/10 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4 animate-scale-in relative">
            <button onClick={() => setShowGoalContributionModal(null)} className="absolute top-4 right-4 text-slate-400 p-1">
              <X size={18} />
            </button>

            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight">
              Log Contribution
            </h3>
            <p className="text-xs text-slate-400 font-medium">
              Add savings towards <span className="font-bold text-slate-900 dark:text-white">{showGoalContributionModal.name}</span>
            </p>

            <form onSubmit={handleSaveGoalContribution} className="space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-400">Contribution Amount (₹)</label>
                  {Number(contributionAmount) > 0 && (
                    <span className="text-[9.5px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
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
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowGoalContributionModal(null)} className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider bg-slate-100 dark:bg-white/5 text-slate-600">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider bg-brand-600 dark:bg-brand-500 text-white dark:text-black">
                  Add Contribution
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
