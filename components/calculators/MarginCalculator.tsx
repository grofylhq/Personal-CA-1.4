
import React, { useState, useEffect } from 'react';
import { PieChart, TrendingUp } from 'lucide-react';

interface Props { initialData?: any; }

const MarginCalculator: React.FC<Props> = ({ initialData }) => {
  const [cost, setCost] = useState<number>(initialData?.cost || 100);
  const [price, setPrice] = useState<number>(initialData?.price || 150);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const profit = price - cost;
    const margin = price > 0 ? (profit / price) * 100 : 0;
    const markup = cost > 0 ? (profit / cost) * 100 : 0;
    setResult({
      profit,
      margin: isNaN(margin) || !isFinite(margin) ? '0.00' : margin.toFixed(2),
      markup: isNaN(markup) || !isFinite(markup) ? '0.00' : markup.toFixed(2)
    });
  }, [cost, price]);


  const handleResetInputs = () => {
    setCost(initialData?.cost || 100);
    setPrice(initialData?.price || 150);
    setResult(null);
  };
  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
         <div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">Margin & Markup</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Unit Economics Utility</p>
         </div>
         <div className="flex items-center gap-3">
           <button 
             onClick={handleResetInputs}
             className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
           >
             Reset Inputs
           </button>
           <div className="w-10 h-10 rounded-full bg-cyan-50 dark:bg-cyan-900/20 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shrink-0">
            <PieChart size={20} />
         </div>
         </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
         <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase font-semibold mb-1">Cost Price</label>
            <input type="number" value={cost === 0 ? '' : cost} placeholder="0" onChange={(e) => setCost(e.target.value === '' ? 0 : Number(e.target.value) || 0)} className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-indigo-500 rounded-xl font-display font-semibold outline-none text-slate-900 dark:text-white transition-all shadow-sm" />
         </div>
         <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase font-semibold mb-1">Selling Price</label>
            <input type="number" value={price === 0 ? '' : price} placeholder="0" onChange={(e) => setPrice(e.target.value === '' ? 0 : Number(e.target.value) || 0)} className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-indigo-500 rounded-xl font-display font-semibold outline-none text-slate-900 dark:text-white transition-all shadow-sm" />
         </div>
      </div>

      {result && (
        <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-2xl p-6 text-white shadow-xl space-y-6 transition-colors">
           <div>
              <p className="text-slate-400 text-xs uppercase tracking-widest font-bold mb-1">Gross Margin</p>
              <h4 className="text-5xl font-display font-bold text-brand-300 dark:text-brand-400">{result.margin}%</h4>
           </div>
           <div className="h-px bg-white/10 dark:bg-white/5" />
           <div className="grid grid-cols-2 gap-4">
              <div>
                 <p className="text-slate-400 text-[10px] uppercase font-bold mb-1">Profit per Unit</p>
                 <p className="text-lg font-bold">₹{result.profit.toLocaleString()}</p>
              </div>
              <div>
                 <p className="text-slate-400 text-[10px] uppercase font-bold mb-1">Markup</p>
                 <p className="text-lg font-bold">{result.markup}%</p>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default MarginCalculator;
