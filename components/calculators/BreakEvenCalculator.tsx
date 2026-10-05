
import React, { useState, useEffect } from 'react';
import { Scale, Target } from 'lucide-react';

interface Props { initialData?: any; }

const BreakEvenCalculator: React.FC<Props> = ({ initialData }) => {
  const [fixed, setFixed] = useState<number>(initialData?.fixed || 50000);
  const [variable, setVariable] = useState<number>(initialData?.variable || 30);
  const [price, setPrice] = useState<number>(initialData?.price || 100);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const contribution = price - variable;
    const units = contribution > 0 ? fixed / contribution : Infinity;
    setResult({
      units: isFinite(units) ? Math.ceil(units) : 'N/A',
      sales: isFinite(units) ? Math.ceil(units * price) : 'N/A',
      contribution
    });
  }, [fixed, variable, price]);


  const handleResetInputs = () => {
    setFixed(initialData?.fixed || 50000);
    setVariable(initialData?.variable || 30);
    setPrice(initialData?.price || 100);
    setResult(null);
  };
  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
         <div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">Break-Even Point</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Volume to Profit Analysis</p>
         </div>
         <div className="flex items-center gap-3">
           <button 
             onClick={handleResetInputs}
             className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
           >
             Reset Inputs
           </button>
           <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
            <Scale size={20} />
         </div>
         </div>
      </div>

      <div className="space-y-4">
         <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase font-semibold mb-1">Fixed Costs (Monthly)</label>
            <input type="number" value={fixed === 0 ? '' : fixed} placeholder="0" onChange={(e) => setFixed(e.target.value === '' ? 0 : Number(e.target.value) || 0)} className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-indigo-500 rounded-xl font-display font-semibold outline-none text-slate-900 dark:text-white transition-all shadow-sm" />
         </div>
         <div className="grid grid-cols-2 gap-4">
            <div>
               <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase font-semibold mb-1">Variable Cost / Unit</label>
               <input type="number" value={variable === 0 ? '' : variable} placeholder="0" onChange={(e) => setVariable(e.target.value === '' ? 0 : Number(e.target.value) || 0)} className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-indigo-500 rounded-xl font-display font-semibold outline-none text-slate-900 dark:text-white transition-all shadow-sm" />
            </div>
            <div>
               <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase font-semibold mb-1">Price / Unit</label>
               <input type="number" value={price === 0 ? '' : price} placeholder="0" onChange={(e) => setPrice(e.target.value === '' ? 0 : Number(e.target.value) || 0)} className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-indigo-500 rounded-xl font-display font-semibold outline-none text-slate-900 dark:text-white transition-all shadow-sm" />
            </div>
         </div>
      </div>

      {result && (
        <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-2xl p-6 text-white shadow-xl space-y-6 overflow-hidden relative transition-colors">
           <div className="absolute top-0 right-0 p-4 opacity-10"><Target size={60} /></div>
           <div className="relative z-10">
              <p className="text-slate-400 text-xs uppercase tracking-widest font-bold mb-1">Required Sales Volume</p>
              <h4 className="text-4xl font-display font-bold text-brand-300 dark:text-brand-400">{result.units} <span className="text-lg opacity-60">Units</span></h4>
              
              <div className="mt-8 pt-6 border-t border-white/10 dark:border-white/5 grid grid-cols-2 gap-4">
                 <div>
                    <p className="text-slate-400 text-[10px] uppercase font-bold mb-1">Break-Even Sales</p>
                    <p className="text-lg font-bold">₹{typeof result.sales === 'number' ? result.sales.toLocaleString('en-IN') : result.sales}</p>
                 </div>
                 <div>
                    <p className="text-slate-400 text-[10px] uppercase font-bold mb-1">Unit Contribution</p>
                    <p className="text-lg font-bold">₹{typeof result.contribution === 'number' ? result.contribution.toLocaleString('en-IN') : result.contribution}</p>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default BreakEvenCalculator;
