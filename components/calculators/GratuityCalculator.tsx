import React, { useState, useEffect } from 'react';
import { Coins, Briefcase, Info, Scale, ShieldAlert } from 'lucide-react';

interface Props { initialData?: any; }

const GratuityCalculator: React.FC<Props> = ({ initialData }) => {
  const [salary, setSalary] = useState<number>(initialData?.salary || 100000);
  const [tenure, setTenure] = useState<number>(initialData?.tenure || 5);
  const [isCovered, setIsCovered] = useState<boolean>(true); // Covered under Gratuity Act 1972 by default

  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    let rawAmount = 0;
    
    if (isCovered) {
      // Formula for Covered: (15 * Last Drawn Basic + DA * completed tenure) / 26
      rawAmount = (15 * salary * tenure) / 26;
    } else {
      // Formula for Not Covered: (15 * 10-month average Basic + DA * completed tenure) / 30
      rawAmount = (15 * salary * tenure) / 30;
    }

    const calculatedGratuity = Math.round(rawAmount);
    const statutoryExemptLimit = 2000000; // ₹20 Lakhs
    const exemptAmount = Math.min(statutoryExemptLimit, calculatedGratuity);
    const taxableAmount = Math.max(0, calculatedGratuity - exemptAmount);

    setResult({
      gratuity: calculatedGratuity,
      exempt: exemptAmount,
      taxable: taxableAmount,
      limitExceeded: calculatedGratuity > statutoryExemptLimit
    });
  }, [salary, tenure, isCovered]);


  const handleResetInputs = () => {
    setSalary(initialData?.salary || 100000);
    setTenure(initialData?.tenure || 5);
    setIsCovered(true);
    setResult(null);
  };
  return (
    <div className="space-y-6 animate-slide-up pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
         <div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">Gratuity Compliance Planner</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Payment of Gratuity Act, 1972 statutory rules</p>
         </div>
         <div className="flex items-center gap-3">
           <button 
             onClick={handleResetInputs}
             className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
           >
             Reset Inputs
           </button>
           <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
            <Coins size={20} />
         </div>
         </div>
      </div>

      <div className="space-y-5">
        {/* Act Coverage Selector */}
        <div className="space-y-1">
           <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Statutory Coverage</label>
           <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800">
              <button 
                onClick={() => setIsCovered(true)} 
                className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all ${isCovered ? 'bg-white dark:bg-slate-800 text-brand-600 dark:text-brand-400 shadow-sm' : 'text-slate-400'}`}
              >
                Covered u/s Act (Divisor 26)
              </button>
              <button 
                onClick={() => setIsCovered(false)} 
                className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all ${!isCovered ? 'bg-white dark:bg-slate-800 text-brand-600 dark:text-brand-400 shadow-sm' : 'text-slate-400'}`}
              >
                Not Covered (Divisor 30)
              </button>
           </div>
        </div>

        <div className="space-y-1">
           <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">
             {isCovered ? 'Last Drawn Salary (Basic + DA)' : '10-Month Average Salary (Basic + DA)'}
           </label>
           <div className="relative overflow-hidden rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 transition-all focus-within:ring-2 focus-within:ring-brand-500/20">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
              <input 
                type="number" 
                value={salary === 0 ? '' : salary} 
                placeholder="0"
                onChange={(e) => setSalary(e.target.value === '' ? 0 : Math.max(0, Number(e.target.value) || 0))} 
                className="w-full pl-10 pr-4 py-3 bg-transparent border-none text-slate-900 dark:text-white font-bold text-sm outline-none" 
              />
           </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between items-center mb-1 px-1">
             <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Completed Tenure (Years)</label>
             <span className="text-xs font-bold dark:text-white">{tenure} Years</span>
          </div>
          <input type="range" min="5" max="40" step="1" value={tenure} onChange={(e) => setTenure(Number(e.target.value))} className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500" />
          {tenure < 5 && <p className="text-[9px] text-rose-500 font-bold mt-1 px-1">Minimum 5 years of continuous service required for gratuity eligibility.</p>}
        </div>
      </div>

      {result && (
        <div className="space-y-4">
           {/* Primary payout display card */}
           <div className="p-6 bg-slate-900 dark:bg-slate-950 rounded-[2rem] text-white shadow-xl relative overflow-hidden">
              <div className="absolute right-0 bottom-0 p-4 opacity-5"><Briefcase size={80} /></div>
              <div className="relative z-10">
                 <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest mb-1">Estimated Gratuity Benefit</p>
                 <h4 className="text-4xl font-display font-bold text-brand-400">₹{result.gratuity.toLocaleString()}</h4>
                 <div className="h-px bg-white/10 dark:bg-white/5 my-4" />
                 
                 <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                       <p className="text-slate-400 text-[10px] uppercase font-bold mb-0.5">Tax-exempt portion</p>
                       <p className="font-bold text-emerald-400">₹{result.exempt.toLocaleString()}</p>
                    </div>
                    <div>
                       <p className="text-slate-400 text-[10px] uppercase font-bold mb-0.5">Taxable portion</p>
                       <p className={`font-bold ${result.taxable > 0 ? 'text-rose-400' : 'text-slate-300'}`}>₹{result.taxable.toLocaleString()}</p>
                    </div>
                 </div>
              </div>
           </div>

           {/* Warnings or Alerts if statutory limit is exceeded */}
           {result.limitExceeded && (
              <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 rounded-2xl flex items-start gap-3">
                 <ShieldAlert size={16} className="text-amber-500 shrink-0 mt-0.5" />
                 <div className="text-[11px] text-amber-700 dark:text-amber-400 leading-relaxed">
                    <span className="font-bold">Tax Exemption Capped:</span> Your total gratuity exceeds the statutory tax-free exemption limit of <span className="font-bold">₹20 Lakhs</span>. The excess amount of ₹{result.taxable.toLocaleString()} is fully taxable under your standard salary income tax slab.
                 </div>
              </div>
           )}

           {/* Statutory description card */}
           <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-start gap-3">
              <Scale size={16} className="text-brand-500 shrink-0 mt-0.5" />
              <div className="text-[11px] text-slate-500 leading-relaxed">
                 <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1">Formula & Compliance Basis:</p>
                 {isCovered ? (
                    <p>Calculated under the Payment of Gratuity Act, 1972 using <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1 rounded font-bold">15/26</span> ratio: <span className="italic">(15 * Last salary * Tenure) / 26</span>. In case of fractional years, remaining period above 6 months counts as 1 full year.</p>
                 ) : (
                    <p>Calculated using the half-month salary ratio based on <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1 rounded font-bold">15/30</span>: <span className="italic">(15 * Average 10-month salary * Completed Years) / 30</span>. Fractional months are fully ignored.</p>
                 )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default GratuityCalculator;
