
import React, { useState, useEffect } from 'react';
import { BarChart2, TrendingUp } from 'lucide-react';

interface Props { initialData?: any; }

const CAGRCalculator: React.FC<Props> = ({ initialData }) => {
  const [initialValue, setInitialValue] = useState<number>(initialData?.initial || 100000);
  const [finalValue, setFinalValue] = useState<number>(initialData?.final || 250000);
  const [years, setYears] = useState<number>(initialData?.years || 5);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const cagr = (initialValue > 0 && years > 0 && finalValue >= 0) 
      ? (Math.pow(finalValue / initialValue, 1 / years) - 1) * 100 
      : 0;
    const mult = initialValue > 0 ? (finalValue / initialValue) : 0;
    setResult({
      rate: isNaN(cagr) || !isFinite(cagr) ? '0.00' : cagr.toFixed(2),
      multiplier: isNaN(mult) || !isFinite(mult) ? '0.00' : mult.toFixed(2)
    });
  }, [initialValue, finalValue, years]);


  const handleResetInputs = () => {
    setInitialValue(initialData?.initial || 100000);
    setFinalValue(initialData?.final || 250000);
    setYears(initialData?.years || 5);
    setResult(null);
  };
  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
         <div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">CAGR Growth</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Compound Annual Growth Rate</p>
         </div>
         <div className="flex items-center gap-3">
           <button 
             onClick={handleResetInputs}
             className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
           >
             Reset Inputs
           </button>
           <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <BarChart2 size={20} />
         </div>
         </div>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
           <div>
              <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase font-semibold mb-1">Initial Value</label>
              <input type="number" value={initialValue === 0 ? '' : initialValue} placeholder="0" onChange={(e) => setInitialValue(e.target.value === '' ? 0 : Number(e.target.value) || 0)} className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-indigo-500 rounded-xl font-display font-semibold outline-none text-slate-900 dark:text-white transition-all shadow-sm" />
           </div>
           <div>
              <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase font-semibold mb-1">Final Value</label>
              <input type="number" value={finalValue === 0 ? '' : finalValue} placeholder="0" onChange={(e) => setFinalValue(e.target.value === '' ? 0 : Number(e.target.value) || 0)} className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-indigo-500 rounded-xl font-display font-semibold outline-none text-slate-900 dark:text-white transition-all shadow-sm" />
           </div>
        </div>
        <div>
           <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase font-semibold mb-1">Duration (Years)</label>
           <input type="number" value={years === 0 ? '' : years} placeholder="0" onChange={(e) => setYears(e.target.value === '' ? 0 : Number(e.target.value) || 0)} onBlur={() => setYears(Math.max(1, years || 1))} className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-indigo-500 rounded-xl font-display font-semibold outline-none text-slate-900 dark:text-white transition-all shadow-sm" />
        </div>
      </div>

      {result && (
        <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-2xl p-6 text-white shadow-xl relative group overflow-hidden">
          <div className="absolute inset-0 bg-brand-500/10 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-700"></div>
          <div className="relative z-10">
            <p className="text-slate-400 text-xs uppercase tracking-widest font-bold mb-1">Growth Rate (CAGR)</p>
            <h4 className="text-5xl font-display font-bold text-white mb-6">{result.rate}%</h4>
            <div className="h-px bg-white/10 dark:bg-white/5 mb-4" />
            <div className="flex items-center gap-2 text-sm">
               <TrendingUp size={16} className="text-emerald-400" />
               <span className="opacity-70">Investment grew by</span>
               <span className="font-bold text-emerald-400">{result.multiplier}x</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CAGRCalculator;
