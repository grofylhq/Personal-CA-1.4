import React, { useState, useEffect, useMemo } from 'react';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, YAxis, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { 
  TrendingUp, Coins, ArrowUpRight, ShieldCheck, RefreshCw, 
  HelpCircle, AlertCircle, Sparkles, CheckCircle2, Calculator, 
  Table, BarChart2, DollarSign, Target, PieChart as PieIcon,
  Zap, Lock, MessageSquare, ExternalLink, Sliders, ArrowRight
} from 'lucide-react';

import { UserProfile } from '../../types';
import { formatIndianUnits, clampSafe, LIMITS } from '../../utils/numberLimits';
import { SafeNumberInput } from '../common/SafeNumberInput';
import { LiveMarketPulse } from '../LiveMarketPulse';

interface SIPCalculatorProps {
  initialData?: any;
  profile?: UserProfile;
  onUpdateProfile?: (profile: UserProfile) => void;
  onConsultPathway?: (prompt: string) => void;
}

type InvestmentMode = 'sip' | 'lumpsum' | 'hybrid';

interface PresetAsset {
  label: string;
  rate: number;
  badge: string;
  color: string;
}

const PRESET_ASSETS: PresetAsset[] = [
  { label: 'FlexiCap / Nifty 50', rate: 12.5, badge: 'Core Equity', color: 'text-emerald-500 border-emerald-500/20 bg-emerald-500/5' },
  { label: 'Mid & Small Cap', rate: 15.0, badge: 'High Growth', color: 'text-indigo-500 border-indigo-500/20 bg-indigo-500/5' },
  { label: 'Balanced Hybrid', rate: 10.0, badge: 'Moderate', color: 'text-amber-500 border-amber-500/20 bg-amber-500/5' },
  { label: 'Debt & FDs', rate: 7.0, badge: 'Low Risk', color: 'text-blue-500 border-blue-500/20 bg-blue-500/5' },
  { label: 'Gold / Precious', rate: 8.5, badge: 'Hedge', color: 'text-yellow-500 border-yellow-500/20 bg-yellow-500/5' },
];

