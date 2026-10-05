
import React, { useState, useEffect } from 'react';
import { TrendingDown, Coins } from 'lucide-react';

interface Props { initialData?: any; }

const InflationCalculator: React.FC<Props> = ({ initialData }) => {
  const [amount, setAmount] = useState<number>(initialData?.amount || 100000);
  const [rate, setRate] = useState<number>(initialData?.rate || 6);
  const [years, setYears] = useState<number>(initialData?.years || 10);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const futureValue = amount * Math.pow(1 + rate/100, years);
    const purchasingPower = amount / Math.pow(1 + rate/100, years);
    setResult({
      future: Math.round(futureValue),
      power: Math.round(purchasingPower)
    });
  }, [amount, rate, years]);


  const handleResetInputs = () => {
    setAmount(initialData?.amount || 100000);
    setRate(initialData?.rate || 6);
    setYears(initialData?.years || 10);
    setResult(null);
  };
  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
         <div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">Inflation Impact</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Time Value of Money Analysis</p>
         </div>
         <div className="flex items-center gap-3">
           <button 
             onClick={handleResetInputs}
             className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
           >
             Reset Inputs
           </button>
           <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-900/20 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
            <TrendingDown size={20} />
         </div>
         </div>
      </div>

      <div className="space-y-4">
         <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase font-semibold mb-1">Current Amount</label>
            <input type="number" value={amount === 0 ? '' : amount} placeholder="0" onChange={(e) => setAmount(e.target.value === '' ? 0 : Number(e.target.value) || 0)} className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-indigo-500 rounded-xl font-display font-semibold outline-none text-slate-900 dark:text-white transition-all shadow-sm" />
         </div>
         <div className="grid grid-cols-2 gap-4">
            <div>
               <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase font-semibold mb-1">Inflation (%)</label>
               <input type="number" value={rate === 0 ? '' : rate} placeholder="0" onChange={(e) => setRate(e.target.value === '' ? 0 : Number(e.target.value) || 0)} className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-indigo-500 rounded-xl font-display font-semibold outline-none text-slate-900 dark:text-white transition-all shadow-sm" />
            </div>
            <div>
               <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase font-semibold mb-1">Years</label>
               <input type="number" value={years === 0 ? '' : years} placeholder="0" onChange={(e) => setYears(e.target.value === '' ? 0 : Number(e.target.value) || 0)} onBlur={() => setYears(Math.max(1, years || 1))} className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-indigo-500 rounded-xl font-display font-semibold outline-none text-slate-900 dark:text-white transition-all shadow-sm" />
            </div>
         </div>
      </div>

      {result && (
        <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-2xl p-6 text-white shadow-xl space-y-6 transition-colors">
           <div>
              <p className="text-slate-400 text-xs uppercase tracking-widest font-bold mb-1">Purchasing Power after {years}y</p>
              <h4 className="text-4xl font-display font-bold text-rose-400">₹{result.power.toLocaleString()}</h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">Current ₹{amount.toLocaleString()} will feel like this.</p>
           </div>
           <div className="h-px bg-white/10 dark:bg-white/5" />
           <div>
              <p className="text-slate-400 text-xs uppercase tracking-widest font-bold mb-1">Equivalent Cost in Future</p>
              <h4 className="text-2xl font-display font-bold">₹{result.future.toLocaleString()}</h4>
           </div>
        </div>
      )}
    </div>
  );
};

export default InflationCalculator;
