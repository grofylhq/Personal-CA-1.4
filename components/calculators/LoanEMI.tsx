import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { 
  Percent, Wallet, Info, Calendar, Sparkles, TrendingDown, 
  HelpCircle, ArrowUpRight, ArrowRight, ShieldCheck 
} from 'lucide-react';

import { UserProfile } from '../../types';
import { CheckCircle2 } from 'lucide-react';
import { formatIndianUnits, clampSafe, LIMITS } from '../../utils/numberLimits';
import { SafeNumberInput } from '../common/SafeNumberInput';

interface Props { 
  initialData?: any; 
  profile?: UserProfile;
  onUpdateProfile?: (profile: UserProfile) => void;
}

const LoanEMICalculator: React.FC<Props> = ({ initialData, profile, onUpdateProfile }) => {
  const [principal, setPrincipal] = useState<number>(initialData?.amount || 0); // 0 default for clean slate
  const [rate, setRate] = useState<number>(initialData?.rate || 8.5); // 8.5% default
  const [tenure, setTenure] = useState<number>(initialData?.tenure || 20); // 20 years default
  const [autofillSuccessMsg, setAutofillSuccessMsg] = useState<string | null>(null);
  
  // Prepayment Simulator Inputs
  const [monthlyPrepay, setMonthlyPrepay] = useState<number>(0); // Recurring monthly extra
  const [yearlyPrepay, setYearlyPrepay] = useState<number>(0); // Extra paid once every year

  const handleAutofillFromProfile = () => {
    if (!profile) return;
    
    // Map total outstanding liabilities (e.g. homeLoan or other liabilities)
    const homeLoan = profile.liabilities?.homeLoan || 0;
    const personalLoan = profile.liabilities?.personalLoan || 0;
    const totalBorrowing = homeLoan + personalLoan;
    
    if (totalBorrowing > 0) {
      setPrincipal(totalBorrowing);
      setRate(homeLoan >= personalLoan ? 8.5 : 12.0);
    } else {
      setPrincipal(1500000); // generic default
      setRate(8.5);
    }
    
    setAutofillSuccessMsg(`Successfully synchronized values with ${profile.name}'s profile: Principal Loan Outstanding (₹${(totalBorrowing || 1500000).toLocaleString()})!`);
    setTimeout(() => {
      setAutofillSuccessMsg(null);
    }, 5000);
  };

  const handleResetInputs = () => {
    setPrincipal(0);
    setRate(8.5);
    setTenure(20);
    setMonthlyPrepay(0);
    setYearlyPrepay(0);
  };

  const [result, setResult] = useState<any>(null);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    // 1. Calculations without prepayment (strictly bounded to prevent infinite loops)
    const safeTenure = clampSafe(tenure, 1, LIMITS.LOAN_YEARS_MAX);
    const safeRate = clampSafe(rate, 0.1, LIMITS.PERCENTAGE_MAX);
    const safePrincipal = clampSafe(principal, 0, LIMITS.LOAN_PRINCIPAL_MAX);
    const r = safeRate / 12 / 100;
    const totalMonthsStandard = Math.min(480, safeTenure * 12);
    const emiStandard = safePrincipal > 0 && r > 0 && totalMonthsStandard > 0
      ? (safePrincipal * r * Math.pow(1 + r, totalMonthsStandard)) / (Math.pow(1 + r, totalMonthsStandard) - 1)
      : 0;
    
    // 2. Calculations with Prepayments & Schedule Building
    let remainingBalance = safePrincipal;
    let remainingBalanceStandard = safePrincipal;
    let prepaySchedule = [];
    let standardScheduleData = [];
    
    let totalInterestPaid = 0;
    let totalInterestPaidStandard = 0;
    let totalPrepaymentsMade = 0;
    let actualMonthsPaid = 0;
    let emiSavedCount = 0;

    let yearBalanceData = [];

    // Monthly iterative simulation
    for (let month = 1; month <= totalMonthsStandard; month++) {
      // Standard loan simulation
      if (remainingBalanceStandard > 0) {
        const interestStandard = remainingBalanceStandard * r;
        const principalStandard = Math.min(remainingBalanceStandard, emiStandard - interestStandard);
        totalInterestPaidStandard += interestStandard;
        remainingBalanceStandard -= principalStandard;
      }

      // Prepayment-aware loan simulation
      if (remainingBalance > 0) {
        actualMonthsPaid++;
        const interestMonth = remainingBalance * r;
        let principalMonth = Math.min(remainingBalance, emiStandard - interestMonth);
        remainingBalance -= principalMonth;
        totalInterestPaid += interestMonth;

        // Apply prepayments if any balance is still left
        if (remainingBalance > 0) {
          // Recurring monthly prepay
          if (monthlyPrepay > 0) {
            const actualPrepay = Math.min(remainingBalance, monthlyPrepay);
            remainingBalance -= actualPrepay;
            totalPrepaymentsMade += actualPrepay;
          }
          
          // Yearly prepayment (Applied every 12th month)
          if (yearlyPrepay > 0 && month % 12 === 0) {
            const actualYearly = Math.min(remainingBalance, yearlyPrepay);
            remainingBalance -= actualYearly;
            totalPrepaymentsMade += actualYearly;
          }
        }
      }

      // Record year-end data for chart and schedule
      if (month % 12 === 0 || month === totalMonthsStandard || remainingBalance <= 0) {
        const yearIndex = Math.ceil(month / 12);
        
        // Push only unique year metrics
        if (yearBalanceData.filter(d => d.year === `Yr ${yearIndex}`).length === 0) {
          yearBalanceData.push({
            year: `Yr ${yearIndex}`,
            balance: Math.round(Math.max(0, remainingBalance)),
            standardBalance: Math.round(Math.max(0, remainingBalanceStandard))
          });
        }
      }

      if (remainingBalance <= 0 && remainingBalanceStandard <= 0) {
        break;
      }
    }

    // Amortization Table creation (by Year)
    let tempBalance = principal;
    let tableSchedule = [];
    let runningInterest = 0;
    let runningPrincipal = 0;
    let runningPrepayments = 0;

    for (let month = 1; month <= actualMonthsPaid; month++) {
      const interestMonth = tempBalance * r;
      let principalMonth = Math.min(tempBalance, emiStandard - interestMonth);
      tempBalance -= principalMonth;
      runningInterest += interestMonth;
      runningPrincipal += principalMonth;

      let monthlyPrepPaid = 0;
      let yearlyPrepPaid = 0;

      if (tempBalance > 0) {
        if (monthlyPrepay > 0) {
          monthlyPrepPaid = Math.min(tempBalance, monthlyPrepay);
          tempBalance -= monthlyPrepPaid;
          runningPrepayments += monthlyPrepPaid;
        }
        if (yearlyPrepay > 0 && month % 12 === 0) {
          yearlyPrepPaid = Math.min(tempBalance, yearlyPrepay);
          tempBalance -= yearlyPrepPaid;
          runningPrepayments += yearlyPrepPaid;
        }
      }

      // At year end, record detailed row for the schedule
      if (month % 12 === 0 || tempBalance <= 0 || month === actualMonthsPaid) {
        const yearIndex = Math.ceil(month / 12);
        tableSchedule.push({
          year: yearIndex,
          startingBalance: Math.round(tempBalance + runningPrincipal + runningPrepayments),
          principalRepaid: Math.round(runningPrincipal),
          interestPaid: Math.round(runningInterest),
          prepayments: Math.round(runningPrepayments),
          endingBalance: Math.round(Math.max(0, tempBalance))
        });
        // reset running variables for next year
        runningInterest = 0;
        runningPrincipal = 0;
        runningPrepayments = 0;
      }

      if (tempBalance <= 0) break;
    }

    const interestSaved = Math.max(0, totalInterestPaidStandard - totalInterestPaid);
    const monthsSaved = totalMonthsStandard - actualMonthsPaid;
    const yearsSaved = (monthsSaved / 12).toFixed(1);

    setResult({
      emi: Math.round(emiStandard),
      totalPayableStandard: Math.round(emiStandard * totalMonthsStandard),
      totalInterestStandard: Math.round(totalInterestPaidStandard),
      totalPayableWithPrepay: Math.round(principal + totalInterestPaid + totalPrepaymentsMade),
      totalInterestWithPrepay: Math.round(totalInterestPaid),
      interestSaved: Math.round(interestSaved),
      monthsSaved,
      yearsSaved,
      totalPrepaymentsMade: Math.round(totalPrepaymentsMade),
      actualMonthsPaid,
      actualYearsPaid: (actualMonthsPaid / 12).toFixed(1)
    });

    setSchedule(tableSchedule);
    setChartData(yearBalanceData);

  }, [principal, rate, tenure, monthlyPrepay, yearlyPrepay]);

  const isDarkMode = document.documentElement.classList.contains('dark');

  return (
    <div className="space-y-6 animate-slide-up pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
         <div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">Smart Loan Architect</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Amortization scheduler & Prepayment optimization</p>
         </div>
         <div className="flex items-center gap-3">
            <button 
              onClick={handleResetInputs}
              className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
            >
              Reset Inputs
            </button>
            <div className="w-10 h-10 rounded-full bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
               <Percent size={20} />
            </div>
         </div>
      </div>

      {profile && (
        <div className="p-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-150 dark:border-white/5 rounded-2xl space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Sparkles size={14} className="text-brand-500 animate-pulse" />
              <p className="text-[11px] text-slate-650 dark:text-slate-350 font-medium">
                Connected ledger found for <strong className="text-slate-800 dark:text-white">{profile.name}</strong>.
              </p>
            </div>
            <button
              onClick={handleAutofillFromProfile}
              className="px-3 py-1.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-[10px] uppercase tracking-wider rounded-xl transition-all shadow-sm shrink-0"
            >
              Sync Personal CFO Data
            </button>
          </div>
          {autofillSuccessMsg && (
            <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 animate-fade-in">
              <CheckCircle2 size={12} className="shrink-0" />
              <span>{autofillSuccessMsg}</span>
            </div>
          )}
        </div>
      )}

      <div className="space-y-4">
        {/* Principal input */}
        <div className="space-y-2">
          <SafeNumberInput
            label="Loan Principal Amount"
            value={principal}
            onChange={setPrincipal}
            max={LIMITS.LOAN_PRINCIPAL_MAX}
            placeholder="1500000"
            unitType="currency"
          />
          <input 
            type="range" min="0" max="25000000" step="100000"
            value={Math.min(25000000, principal)} 
            onChange={(e) => setPrincipal(clampSafe(Number(e.target.value), 0, LIMITS.LOAN_PRINCIPAL_MAX))} 
            className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500" 
          />
          <div className="flex justify-between text-[8px] text-slate-400 font-bold uppercase">
            <span>₹0</span>
            <span>₹50 Lakhs</span>
            <span>₹2.5 Crores</span>
          </div>
        </div>

        {/* Rate and tenure Inputs */}
        <div className="grid grid-cols-2 gap-4">
           <div>
              <div className="flex justify-between items-center mb-1.5 px-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Interest Rate (% p.a.)</label>
                {rate > 0 && <span className="text-[9.5px] font-mono font-bold text-emerald-600 dark:text-emerald-400">{rate}%</span>}
              </div>
              <input 
                type="number" step="0.05" min="0.1" max="40"
                value={rate === 0 ? '' : rate} 
                placeholder="8.5"
                onChange={(e) => setRate(e.target.value === '' ? 0 : clampSafe(parseFloat(e.target.value) || 0, 0, 40))} 
                onBlur={() => setRate(clampSafe(rate || 8.5, 0.1, 40))}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-sm outline-none dark:text-white" 
              />
           </div>
           <div>
              <div className="flex justify-between items-center mb-1.5 px-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tenure (Years)</label>
                {tenure > 0 && <span className="text-[9.5px] font-mono font-bold text-emerald-600 dark:text-emerald-400">{tenure} Yrs (Max 40)</span>}
              </div>
              <input 
                type="number" min="1" max={LIMITS.LOAN_YEARS_MAX}
                value={tenure === 0 ? '' : tenure} 
                placeholder="20"
                onChange={(e) => setTenure(e.target.value === '' ? 0 : clampSafe(parseInt(e.target.value) || 0, 0, LIMITS.LOAN_YEARS_MAX))} 
                onBlur={() => setTenure(clampSafe(tenure || 1, 1, LIMITS.LOAN_YEARS_MAX))}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-sm outline-none dark:text-white" 
              />
           </div>
        </div>

        {/* Dynamic Prepayments Simulator Panel */}
        <div className="p-4 bg-brand-500/5 dark:bg-brand-500/5 rounded-2xl border border-brand-500/10 space-y-4">
          <p className="text-[10px] font-black uppercase tracking-widest text-brand-600 dark:text-brand-400 flex items-center gap-1.5">
            <Sparkles size={12} /> Prepayment Interest Saver Simulation
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
               <div className="flex justify-between items-center px-1">
                 <label className="block text-[10px] font-bold text-slate-400 uppercase">Monthly Extra (₹)</label>
                 {monthlyPrepay > 0 && <span className="text-[9.5px] font-mono font-bold text-emerald-600 dark:text-emerald-400">{formatIndianUnits(monthlyPrepay)}/mo</span>}
               </div>
               <input 
                 type="number" 
                 max={LIMITS.CURRENCY_MAX}
                 maxLength={15}
                 value={monthlyPrepay || ''} 
                 onChange={(e) => setMonthlyPrepay(clampSafe(parseInt(e.target.value) || 0, 0, LIMITS.CURRENCY_MAX))} 
                 placeholder="Extra paid each month"
                 className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-xl font-semibold text-xs outline-none dark:text-white focus:ring-1 focus:ring-brand-500"
               />
               <p className="text-[9px] text-slate-400 px-1">e.g. adding ₹5,000 extra directly with your monthly EMI</p>
            </div>

            <div className="space-y-1">
               <div className="flex justify-between items-center px-1">
                 <label className="block text-[10px] font-bold text-slate-400 uppercase">Yearly Extra (₹)</label>
                 {yearlyPrepay > 0 && <span className="text-[9.5px] font-mono font-bold text-emerald-600 dark:text-emerald-400">{formatIndianUnits(yearlyPrepay)}/yr</span>}
               </div>
               <input 
                 type="number" 
                 max={LIMITS.CURRENCY_MAX}
                 maxLength={15}
                 value={yearlyPrepay || ''} 
                 onChange={(e) => setYearlyPrepay(clampSafe(parseInt(e.target.value) || 0, 0, LIMITS.CURRENCY_MAX))} 
                 placeholder="e.g. Yearly bonus payout"
                 className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-xl font-semibold text-xs outline-none dark:text-white focus:ring-1 focus:ring-brand-500"
               />
               <p className="text-[9px] text-slate-400 px-1">e.g. ₹1 Lakh paid once a year directly to principal</p>
            </div>
          </div>
        </div>
      </div>

      {result && (
        <div className="space-y-5 animate-fade-in">
          {/* Main Repayment Badge stats */}
          <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-7 text-white shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5"><TrendingDown size={100} /></div>
            
            <div className="grid grid-cols-1 @sm:grid-cols-2 sm:grid-cols-2 gap-4 mb-4 pb-4 border-b border-white/10 relative z-10">
               <div className="min-w-0">
                  <p className="text-slate-400 text-[10px] uppercase font-black tracking-wider mb-1">Standard Monthly EMI</p>
                  <h4 className="text-2xl sm:text-4xl font-mono tabular-nums font-black text-white break-words">₹{result.emi.toLocaleString('en-IN')}</h4>
               </div>
               {result.interestSaved > 0 && (
                 <div className="@sm:text-right sm:text-right min-w-0">
                    <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full text-[10px] font-extrabold text-emerald-400 uppercase tracking-widest mb-1.5">
                      <ShieldCheck size={12} /> Optimization Active
                    </span>
                    <p className="text-slate-400 text-[10px] uppercase font-black block mb-0.5">Interest Wealth Saved u/s Prepay</p>
                    <p className="text-xl sm:text-2xl font-mono tabular-nums font-bold text-emerald-400 break-words">₹{result.interestSaved.toLocaleString('en-IN')}</p>
                 </div>
               )}
            </div>

            <div className="grid grid-cols-2 @md:grid-cols-4 md:grid-cols-4 gap-4 text-xs relative z-10 pt-2 font-mono tabular-nums">
               <div>
                  <p className="text-slate-400 text-[9px] font-sans uppercase font-bold mb-1">Standard Net Interest</p>
                  <p className="font-bold text-slate-200">₹{result.totalInterestStandard.toLocaleString('en-IN')}</p>
               </div>
               <div>
                  <p className="text-slate-400 text-[9px] font-sans uppercase font-bold mb-1">Amortized Interest</p>
                  <p className="font-bold text-slate-200">₹{result.totalInterestWithPrepay.toLocaleString('en-IN')}</p>
               </div>
               <div>
                  <p className="text-slate-400 text-[9px] font-sans uppercase font-bold mb-1">Actual Loan Period</p>
                  <p className="font-bold text-indigo-300">{result.actualYearsPaid} Years <span className="opacity-65 text-[10px]">({result.actualMonthsPaid}m)</span></p>
               </div>
               <div>
                  <p className="text-slate-400 text-[9px] font-sans uppercase font-bold mb-1">Time Period Saved</p>
                  <p className="font-bold text-indigo-300">{result.yearsSaved} Years <span className="opacity-65 text-[10px]">({result.monthsSaved}m)</span></p>
               </div>
            </div>
          </div>

          {/* Visual Recharts Area Chart */}
          <div className="bg-white dark:bg-slate-950 p-4 border border-slate-200 dark:border-slate-900 rounded-2xl">
             <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest mb-3 px-1">Debt Reduction Amortization Path</p>
             <div className="h-44 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={chartData}>
                   <defs>
                     <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="5%" stopColor="#a855f7" stopOpacity={0.25}/>
                       <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                     </linearGradient>
                   </defs>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#1a1a1a' : '#f1f5f9'} />
                   <XAxis dataKey="year" stroke="#888888" fontSize={9} tickLine={false} axisLine={false} />
                   <YAxis stroke="#888888" fontSize={9} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${(val / 100000).toFixed(0)}L`} />
                   <Tooltip 
                     contentStyle={{ backgroundColor: isDarkMode ? '#0a0a0a' : '#fff', borderRadius: '12px', border: isDarkMode ? '1px solid #1a1a1a' : 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                     formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`]}
                     labelStyle={{ color: isDarkMode ? '#666' : '#999', fontSize: '10px', textTransform: 'uppercase' }}
                   />
                   <Area type="monotone" dataKey="balance" name="With Prepayments" stroke="#a855f7" strokeWidth={3} fill="url(#colorBalance)" animationDuration={1000} />
                   <Area type="monotone" dataKey="standardBalance" name="Standard EMI Plan" stroke={isDarkMode ? '#404040' : '#94a3b8'} strokeWidth={1} strokeDasharray="4 4" fill="none" />
                 </AreaChart>
               </ResponsiveContainer>
             </div>
          </div>

          {/* Amortization Schedule (Dual-View: Mobile Card Stack <640px & Full Table >=640px) */}
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-2xl overflow-hidden shadow-xs">
             <div className="p-4 border-b border-slate-200 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
                   <Calendar size={11} /> Detailed Amortization Timeline (Yearly)
                </p>
                <span className="text-[8px] bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold px-2 py-0.5 rounded-full uppercase">Computed</span>
             </div>
             
             {/* Mobile Card Stack (< 640px) */}
             <div className="@sm:hidden sm:hidden p-3 space-y-2.5 max-h-80 overflow-y-auto custom-scrollbar">
                {schedule.map((row) => (
                  <div key={row.year} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-white/[0.08] space-y-2 font-mono tabular-nums">
                    <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-white/[0.06] pb-1.5">
                      <span className="text-xs font-black text-slate-900 dark:text-white">Year {row.year}</span>
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Closing: ₹{row.endingBalance.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <span className="text-[9px] font-sans uppercase text-slate-400 block">Opening Balance</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">₹{row.startingBalance.toLocaleString('en-IN')}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-sans uppercase text-emerald-600 dark:text-emerald-400 block">Principal Paid</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{row.principalRepaid.toLocaleString('en-IN')}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-sans uppercase text-rose-500 block">Interest Paid</span>
                        <span className="font-bold text-rose-500">₹{row.interestPaid.toLocaleString('en-IN')}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-sans uppercase text-purple-500 block">Prepayments</span>
                        <span className="font-bold text-purple-500">{row.prepayments > 0 ? `₹${row.prepayments.toLocaleString('en-IN')}` : '—'}</span>
                      </div>
                    </div>
                  </div>
                ))}
             </div>

             {/* Tablet & Desktop Full Table (>= 640px) */}
             <div className="hidden @sm:block sm:block overflow-x-auto max-h-96 custom-scrollbar">
                <table className="w-full text-left text-xs border-collapse font-mono tabular-nums">
                   <thead className="sticky top-0 z-10">
                      <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-850 text-[10px] text-slate-400 uppercase font-sans font-bold tracking-wider">
                         <th className="py-2.5 px-4">Year</th>
                         <th className="py-2.5 px-4 text-right">Start Balance</th>
                         <th className="py-2.5 px-4 text-right">Principal Paid</th>
                         <th className="py-2.5 px-4 text-right">Interest Paid</th>
                         <th className="py-2.5 px-4 text-right">Prepayments</th>
                         <th className="py-2.5 px-4 text-right">End Balance</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100/50 dark:divide-slate-850">
                      {schedule.map((row) => (
                         <tr key={row.year} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors font-medium">
                            <td className="py-2 px-4 text-slate-500 dark:text-slate-400 font-bold">Yr {row.year}</td>
                            <td className="py-2 px-4 text-right">₹{row.startingBalance.toLocaleString('en-IN')}</td>
                            <td className="py-2 px-4 text-right text-emerald-500">₹{row.principalRepaid.toLocaleString('en-IN')}</td>
                            <td className="py-2 px-4 text-right text-rose-500">₹{row.interestPaid.toLocaleString('en-IN')}</td>
                            <td className="py-2 px-4 text-right text-purple-500">
                              {row.prepayments > 0 ? `₹${row.prepayments.toLocaleString('en-IN')}` : '-'}
                            </td>
                            <td className="py-2 px-4 text-right font-bold text-slate-850 dark:text-slate-200">₹{row.endingBalance.toLocaleString('en-IN')}</td>
                         </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>

          {/* CA Professional Tip */}
          <div className="p-4 bg-purple-50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/30 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
             <div className="flex items-start gap-3">
               <Info size={16} className="text-purple-500 shrink-0 mt-0.5" />
               <div className="text-[11px] text-purple-700 dark:text-purple-400 leading-relaxed">
                  <span className="font-bold">Home Loan Tax Benefit (Sect. 24b & 80C):</span> Interest repayment up to <span className="font-bold">₹2,00,000 per annum</span> is fully deductible under Section 24(b) from your house property income under the Old Tax Regime. Principal repayment is also eligible for deduction up to <span className="font-bold">₹1,500,000 u/s 80C</span>. Prepaying early in the loan tenure dramatically saves more interest because interest is computed on your outstanding principal.
               </div>
             </div>
             {profile && onUpdateProfile && principal > 0 && (
               <button
                 onClick={() => {
                   const updatedLiabilities = {
                     ...(profile.liabilities || {}),
                     homeLoan: principal
                   };
                   onUpdateProfile({
                     ...profile,
                     liabilities: updatedLiabilities
                   });
                   setAutofillSuccessMsg(`Successfully synced Home Loan liability of ₹${principal.toLocaleString()} to your Live Profile & Dashboard!`);
                   setTimeout(() => setAutofillSuccessMsg(null), 4000);
                 }}
                 className="shrink-0 px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all shadow-md active:scale-95 flex items-center gap-1.5"
               >
                 <Sparkles size={12} /> Sync to Live Liabilities
               </button>
             )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LoanEMICalculator;