const SIPCalculator: React.FC<SIPCalculatorProps> = ({ 
  initialData, 
  profile, 
  onUpdateProfile,
  onConsultPathway 
}) => {
  // Mode selection
  const [mode, setMode] = useState<InvestmentMode>('sip');

  // Input states
  const [monthlyInvestment, setMonthlyInvestment] = useState<number>(initialData?.amount || 10000);
  const [lumpsumAmount, setLumpsumAmount] = useState<number>(initialData?.lumpsum || 100000);
  const [rate, setRate] = useState<number>(initialData?.rate || 12.5);
  const [years, setYears] = useState<number>(initialData?.years || 15);
  const [stepUp, setStepUp] = useState<number>(10); // 10% step-up default
  
  // Advanced Toggles
  const [enableLtcgTax, setEnableLtcgTax] = useState<boolean>(true); // 12.5% LTCG tax
  const [adjustInflation, setAdjustInflation] = useState<boolean>(true);
  const [inflationRate, setInflationRate] = useState<number>(6); // 6% India inflation
  
  // UI Display Toggles
  const [activeView, setActiveView] = useState<'chart' | 'table' | 'breakdown'>('chart');
  
  // Goal matcher state
  const [targetGoal, setTargetGoal] = useState<number>(profile?.goals?.[0]?.targetAmount || 10000000); // 1 Crore default
  const [autofillSuccessMsg, setAutofillSuccessMsg] = useState<string | null>(null);

  // Auto-sync surplus cashflow from profile ledger
  const handleAutofillFromProfile = () => {
    if (!profile) return;
    const surplus = Math.max(1000, profile.monthlyIncome - profile.monthlyExpenses);
    setMonthlyInvestment(surplus);
    
    if (profile.assets?.cash) {
      setLumpsumAmount(Math.round(profile.assets.cash * 0.5));
    }

    if (profile.goals && profile.goals.length > 0) {
      const sortedGoals = [...profile.goals].sort((a, b) => b.targetAmount - a.targetAmount);
      setTargetGoal(sortedGoals[0].targetAmount);
    }
    
    setAutofillSuccessMsg(`Synchronized ledger metrics for ${profile.name}: Monthly surplus (₹${surplus.toLocaleString()}/month) & Milestone Target!`);
    setTimeout(() => {
      setAutofillSuccessMsg(null);
    }, 5000);
  };

  const handleResetInputs = () => {
    setMonthlyInvestment(10000);
    setLumpsumAmount(100000);
    setRate(12.5);
    setYears(15);
    setStepUp(10);
    setEnableLtcgTax(true);
    setAdjustInflation(true);
    setInflationRate(6);
    setTargetGoal(10000000);
  };

  // Main Compounding Computation Engine
  const computation = useMemo(() => {
    const safeRate = clampSafe(Number(rate) || 0, 0, LIMITS.GROWTH_RATE_MAX);
    const r = safeRate / 12 / 100;
    const y = clampSafe(Number(years) || 1, 1, 50); // strictly capped at 50 years to prevent memory exhaustion
    const monthly = mode === 'lumpsum' ? 0 : clampSafe(Number(monthlyInvestment) || 0, 0, LIMITS.INVESTMENT_MAX);
    const initialSeed = mode === 'sip' ? 0 : clampSafe(Number(lumpsumAmount) || 0, 0, LIMITS.INVESTMENT_MAX);
    const step = mode === 'lumpsum' ? 0 : clampSafe(Number(stepUp) || 0, 0, 100);

    let totalInvested = initialSeed;
    let currentValue = initialSeed;
    let currentMonthly = monthly;
    
    const chartData = [];
    const tableData = [];

    for (let year = 1; year <= y; year++) {
      let annualInvestment = 0;

      for (let month = 1; month <= 12; month++) {
        if (currentMonthly > 0) {
          totalInvested += currentMonthly;
          annualInvestment += currentMonthly;
        }
        currentValue = (currentValue + currentMonthly) * (1 + r);
      }

      // Capital Gains & Taxation computation
      const grossGains = Math.max(0, currentValue - totalInvested);
      // LTCG tax threshold = ₹1.25 Lakhs exempt
      const taxableGains = Math.max(0, grossGains - 125000);
      const ltcgTax = enableLtcgTax ? taxableGains * 0.125 : 0;
      const postTaxValue = currentValue - ltcgTax;

      // Inflation Discounting Factor
      const discountFactor = Math.pow(1 + (inflationRate / 100), year);
      const realPurchasingPower = postTaxValue / discountFactor;

      chartData.push({
        year: `Yr ${year}`,
        invested: Math.round(totalInvested),
        grossValue: Math.round(currentValue),
        postTaxValue: Math.round(postTaxValue),
        realValue: Math.round(realPurchasingPower)
      });

      tableData.push({
        year,
        annualInvested: Math.round(year === 1 ? annualInvestment + initialSeed : annualInvestment),
        cumulativeInvested: Math.round(totalInvested),
        grossCorpus: Math.round(currentValue),
        grossGains: Math.round(grossGains),
        ltcgTax: Math.round(ltcgTax),
        postTaxCorpus: Math.round(postTaxValue),
        realPurchasingPower: Math.round(realPurchasingPower)
      });

      // Annual step-up applies to monthly SIP for the next year
      currentMonthly = currentMonthly * (1 + step / 100);
    }

    // Final Maturity Metrics
    const finalGrossCorpus = currentValue;
    const finalGains = Math.max(0, finalGrossCorpus - totalInvested);
    const finalTaxableGains = Math.max(0, finalGains - 125000);
    const finalLtcgTax = enableLtcgTax ? finalTaxableGains * 0.125 : 0;
    const finalPostTaxCorpus = finalGrossCorpus - finalLtcgTax;
    const finalRealCorpus = finalPostTaxCorpus / Math.pow(1 + (inflationRate / 100), y);

    // Goal Back-Calculation formula
    const totalMonths = y * 12;
    let requiredSIP = 0;
    let requiredLumpsum = 0;

    if (targetGoal > 0) {
      if (r > 0 && totalMonths > 0) {
        // FV_lumpsum from seed
        const seedFV = initialSeed * Math.pow(1 + r, totalMonths);
        const remainingGoal = Math.max(0, targetGoal - seedFV);

        const sipFVFactor = ((Math.pow(1 + r, totalMonths) - 1) / r) * (1 + r);
        requiredSIP = Math.round(remainingGoal / sipFVFactor);

        requiredLumpsum = Math.round(targetGoal / Math.pow(1 + r, totalMonths));
      } else if (totalMonths > 0) {
        requiredSIP = Math.round(targetGoal / totalMonths);
        requiredLumpsum = targetGoal;
      }
    }

    const multiplier = totalInvested > 0 ? (finalPostTaxCorpus / totalInvested).toFixed(2) : '1.00';

    return {
      totalInvested: Math.round(totalInvested),
      grossGains: Math.round(finalGains),
      finalLtcgTax: Math.round(finalLtcgTax),
      grossCorpus: Math.round(finalGrossCorpus),
      postTaxCorpus: Math.round(finalPostTaxCorpus),
      realCorpus: Math.round(finalRealCorpus),
      multiplier,
      chartData,
      tableData,
      requiredSIP,
      requiredLumpsum
    };
  }, [mode, monthlyInvestment, lumpsumAmount, rate, years, stepUp, enableLtcgTax, adjustInflation, inflationRate, targetGoal]);

  const isDarkMode = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

  // Donut chart distribution data
  const donutData = [
    { name: 'Principal Invested', value: computation.totalInvested, color: '#6366f1' },
    { name: 'Compound Interest', value: Math.max(0, computation.postTaxCorpus - computation.totalInvested), color: '#10b981' },
    ...(enableLtcgTax && computation.finalLtcgTax > 0 ? [{ name: 'LTCG Tax Exposure', value: computation.finalLtcgTax, color: '#f43f5e' }] : [])
  ];

  const handleTriggerAIConsult = () => {
    if (!onConsultPathway) return;
    const prompt = `I am using the Compound Wealth Simulator to simulate a target of ₹${targetGoal.toLocaleString()} in ${years} years with ${mode.toUpperCase()} strategy at ${rate}% expected returns. Current simulated corpus is ₹${computation.postTaxCorpus.toLocaleString()}. Please provide a statutory asset allocation strategy, tax optimization tips for LTCG, and recommended mutual fund categories.`;
    onConsultPathway(prompt);
  };

  return (
    <div className="space-y-6 animate-slide-up pb-10 select-none w-full max-w-full overflow-hidden">
      
      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
         <div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">Compound Wealth Simulator</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">SIP, Lumpsum & Step-up Wealth Simulator with Inflation & LTCG Tax Impact</p>
         </div>
         <div className="flex items-center gap-3">
           <button 
             onClick={handleResetInputs}
             className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
           >
             Reset Inputs
           </button>
           <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center text-brand-600 dark:text-brand-400 shrink-0">
              <TrendingUp size={20} />
           </div>
         </div>
      </div>

      {/* SYNC PROFILE BANNER */}
      {profile && (
        <div className="p-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-150 dark:border-white/5 rounded-2xl space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Sparkles size={16} className="text-brand-500 animate-pulse shrink-0" />
              <p className="text-xs text-slate-650 dark:text-slate-350 font-medium">
                Connected Personal CFO Ledger for <strong className="text-slate-800 dark:text-white">{profile.name}</strong>.
              </p>
            </div>
            <button
              onClick={handleAutofillFromProfile}
              className="px-3 py-1.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-[10px] uppercase tracking-wider rounded-xl transition-all shadow-sm shrink-0 active:scale-95"
            >
              Sync Ledger Cashflow
            </button>
          </div>
          {autofillSuccessMsg && (
            <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 animate-fade-in pt-1">
              <CheckCircle2 size={12} className="shrink-0" />
              <span>{autofillSuccessMsg}</span>
            </div>
          )}
        </div>
      )}

      {/* INVESTMENT MODE SELECTOR */}
      <div className="grid grid-cols-3 gap-2 bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setMode('sip')}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            mode === 'sip' 
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-md font-black' 
              : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <TrendingUp size={14} className={mode === 'sip' ? 'text-brand-500' : ''} />
          <span>Monthly SIP</span>
        </button>
        <button
          onClick={() => setMode('lumpsum')}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            mode === 'lumpsum' 
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-md font-black' 
              : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Coins size={14} className={mode === 'lumpsum' ? 'text-amber-500' : ''} />
          <span>One-Time Lumpsum</span>
        </button>
        <button
          onClick={() => setMode('hybrid')}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            mode === 'hybrid' 
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-md font-black' 
              : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Zap size={14} className={mode === 'hybrid' ? 'text-indigo-500' : ''} />
          <span>Hybrid (Seed + SIP)</span>
        </button>
      </div>

      {/* ASSET CLASS PRESETS */}
      <div className="space-y-2">
        <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest px-1">
          Asset Class Return Presets
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {PRESET_ASSETS.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => setRate(preset.rate)}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                rate === preset.rate 
                  ? 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-200 text-white dark:text-black shadow-md' 
                  : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-brand-500 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span className="block text-[10px] font-bold uppercase tracking-wider opacity-80">{preset.label}</span>
              <span className="text-sm font-mono font-black mt-0.5 block">{preset.rate}% CAGR</span>
            </button>
          ))}
        </div>
      </div>

      {/* INPUT SLIDERS GRID */}
      <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-850 shadow-sm space-y-5">
        
        {/* Lumpsum Seed Capital Input (If Lumpsum or Hybrid) */}
        {(mode === 'lumpsum' || mode === 'hybrid') && (
          <div className="space-y-2 animate-fade-in">
            <SafeNumberInput
              label={mode === 'hybrid' ? 'Initial Lumpsum Seed Capital' : 'One-time Investment Capital'}
              value={lumpsumAmount}
              onChange={setLumpsumAmount}
              max={LIMITS.INVESTMENT_MAX}
              placeholder="100000"
              unitType="currency"
            />
            <input 
              type="range" 
              min="10000" max="10000000" step="10000"
              value={Math.min(10000000, lumpsumAmount)}
              onChange={(e) => setLumpsumAmount(clampSafe(Number(e.target.value), 0, LIMITS.INVESTMENT_MAX))}
              className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
            />
            <div className="flex justify-between text-[8px] text-slate-400 font-bold uppercase">
              <span>₹10,000</span>
              <span>₹50 Lakhs</span>
              <span>₹1 Crore</span>
            </div>
          </div>
        )}

        {/* Monthly Investment Input (If SIP or Hybrid) */}
        {(mode === 'sip' || mode === 'hybrid') && (
          <div className="space-y-2 animate-fade-in">
            <SafeNumberInput
              label="Monthly SIP Commitment"
              value={monthlyInvestment}
              onChange={setMonthlyInvestment}
              max={LIMITS.INVESTMENT_MAX}
              placeholder="10000"
              unitType="currency"
            />
            <input 
              type="range" 
              min="500" max="500000" step="1000"
              value={Math.min(500000, monthlyInvestment)}
              onChange={(e) => setMonthlyInvestment(clampSafe(Number(e.target.value), 0, LIMITS.INVESTMENT_MAX))}
              className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
            />
            <div className="flex justify-between text-[8px] text-slate-400 font-bold uppercase">
              <span>₹500</span>
              <span>₹1 Lakh</span>
              <span>₹5 Lakhs</span>
            </div>
          </div>
        )}

        {/* Dynamic Rate & Duration Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Expected CAGR (%)</label>
              <span className="text-xs font-mono font-bold text-slate-800 dark:text-white">{rate}%</span>
            </div>
            <input 
              type="number" step="0.5" min="0.1" max="50"
              value={rate === 0 ? '' : rate}
              placeholder="12.5"
              onChange={(e) => setRate(e.target.value === '' ? 0 : clampSafe(parseFloat(e.target.value) || 0, 0, 50))}
              onBlur={() => setRate(clampSafe(rate || 12, 0.1, 50))}
              className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-mono font-bold outline-none focus:ring-2 focus:ring-brand-500/20 dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Tenure (Years)</label>
              <span className="text-xs font-mono font-bold text-slate-800 dark:text-white">{years} Yrs (Max 50)</span>
            </div>
            <input 
              type="number" min="1" max="50"
              value={years === 0 ? '' : years}
              placeholder="15"
              onChange={(e) => setYears(e.target.value === '' ? 0 : clampSafe(parseInt(e.target.value) || 0, 0, 50))}
              onBlur={() => setYears(clampSafe(years || 1, 1, 50))}
              className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-mono font-bold outline-none focus:ring-2 focus:ring-brand-500/20 dark:text-white"
            />
          </div>
        </div>

        {/* Step-up selector (If SIP or Hybrid) */}
        {(mode === 'sip' || mode === 'hybrid') && (
          <div className="space-y-2 animate-fade-in pt-1">
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-1">
              Annual SIP Step-up Multiplier
            </label>
            <div className="flex gap-1.5">
              {[0, 5, 10, 15, 20, 25].map(v => (
                <button 
                  key={v}
                  onClick={() => setStepUp(v)}
                  className={`flex-1 py-2 text-[10px] font-bold rounded-xl border transition-all ${
                    stepUp === v 
                      ? 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-200 text-white dark:text-black font-black' 
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 hover:border-brand-300'
                  }`}
                >
                  {v === 0 ? 'Fixed' : `+${v}%`}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STATUTORY LTCG TAX & INFLATION TOGGLES */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-900">
          
          {/* LTCG Tax Toggle */}
          <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase leading-none">12.5% LTCG Tax Impact</p>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1">
                {enableLtcgTax ? 'Taxed on gains > ₹1.25L' : 'Excluding tax impact'}
              </p>
            </div>
            <button 
              onClick={() => setEnableLtcgTax(!enableLtcgTax)}
              className={`w-10 h-6 rounded-full p-1 transition-colors ${enableLtcgTax ? 'bg-rose-500' : 'bg-slate-300 dark:bg-slate-700'} relative`}
            >
              <div className={`w-4 h-4 bg-white rounded-full transition-transform ${enableLtcgTax ? 'translate-x-4' : 'translate-x-0'}`} />
            </button>
          </div>

          {/* Inflation Toggle */}
          <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <RefreshCw size={14} className={`text-brand-500 ${adjustInflation ? 'animate-spin' : ''}`} style={{ animationDuration: '8s' }} />
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase leading-none">Inflation Discounting</p>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1">
                  {adjustInflation ? `Real Power @ ${inflationRate}%` : 'Nominal growth'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {adjustInflation && (
                <input 
                  type="number" min="1" max="15" value={inflationRate} 
                  onChange={(e) => setInflationRate(Number(e.target.value))}
                  className="w-10 p-1 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold text-center dark:text-white"
                />
              )}
              <button 
                onClick={() => setAdjustInflation(!adjustInflation)}
                className={`w-10 h-6 rounded-full p-1 transition-colors ${adjustInflation ? 'bg-brand-500' : 'bg-slate-300 dark:bg-slate-700'} relative`}
              >
                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${adjustInflation ? 'translate-x-4' : 'translate-x-0'}`} />
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* METRICS DISPLAY SUMMARY HUD CARD */}
      <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-3xl p-4 sm:p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 p-4 opacity-5 pointer-events-none">
          <Coins size={120} />
        </div>

        <div className="grid grid-cols-2 @md:grid-cols-4 md:grid-cols-4 gap-4 pb-6 border-b border-white/10 relative z-10 font-mono tabular-nums">
          <div className="min-w-0">
            <p className="text-[9px] font-sans text-slate-400 uppercase tracking-widest font-bold mb-1">Capital Invested</p>
            <p className="text-base sm:text-lg font-bold text-slate-200 break-words">₹{computation.totalInvested.toLocaleString('en-IN')}</p>
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-sans text-slate-400 uppercase tracking-widest font-bold mb-1">Gross Compound Gains</p>
            <p className="text-base sm:text-lg font-bold text-emerald-400 break-words">₹{computation.grossGains.toLocaleString('en-IN')}</p>
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-sans text-slate-400 uppercase tracking-widest font-bold mb-1">LTCG Tax Outgo (12.5%)</p>
            <p className="text-base sm:text-lg font-bold text-rose-400 break-words">
              {enableLtcgTax ? `-₹${computation.finalLtcgTax.toLocaleString('en-IN')}` : '₹0 (Exempt)'}
            </p>
          </div>
          <div>
            <p className="text-[9px] font-sans text-slate-400 uppercase tracking-widest font-bold mb-1">Wealth Multiplier</p>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-brand-500/20 text-brand-300 rounded-lg text-xs font-mono tabular-nums font-black border border-brand-500/30">
              <ArrowUpRight size={14} /> {computation.multiplier}x Yield
            </span>
          </div>
        </div>

        <div className="pt-6 relative z-10 grid grid-cols-1 @sm:grid-cols-2 md:grid-cols-2 gap-6 items-end">
          <div className="min-w-0">
            <p className="text-[10px] text-brand-300 uppercase tracking-widest font-black mb-1">
              Estimated Net Maturity Corpus
            </p>
            <p className="text-2xl sm:text-3xl @lg:text-4xl font-mono tabular-nums font-black tracking-tight text-white break-words">
              ₹{computation.postTaxCorpus.toLocaleString('en-IN')}
            </p>
            {enableLtcgTax && (
              <p className="text-[10px] text-slate-400 mt-1 font-mono tabular-nums">
                * Gross Value: ₹{computation.grossCorpus.toLocaleString('en-IN')} less ₹{computation.finalLtcgTax.toLocaleString('en-IN')} LTCG Tax.
              </p>
            )}
          </div>

          {adjustInflation && (
            <div className="p-3.5 bg-white/5 border border-white/10 rounded-2xl min-w-0">
              <p className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">
                Real Purchasing Power Equivalent
              </p>
              <p className="text-xl sm:text-2xl font-mono tabular-nums font-bold text-teal-300 mt-0.5 break-words">
                ₹{computation.realCorpus.toLocaleString('en-IN')}
              </p>
              <p className="text-[9px] text-slate-400 mt-0.5 italic">
                Equivalent buying power today discounted at {inflationRate}% inflation over {years} years.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* VISUALIZATION TABS (CHART vs TABLE vs RATIO) */}
      <div className="bg-white dark:bg-slate-950 p-4 sm:p-5 border border-slate-200 dark:border-slate-850 rounded-2xl space-y-4">
        
        <div className="flex flex-col @sm:flex-row sm:flex-row @sm:items-center sm:items-center justify-between border-b border-slate-200 dark:border-slate-900 pb-3 gap-2.5">
          <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <BarChart2 size={16} className="text-brand-500" /> Capital Growth Trajectory
          </h4>

          <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl gap-1">
            <button
              onClick={() => setActiveView('chart')}
              className={`flex-1 sm:flex-initial min-h-[36px] px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer ${
                activeView === 'chart' 
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <TrendingUp size={12} /> Chart
            </button>
            <button
              onClick={() => setActiveView('breakdown')}
              className={`flex-1 sm:flex-initial min-h-[36px] px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer ${
                activeView === 'breakdown' 
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <PieIcon size={12} /> Ratio
            </button>
            <button
              onClick={() => setActiveView('table')}
              className={`flex-1 sm:flex-initial min-h-[36px] px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer ${
                activeView === 'table' 
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <Table size={12} /> Yearly Table
            </button>
          </div>
        </div>

        {/* VIEW 1: RECHARTS AREA CHART */}
        {activeView === 'chart' && (
          <div className="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={computation.chartData}>
                <defs>
                  <linearGradient id="colorPostTax" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorReal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#1a1a1a' : '#f1f5f9'} />
                <XAxis dataKey="year" stroke="#888888" fontSize={9} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={9} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${(val / 100000).toFixed(0)}L`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: isDarkMode ? '#0a0a0a' : '#fff', borderRadius: '12px', border: isDarkMode ? '1px solid #1a1a1a' : '1px solid #e2e8f0', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                  formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`]}
                  labelStyle={{ color: isDarkMode ? '#a3a3a3' : '#64748b', fontSize: '10px', textTransform: 'uppercase' }}
                />
                <Area type="monotone" dataKey="postTaxValue" name="Post-Tax Corpus" stroke="#14b8a6" strokeWidth={3} fill="url(#colorPostTax)" animationDuration={1000} />
                {adjustInflation && (
                  <Area type="monotone" dataKey="realValue" name="Real Purchasing Power" stroke="#6366f1" strokeWidth={2} strokeDasharray="3 3" fill="url(#colorReal)" />
                )}
                <Area type="monotone" dataKey="invested" name="Principal Capital" stroke={isDarkMode ? '#525252' : '#94a3b8'} strokeWidth={1.5} strokeDasharray="4 4" fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* VIEW 2: DONUT RATIO */}
        {activeView === 'breakdown' && (
          <div className="h-56 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={donutData} 
                  cx="50%" cy="50%" 
                  innerRadius={55} outerRadius={75} 
                  paddingAngle={5} 
                  dataKey="value"
                >
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} 
                  itemStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }} 
                  formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Net Multiplier</span>
              <span className="text-2xl font-mono tabular-nums font-black text-slate-900 dark:text-white">
                {computation.multiplier}x
              </span>
            </div>
          </div>
        )}

        {/* VIEW 3: DETAILED YEARLY PROJECTION (Dual-View: Mobile Card Stack <640px & Full Table >=640px) */}
        {activeView === 'table' && (
          <div>
            {/* Mobile Card Stack (< 640px) */}
            <div className="@sm:hidden sm:hidden space-y-2.5 max-h-80 overflow-y-auto custom-scrollbar pr-1">
              {computation.tableData.map((row) => (
                <div key={row.year} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-white/[0.08] space-y-2 font-mono tabular-nums">
                  <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-white/[0.06] pb-1.5">
                    <span className="text-xs font-black text-slate-900 dark:text-white">Year {row.year}</span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Net: ₹{row.postTaxCorpus.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-[9px] font-sans uppercase text-slate-400 block">Invested Capital</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">₹{row.cumulativeInvested.toLocaleString('en-IN')}</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-sans uppercase text-slate-400 block">Gross Corpus</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">₹{row.grossCorpus.toLocaleString('en-IN')}</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-sans uppercase text-rose-500 block">LTCG Tax</span>
                      <span className="font-semibold text-rose-500">₹{row.ltcgTax.toLocaleString('en-IN')}</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-sans uppercase text-brand-600 dark:text-brand-400 block">Real Power</span>
                      <span className="font-bold text-brand-600 dark:text-brand-400">₹{row.realPurchasingPower.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Tablet & Desktop Full Table (>= 640px) */}
            <div className="hidden @sm:block sm:block overflow-x-auto max-h-72 custom-scrollbar">
              <table className="w-full text-left text-xs font-mono tabular-nums">
                <thead className="bg-slate-50 dark:bg-slate-900 text-[10px] font-sans font-black uppercase text-slate-400 sticky top-0 z-10">
                  <tr>
                    <th className="p-2.5">Year</th>
                    <th className="p-2.5 text-right">Invested Cap</th>
                    <th className="p-2.5 text-right">Gross Value</th>
                    <th className="p-2.5 text-right">LTCG Tax</th>
                    <th className="p-2.5 text-right text-emerald-600 dark:text-emerald-400">Post-Tax Value</th>
                    <th className="p-2.5 text-right text-brand-600 dark:text-brand-400">Real Power</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-900 text-slate-700 dark:text-slate-300">
                  {computation.tableData.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40">
                      <td className="p-2.5 font-bold text-slate-900 dark:text-white">Yr {row.year}</td>
                      <td className="p-2.5 text-right">₹{row.cumulativeInvested.toLocaleString('en-IN')}</td>
                      <td className="p-2.5 text-right">₹{row.grossCorpus.toLocaleString('en-IN')}</td>
                      <td className="p-2.5 text-right text-rose-500">₹{row.ltcgTax.toLocaleString('en-IN')}</td>
                      <td className="p-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400">₹{row.postTaxCorpus.toLocaleString('en-IN')}</td>
                      <td className="p-2.5 text-right font-bold text-brand-600 dark:text-brand-400">₹{row.realPurchasingPower.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* MILESTONE GOAL ARCHITECT & BACK-CALCULATOR */}
      <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Target className="text-emerald-500" size={20} />
            <div>
              <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Milestone Goal Back-Calculator</h4>
              <p className="text-[10px] text-slate-400">Determine exact monthly SIP or Lumpsum required to reach target</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <SafeNumberInput
              label="Target Financial Goal"
              value={targetGoal}
              onChange={setTargetGoal}
              max={LIMITS.INVESTMENT_MAX}
              placeholder="10000000"
              unitType="currency"
            />
            <input 
              type="range" min="500000" max="100000000" step="500000"
              value={Math.min(100000000, targetGoal)} 
              onChange={(e) => setTargetGoal(clampSafe(Number(e.target.value), 0, LIMITS.INVESTMENT_MAX))}
              className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
            />
            <div className="flex justify-between text-[8px] text-slate-400 font-bold uppercase tracking-wide px-1">
              <span>5 Lakhs</span>
              <span>1 Crore</span>
              <span>10 Crores</span>
            </div>
          </div>

          <div className="p-4 bg-brand-50/60 dark:bg-brand-950/20 border border-brand-200/50 dark:border-brand-900/30 rounded-xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                  To hit <strong className="text-slate-900 dark:text-white">₹{targetGoal.toLocaleString()}</strong> in <strong className="text-slate-900 dark:text-white">{years} years</strong> at <strong className="text-slate-900 dark:text-white">{rate}% CAGR</strong>:
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <div className="bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-brand-500/20 shadow-sm">
                    <span className="text-[9px] text-slate-400 uppercase font-bold block">Required Monthly SIP</span>
                    <span className="text-sm font-mono font-black text-brand-600 dark:text-brand-400">
                      ₹{computation.requiredSIP.toLocaleString()}/mo
                    </span>
                  </div>
                  <div className="bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-amber-500/20 shadow-sm">
                    <span className="text-[9px] text-slate-400 uppercase font-bold block">OR Required Lumpsum Today</span>
                    <span className="text-sm font-mono font-black text-amber-600 dark:text-amber-400">
                      ₹{computation.requiredLumpsum.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 shrink-0">
                {profile && onUpdateProfile && targetGoal > 0 && (
                  <button
                    onClick={() => {
                      const newGoal = {
                        id: `sip_goal_${Date.now()}`,
                        name: `Wealth Plan (${years}y)`,
                        targetAmount: targetGoal,
                        currentAmount: computation.postTaxCorpus,
                        targetDate: new Date(Date.now() + years * 365 * 24 * 3600 * 1000).toISOString().split('T')[0],
                        category: 'Retirement' as const
                      };
                      const updatedGoals = [...(profile.goals || []), newGoal];
                      onUpdateProfile({
                        ...profile,
                        goals: updatedGoals
                      });
                      setAutofillSuccessMsg(`Successfully committed goal of ₹${targetGoal.toLocaleString()} to your Live Dashboard!`);
                      setTimeout(() => setAutofillSuccessMsg(null), 4000);
                    }}
                    className="px-3.5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <Sparkles size={12} /> Sync Goal to Dashboard
                  </button>
                )}

                {onConsultPathway && (
                  <button
                    onClick={handleTriggerAIConsult}
                    className="px-3.5 py-2 bg-slate-900 hover:bg-black text-white dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all shadow-sm active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <MessageSquare size={12} className="text-brand-400" /> Consult CA on Portfolio Selection
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Equities, SIP & RBI Rate Pulse via treg */}
      <LiveMarketPulse
        defaultCategory="Equities"
        compact={true}
        contextLabel="Live Equities, SIP & Macro Benchmarks"
        onConsultCA={onConsultPathway}
      />

    </div>
  );
};

export default SIPCalculator;
