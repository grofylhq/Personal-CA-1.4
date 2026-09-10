import React, { useState, useEffect } from 'react';
import { ShieldCheck, TrendingUp, Lock, Calendar, Info, Award, Percent } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

import { UserProfile } from '../../types';
import { Sparkles, CheckCircle2 } from 'lucide-react';

interface Props { 
  initialData?: any; 
  profile?: UserProfile;
  onUpdateProfile?: (profile: UserProfile) => void;
}

const ELSSCalculator: React.FC<Props> = ({ initialData, profile, onUpdateProfile }) => {
  const [investment, setInvestment] = useState<number>(initialData?.amount || 150000);
  const [taxBracket, setTaxBracket] = useState<number>(30);
  const [customELSSReturn, setCustomELSSReturn] = useState<number>(14);
  const [years, setYears] = useState<number>(5);
  const [chartData, setChartData] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [autofillSuccessMsg, setAutofillSuccessMsg] = useState<string | null>(null);

  const handleAutofillFromProfile = () => {
    if (!profile) return;
    
    // Calculate active tax bracket based on annual income (profile.monthlyIncome * 12)
    const annualIncome = (profile.monthlyIncome || 0) * 12;
    let computedBracket = 5;
    if (annualIncome > 1500000) {
      computedBracket = 30;
    } else if (annualIncome > 1200000) {
      computedBracket = 20;
    } else if (annualIncome > 900000) {
      computedBracket = 15;
    } else if (annualIncome > 600000) {
      computedBracket = 10;
    }
    setTaxBracket(computedBracket);

    // Set remaining 80C capacity or standard EPF investment if available
    const epfPpf = profile.assets?.epf_ppf || 0;
    const remaining80C = Math.max(10000, 150000 - epfPpf);
    setInvestment(remaining80C);

    setAutofillSuccessMsg(`Successfully synchronized values with ${profile.name}'s profile: Tax Bracket (${computedBracket}%) and remaining 80C ELSS capacity (₹${remaining80C.toLocaleString()})!`);
    setTimeout(() => {
      setAutofillSuccessMsg(null);
    }, 5000);
  };

  useEffect(() => {
    // 1. Basic tax calculations
    const limitCappedInvestment = Math.min(150000, investment);
    const taxSaved = (limitCappedInvestment * taxBracket) / 100;
    const netCost = investment - taxSaved;

    // 2. Compound growth projections over years
    // Formulas: A = P * (1 + r)^t
    const data = [];
    for (let y = 1; y <= Math.max(years, 15); y++) {
      const elssValue = Math.round(investment * Math.pow(1 + customELSSReturn / 100, y));
      const ppfValue = Math.round(investment * Math.pow(1 + 7.1 / 100, y));
      const fdValue = Math.round(investment * Math.pow(1 + 6.5 / 100, y));
      
      data.push({
        year: `Yr ${y}`,
        ELSS: elssValue,
        PPF: ppfValue,
        'Tax FD': fdValue
      });
    }

    setChartData(data);

    // Current selected duration summary
    const finalELSS = investment * Math.pow(1 + customELSSReturn / 100, years);
    const finalPPF = investment * Math.pow(1 + 7.1 / 100, years);
    const finalFD = investment * Math.pow(1 + 6.5 / 100, years);

    setSummary({
      taxSaved,
      netCost,
      elssGain: Math.round(finalELSS - investment),
      ppfGain: Math.round(finalPPF - investment),
      fdGain: Math.round(finalFD - investment),
      finalELSS: Math.round(finalELSS),
      finalPPF: Math.round(finalPPF),
      finalFD: Math.round(finalFD)
    });
  }, [investment, taxBracket, customELSSReturn, years]);

  const isDarkMode = document.documentElement.classList.contains('dark');


  const handleResetInputs = () => {
    setInvestment(initialData?.amount || 150000);
    setTaxBracket(30);
    setCustomELSSReturn(14);
    setYears(5);
    setChartData([]);
    setSummary(null);
    setAutofillSuccessMsg(null);
  };
  return (
    <div className="space-y-6 animate-slide-up pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-4">
         <div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">ELSS Compounding Strategist</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Section 80C Equity Advantage Comparison</p>
         </div>
         <div className="flex items-center gap-3">
           <button 
             onClick={handleResetInputs}
             className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
           >
             Reset Inputs
           </button>
           <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <ShieldCheck size={20} />
         </div>
         </div>
      </div>

      {profile && (
        <div className="p-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-150 dark:border-white/5 rounded-2xl space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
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

      <div className="space-y-5">
        <div className="space-y-1">
           <div className="flex justify-between items-center mb-1">
             <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Investment Amount</label>
             <span className="text-sm font-bold text-slate-800 dark:text-slate-200">₹{investment.toLocaleString()}</span>
           </div>
           <input 
             type="range" 
             min="10000" max="300000" step="5000"
             value={investment} 
             onChange={(e) => setInvestment(Number(e.target.value))} 
             className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500" 
           />
           <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 px-1">* 80C statutory tax savings are capped at ₹1,50,000.</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
             <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">Your Tax Bracket (%)</label>
             <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                {[10, 20, 30].map(v => (
                  <button 
                    key={v} 
                    onClick={() => setTaxBracket(v)} 
                    className={`py-1.5 text-[10px] font-bold rounded-lg transition-all ${taxBracket === v ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400'}`}
                  >
                    {v}%
                  </button>
                ))}
             </div>
          </div>

          <div className="space-y-1">
             <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">ELSS Expected Growth (%)</label>
             <input 
               type="number" 
               min="8" max="25" step="0.5"
               value={customELSSReturn} 
               onChange={(e) => setCustomELSSReturn(Number(e.target.value))} 
               className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl font-bold text-xs outline-none dark:text-white text-center" 
             />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between items-center mb-1">
             <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Comparison Horizon</label>
             <span className="text-xs font-bold dark:text-white">{years} Years</span>
          </div>
          <input 
            type="range" min="3" max="15" step="1" 
            value={years} 
            onChange={(e) => setYears(Number(e.target.value))} 
            className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500" 
          />
        </div>
      </div>

      {summary && (
        <div className="space-y-6">
           {/* Visual Chart */}
           <div className="bg-white dark:bg-slate-950 p-4 border border-slate-100 dark:border-slate-900 rounded-2xl">
             <p className="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider mb-3">Projected Compounding Value Over Time</p>
             <div className="h-48 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={chartData.slice(0, years)}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#1a1a1a' : '#f1f5f9'} />
                   <XAxis dataKey="year" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                   <YAxis stroke="#888888" fontSize={9} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`} />
                   <Tooltip 
                     contentStyle={{ backgroundColor: isDarkMode ? '#0a0a0a' : '#fff', borderRadius: '12px', border: isDarkMode ? '1px solid #1a1a1a' : 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                     formatter={(value: number) => [`₹${value.toLocaleString()}`]}
                     labelStyle={{ color: isDarkMode ? '#666' : '#999', fontSize: '10px' }}
                   />
                   <Legend wrapperStyle={{ fontSize: '10px', marginTop: '10px' }} />
                   <Bar dataKey="ELSS" fill="#10b981" radius={[4, 4, 0, 0]} />
                   <Bar dataKey="PPF" fill="#6366f1" radius={[4, 4, 0, 0]} />
                   <Bar dataKey="Tax FD" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                 </BarChart>
               </ResponsiveContainer>
             </div>
           </div>

           {/* Tax Benefit Summary Badge */}
           <div className="p-5 bg-slate-900 dark:bg-slate-950 rounded-[2rem] text-white shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5"><ShieldCheck size={80} /></div>
              <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest mb-1">Immediate Tax Saved (Sec 80C)</p>
              <h4 className="text-4xl font-display font-bold text-emerald-400 mb-6">₹{summary.taxSaved.toLocaleString()}</h4>
              
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10 dark:border-slate-800">
                 <div className="flex items-start gap-2">
                    <Calendar size={14} className="text-brand-400 shrink-0 mt-0.5" />
                    <div>
                       <p className="text-slate-400 text-[10px] uppercase font-bold mb-0.5">Lock-in Period</p>
                       <p className="text-xs font-bold">3 Years (Shortest under 80C)</p>
                    </div>
                 </div>
                 <div className="flex items-start gap-2">
                    <TrendingUp size={14} className="text-brand-400 shrink-0 mt-0.5" />
                    <div>
                       <p className="text-slate-400 text-[10px] uppercase font-bold mb-0.5">Net Initial Outflow</p>
                       <p className="text-xs font-bold text-slate-200">₹{summary.netCost.toLocaleString()}</p>
                    </div>
                 </div>
              </div>
           </div>

           {/* Comparative Matrix Cards */}
           <div className="space-y-3">
             <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Instrument Comparison scorecard</h4>
             
             {/* ELSS Card */}
             <div className="p-4 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 dark:border-emerald-500/30 rounded-2xl">
               <div className="flex justify-between items-start">
                 <div className="flex items-center gap-2">
                   <Award size={16} className="text-emerald-500" />
                   <h5 className="text-xs font-bold text-emerald-800 dark:text-emerald-400">ELSS (Equity Linked Savings Scheme)</h5>
                 </div>
                 <span className="text-[10px] font-extrabold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full">Top Yield</span>
               </div>
               <div className="grid grid-cols-3 gap-2 mt-3 pt-2 border-t border-emerald-500/10 text-center">
                 <div>
                   <p className="text-[8px] uppercase font-bold text-slate-400">Projected Yield</p>
                   <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">₹{summary.finalELSS.toLocaleString()}</p>
                 </div>
                 <div>
                   <p className="text-[8px] uppercase font-bold text-slate-400">Lock-In</p>
                   <p className="text-xs font-bold text-slate-700 dark:text-slate-300">3 Years</p>
                 </div>
                 <div>
                   <p className="text-[8px] uppercase font-bold text-slate-400">Taxability</p>
                   <p className="text-[10px] font-bold text-slate-700 dark:text-slate-300">12.5% LTCG *</p>
                 </div>
               </div>
               <p className="text-[9px] text-slate-500 mt-2 leading-relaxed">
                 * Gains up to ₹1.25 Lakhs per year across all equities are fully tax-free. Only excess is taxed at 12.5%.
               </p>
             </div>

             {/* PPF Card */}
             <div className="p-4 bg-indigo-500/5 dark:bg-indigo-500/10 border border-indigo-500/10 dark:border-indigo-500/20 rounded-2xl">
               <div className="flex justify-between items-start">
                 <div className="flex items-center gap-2">
                   <Percent size={16} className="text-indigo-500" />
                   <h5 className="text-xs font-bold text-indigo-800 dark:text-indigo-400">PPF (Public Provident Fund)</h5>
                 </div>
                 <span className="text-[10px] font-bold bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 px-2 py-0.5 rounded-full">Sovereign Safe</span>
               </div>
               <div className="grid grid-cols-3 gap-2 mt-3 pt-2 border-t border-indigo-500/10 text-center">
                 <div>
                   <p className="text-[8px] uppercase font-bold text-slate-400">Projected Yield</p>
                   <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">₹{summary.finalPPF.toLocaleString()}</p>
                 </div>
                 <div>
                   <p className="text-[8px] uppercase font-bold text-slate-400">Lock-In</p>
                   <p className="text-xs font-bold text-slate-700 dark:text-slate-300">15 Years</p>
                 </div>
                 <div>
                   <p className="text-[8px] uppercase font-bold text-slate-400">Taxability</p>
                   <p className="text-[10px] font-bold text-emerald-600">100% Tax-Free</p>
                 </div>
               </div>
             </div>

             {/* Tax FD Card */}
             <div className="p-4 bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/10 dark:border-amber-500/20 rounded-2xl">
               <div className="flex justify-between items-start">
                 <div className="flex items-center gap-2">
                   <Lock size={16} className="text-amber-500" />
                   <h5 className="text-xs font-bold text-amber-800 dark:text-amber-400">Tax Saving Fixed Deposit</h5>
                 </div>
               </div>
               <div className="grid grid-cols-3 gap-2 mt-3 pt-2 border-t border-amber-500/10 text-center">
                 <div>
                   <p className="text-[8px] uppercase font-bold text-slate-400">Projected Yield</p>
                   <p className="text-xs font-bold text-amber-600 dark:text-amber-400">₹{summary.finalFD.toLocaleString()}</p>
                 </div>
                 <div>
                   <p className="text-[8px] uppercase font-bold text-slate-400">Lock-In</p>
                   <p className="text-xs font-bold text-slate-700 dark:text-slate-300">5 Years</p>
                 </div>
                 <div>
                   <p className="text-[8px] uppercase font-bold text-slate-400">Taxability</p>
                   <p className="text-[10px] font-bold text-rose-500">Taxed at Slab</p>
                 </div>
               </div>
             </div>
           </div>

           <div className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <Info size={16} className="text-brand-500 shrink-0 mt-0.5" />
                <div className="text-[11px] text-slate-500 leading-relaxed">
                   <span className="font-bold text-slate-700 dark:text-slate-300">Tax-Saving Tip:</span> ELSS is the only 80C tax-saving option that provides inflation-beating equity exposure. For users under the Old Regime, investing up to ₹1.5L can save up to ₹46,800 in taxes annually (inclusive of 4% cess).
                </div>
              </div>
              {profile && onUpdateProfile && investment > 0 && (
                <button
                  onClick={() => {
                    const currentMF = profile.assets?.mutualFunds || 0;
                    onUpdateProfile({
                      ...profile,
                      assets: {
                        ...profile.assets,
                        mutualFunds: Math.max(currentMF, investment)
                      }
                    });
                    setAutofillSuccessMsg(`Successfully synced ELSS investment of ₹${investment.toLocaleString()} to Mutual Funds in your Live Dashboard!`);
                    setTimeout(() => setAutofillSuccessMsg(null), 4000);
                  }}
                  className="shrink-0 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all shadow-md active:scale-95 flex items-center gap-1.5"
                >
                  <Sparkles size={12} /> Sync to Live Assets
                </button>
              )}
           </div>
        </div>
      )}
    </div>
  );
};

export default ELSSCalculator;
