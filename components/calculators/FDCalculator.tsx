import React, { useState, useEffect } from 'react';
import { Landmark, PieChart, Info, ShieldAlert, ArrowRight, Percent } from 'lucide-react';

interface Props { initialData?: any; }

const FDCalculator: React.FC<Props> = ({ initialData }) => {
  const [principal, setPrincipal] = useState<number>(initialData?.amount || 100000);
  const [rate, setRate] = useState<number>(initialData?.rate || 7.1);
  const [years, setYears] = useState<number>(initialData?.years || 3);
  const [compounding, setCompounding] = useState<number>(4); // Quarterly default
  const [taxBracket, setTaxBracket] = useState<number>(30); // 30% slab default

  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    // A = P(1 + r/n)^(nt)
    const n = compounding;
    const r = rate / 100;
    const t = years;
    const maturityAmount = principal * Math.pow(1 + r/n, n * t);
    const grossInterest = maturityAmount - principal;
    
    // Tax impact calculations
    const taxRateWithCess = (taxBracket / 100) * 1.04; // 4% Health & Education Cess
    const taxLiability = grossInterest * taxRateWithCess;
    const netInterest = Math.max(0, grossInterest - taxLiability);
    const postTaxMaturity = principal + netInterest;
    
    // Post-tax absolute ROI and post-tax CAGR
    const absoluteROI = principal > 0 ? (grossInterest / principal) * 100 : 0;
    const postTaxROI = principal > 0 ? (netInterest / principal) * 100 : 0;
    const postTaxCAGRVal = (principal > 0 && years > 0 && postTaxMaturity >= 0) 
      ? (Math.pow(postTaxMaturity / principal, 1 / years) - 1) * 100 
      : 0;

    setResult({
      maturity: Math.round(maturityAmount),
      interest: Math.round(grossInterest),
      taxLiability: Math.round(taxLiability),
      netInterest: Math.round(netInterest),
      postTaxMaturity: Math.round(postTaxMaturity),
      absoluteROI: isNaN(absoluteROI) || !isFinite(absoluteROI) ? '0.0' : absoluteROI.toFixed(1),
      postTaxROI: isNaN(postTaxROI) || !isFinite(postTaxROI) ? '0.0' : postTaxROI.toFixed(1),
      postTaxCAGR: isNaN(postTaxCAGRVal) || !isFinite(postTaxCAGRVal) ? '0.00' : postTaxCAGRVal.toFixed(2)
    });
  }, [principal, rate, years, compounding, taxBracket]);


  const handleResetInputs = () => {
    setPrincipal(initialData?.amount || 100000);
    setRate(initialData?.rate || 7.1);
    setYears(initialData?.years || 3);
    setCompounding(4);
    setTaxBracket(30);
    setResult(null);
  };
  return (
    <div className="space-y-6 animate-slide-up pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
         <div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">Tax-Aware FD Analytics</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Guaranteed Interest Returns & Post-Tax Yields</p>
         </div>
         <div className="flex items-center gap-3">
           <button 
             onClick={handleResetInputs}
             className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
           >
             Reset Inputs
           </button>
           <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
            <Landmark size={20} />
         </div>
         </div>
      </div>

      <div className="space-y-5">
        <div className="space-y-1">
           <div className="flex justify-between items-center px-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Deposit Amount</label>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200">₹{principal.toLocaleString()}</span>
           </div>
           <input 
             type="range" min="10000" max="2500000" step="10000"
             value={principal} 
             onChange={(e) => setPrincipal(Number(e.target.value))} 
             className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500" 
           />
        </div>

        <div className="grid grid-cols-2 gap-4">
           <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 px-1">Interest Rate (% p.a.)</label>
              <input type="number" step="0.1" value={rate === 0 ? '' : rate} placeholder="7.0" onChange={(e) => setRate(e.target.value === '' ? 0 : parseFloat(e.target.value) || 0)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-sm outline-none dark:text-white" />
           </div>
           <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 px-1">Period (Years)</label>
              <input type="number" value={years === 0 ? '' : years} placeholder="5" onChange={(e) => setYears(e.target.value === '' ? 0 : parseInt(e.target.value) || 0)} onBlur={() => setYears(Math.max(1, years || 1))} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-sm outline-none dark:text-white" />
           </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
             <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">Compounding</label>
             <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800">
                {[1, 4, 12].map(v => (
                  <button 
                    key={v} 
                    onClick={() => setCompounding(v)} 
                    className={`py-1.5 text-[9px] font-bold rounded-lg transition-all ${compounding === v ? 'bg-white dark:bg-slate-850 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400'}`}
                  >
                    {v === 1 ? 'Year' : v === 4 ? 'Qtr' : 'Mth'}
                  </button>
                ))}
             </div>
          </div>

          <div className="space-y-1">
             <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">Your Tax Bracket</label>
             <select 
               value={taxBracket} 
               onChange={(e) => setTaxBracket(Number(e.target.value))}
               className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-xs outline-none dark:text-white"
             >
               <option value="0">0% (Nil)</option>
               <option value="5">5% Slab</option>
               <option value="10">10% Slab</option>
               <option value="15">15% Slab</option>
               <option value="20">20% Slab</option>
               <option value="25">25% Slab</option>
               <option value="30">30% Slab</option>
             </select>
          </div>
        </div>
      </div>

      {result && (
        <div className="space-y-4">
           {/* Summary of Return with Tax Cutoff */}
           <div className="p-6 bg-slate-900 dark:bg-slate-950 rounded-[2rem] text-white shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5"><Percent size={80} className="text-brand-400" /></div>
              
              <div className="flex justify-between items-center mb-4">
                <div>
                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest mb-1">Net Post-Tax Maturity</p>
                  <h4 className="text-3xl font-display font-bold text-brand-400">₹{result.postTaxMaturity.toLocaleString()}</h4>
                </div>
                <div className="text-right">
                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest mb-1">Post-Tax Yield</p>
                  <h4 className="text-xl font-display font-bold text-emerald-400">{result.postTaxCAGR}%</h4>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10 dark:border-slate-800 text-xs">
                 <div>
                    <p className="text-slate-400 text-[10px] uppercase font-bold mb-1">Pre-tax Maturity</p>
                    <p className="font-bold text-slate-200">₹{result.maturity.toLocaleString()}</p>
                 </div>
                 <div>
                    <p className="text-slate-400 text-[10px] uppercase font-bold mb-1">Pre-tax Yield (CAGR)</p>
                    <p className="font-bold text-slate-200">{rate}%</p>
                 </div>
              </div>
           </div>

           {/* Tax Burden Itemized Breakout */}
           <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-2.5">
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Taxation Impact Breakdown</p>
             <div className="space-y-1.5 text-xs">
               <div className="flex justify-between text-slate-500">
                 <span>Gross Interest Earned</span>
                 <span className="font-mono font-bold text-slate-700 dark:text-slate-300">₹{result.interest.toLocaleString()}</span>
               </div>
               <div className="flex justify-between text-slate-500">
                 <span>Tax Deducted (Slab + 4% Cess)</span>
                 <span className="font-mono font-bold text-rose-500">-₹{result.taxLiability.toLocaleString()}</span>
               </div>
               <div className="h-px bg-slate-100 dark:bg-slate-850 w-full my-2"></div>
               <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                 <span>Net Keep-home Interest</span>
                 <span className="font-mono text-emerald-500">₹{result.netInterest.toLocaleString()}</span>
               </div>
               <div className="flex justify-between text-[10px] text-slate-400 italic pt-1">
                 <span>Pre-tax vs Post-tax ROI</span>
                 <span>{result.absoluteROI}% vs {result.postTaxROI}%</span>
               </div>
             </div>
           </div>

           {/* TDS Advisory Note */}
           {taxBracket > 0 && result.interest > 40000 && (
             <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 rounded-2xl flex items-start gap-3">
                <ShieldAlert size={16} className="text-amber-500 shrink-0 mt-0.5" />
                <div className="text-[11px] text-amber-700 dark:text-amber-400 leading-relaxed">
                   <span className="font-bold">TDS Triggered:</span> Since your interest exceeds ₹40,000 (limit is ₹50,000 for Senior Citizens), the bank will deduct 10% TDS. You must declare this interest in your ITR and pay the remaining balance tax according to your tax slab of {taxBracket}%.
                </div>
             </div>
           )}

           <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-850 rounded-2xl flex items-start gap-3">
              <Info size={16} className="text-brand-500 shrink-0 mt-0.5" />
              <div className="text-[11px] text-slate-500 leading-relaxed">
                 <span className="font-bold">CA Tip:</span> Consider distributing FDs across family members with lower taxable incomes, or explore debt-mutual funds or arbitrage funds which can offer better tax efficiency.
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default FDCalculator;
