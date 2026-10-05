import React, { useState, useEffect } from 'react';
import { Lock, PieChart, TrendingUp, Info, HelpCircle, Landmark } from 'lucide-react';

interface Props { initialData?: any; }

const NPSCalculator: React.FC<Props> = ({ initialData }) => {
  const [investment, setInvestment] = useState<number>(initialData?.amount || 10000);
  const [age, setAge] = useState<number>(initialData?.age || 30);
  const [rate, setRate] = useState<number>(initialData?.rate || 10);
  const [annuityRatio, setAnnuityRatio] = useState<number>(40); // 40% minimum mandatory
  const [annuityYield, setAnnuityYield] = useState<number>(6); // Annuity returns (usually 6%)
  const [taxBracket, setTaxBracket] = useState<number>(30); // 30% slab default

  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const years = 60 - age;
    if (years <= 0) {
      setResult(null);
      return;
    }
    const months = years * 12;
    const monthlyRate = rate / 12 / 100;
    
    // Future Value of PMT: FV = P * [((1 + r)^n - 1) / r] * (1 + r)
    const totalCorpus = investment * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
    const totalInvested = investment * months;
    const gainEarned = totalCorpus - totalInvested;
    
    const annuityAmount = (totalCorpus * annuityRatio) / 100;
    const lumpSumAmount = totalCorpus - annuityAmount;
    const estPension = (annuityAmount * (annuityYield / 100)) / 12;

    // Tax benefit under 80CCD(1B): deduction up to ₹50,000
    // Tax saved = Min(50000, annual contribution) * taxBracket% * 1.04 (cess)
    const annualContribution = investment * 12;
    const taxSavingCCD = Math.min(50000, annualContribution) * (taxBracket / 100) * 1.04;

    setResult({
      totalCorpus,
      totalInvested,
      gainEarned,
      lumpSumAmount,
      annuityAmount,
      estPension,
      taxSavingCCD,
      yearsToRetire: years
    });
  }, [investment, age, rate, annuityRatio, annuityYield, taxBracket]);


  const handleResetInputs = () => {
    setInvestment(initialData?.amount || 10000);
    setAge(initialData?.age || 30);
    setRate(initialData?.rate || 10);
    setAnnuityRatio(40);
    setAnnuityYield(6);
    setTaxBracket(30);
    setResult(null);
  };
  return (
    <div className="space-y-6 animate-slide-up pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
         <div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">NPS Retirement Strategist</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">National Pension Scheme Wealth Architect</p>
         </div>
         <div className="flex items-center gap-3">
           <button 
             onClick={handleResetInputs}
             className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
           >
             Reset Inputs
           </button>
           <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
            <Lock size={20} />
         </div>
         </div>
      </div>

      <div className="space-y-5">
        <div className="space-y-1">
           <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Monthly Contribution</label>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200">₹{investment.toLocaleString()}</span>
           </div>
           <input type="range" min="1000" max="75000" step="1000" value={investment} onChange={(e) => setInvestment(Number(e.target.value))} className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500" />
        </div>

        <div className="grid grid-cols-2 gap-4">
           <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">Current Age</label>
              <input type="number" min="18" max="59" value={age === 0 ? '' : age} placeholder="30" onChange={(e) => setAge(e.target.value === '' ? 0 : parseInt(e.target.value) || 0)} onBlur={() => setAge(Math.min(59, Math.max(18, age || 18)))} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-sm outline-none dark:text-white" />
           </div>
           <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">Equity/Debt Return (% p.a.)</label>
              <input type="number" step="0.5" min="5" max="18" value={rate === 0 ? '' : rate} placeholder="10" onChange={(e) => setRate(e.target.value === '' ? 0 : parseFloat(e.target.value) || 0)} onBlur={() => setRate(Math.min(18, Math.max(5, rate || 10)))} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-sm outline-none dark:text-white" />
           </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
           <div className="space-y-1">
              <div className="flex justify-between items-center px-1 mb-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Annuity Purchase (%)</label>
                <span className="text-xs font-bold dark:text-white">{annuityRatio}%</span>
              </div>
              <input type="range" min="40" max="100" step="5" value={annuityRatio} onChange={(e) => setAnnuityRatio(Number(e.target.value))} className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500" />
              <p className="text-[8px] text-slate-400 mt-1">* 40% mandatory minimum purchase</p>
           </div>
           
           <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">Expected Annuity Return (%)</label>
              <input type="number" step="0.1" value={annuityYield === 0 ? '' : annuityYield} placeholder="6" onChange={(e) => setAnnuityYield(e.target.value === '' ? 0 : parseFloat(e.target.value) || 0)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-sm outline-none dark:text-white" />
           </div>
        </div>

        <div className="space-y-1">
           <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">Your Income Tax Slab</label>
           <div className="grid grid-cols-4 gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
              {[0, 10, 20, 30].map(v => (
                <button 
                  key={v} 
                  onClick={() => setTaxBracket(v)} 
                  className={`py-1.5 text-[10px] font-bold rounded-lg transition-all ${taxBracket === v ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400'}`}
                >
                  {v}% Slab
                </button>
              ))}
           </div>
        </div>
      </div>

      {result ? (
        <div className="space-y-4">
           {/* Primary Retirement Wealth Card */}
           <div className="p-6 bg-slate-900 dark:bg-slate-950 rounded-[2rem] text-white shadow-xl relative overflow-hidden">
              <div className="absolute right-0 bottom-0 p-4 opacity-5"><PieChart size={100} /></div>
              
              <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest mb-1">Maturity Corpus (at Age 60)</p>
              <h4 className="text-4xl font-display font-bold text-brand-400">₹{result.totalCorpus >= 10000000 ? `${(result.totalCorpus / 10000000).toFixed(2)} Cr` : `${(result.totalCorpus / 100000).toFixed(1)} Lakhs`}</h4>
              <p className="text-[10px] text-slate-400 mt-1">Accumulated over {result.yearsToRetire} compounding years.</p>
              
              <div className="h-px bg-white/10 dark:bg-white/5 my-4" />

              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <p className="text-slate-400 text-[10px] uppercase font-bold mb-1">Estimated Monthly Pension</p>
                    <p className="text-xl font-bold text-emerald-400">₹{Math.round(result.estPension).toLocaleString()}/mo</p>
                 </div>
                 <div>
                    <p className="text-slate-400 text-[10px] uppercase font-bold mb-1">Tax-Free Lump Sum ({100 - annuityRatio}%)</p>
                    <p className="text-xl font-bold text-slate-100">₹{result.lumpSumAmount >= 10000000 ? `${(result.lumpSumAmount / 10000000).toFixed(2)} Cr` : `${(result.lumpSumAmount / 100000).toFixed(1)} Lakhs`}</p>
                 </div>
              </div>
           </div>

           {/* Stacked Horizon Bar Visualizer */}
           <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3">
              <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                 <span>Corpus Split Allocation</span>
                 <span className="text-brand-600 dark:text-brand-400">{100 - annuityRatio}% Lump sum vs {annuityRatio}% Pension</span>
              </div>
              <div className="w-full h-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
                 <div style={{ width: `${100 - annuityRatio}%` }} className="bg-brand-500 h-full transition-all duration-350" title="Lump sum"></div>
                 <div style={{ width: `${annuityRatio}%` }} className="bg-indigo-500 h-full transition-all duration-350" title="Pension Annuity"></div>
              </div>
              <div className="flex justify-between text-[10px] font-semibold text-slate-500">
                 <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-brand-500 inline-block"></span>Lump Sum: ₹{Math.round(result.lumpSumAmount).toLocaleString()}</span>
                 <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block"></span>Annuity: ₹{Math.round(result.annuityAmount).toLocaleString()}</span>
              </div>
           </div>

           {/* CCD 1B Tax saved badge */}
           {result.taxSavingCCD > 0 && (
             <div className="p-4 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/10 dark:border-emerald-500/20 rounded-2xl flex items-start gap-3">
                <TrendingUp size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                <div className="text-[11px] text-emerald-800 dark:text-emerald-400 leading-relaxed">
                   <span className="font-bold">ITR Tax Advantage:</span> Based on your {taxBracket}% tax slab, you save <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{result.taxSavingCCD.toLocaleString()} in taxes</span> annually on self-contributions up to ₹50,000 u/s <span className="font-mono font-bold bg-emerald-500/10 dark:bg-emerald-500/20 px-1 rounded text-[10px]">80CCD(1B)</span>. This is above the standard ₹1.5L limit!
                </div>
             </div>
           )}

           <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-850 rounded-2xl flex items-start gap-3">
              <Info size={16} className="text-brand-500 shrink-0 mt-0.5" />
              <div className="text-[11px] text-slate-500 leading-relaxed">
                 <span className="font-bold">Statutory Note:</span> Lump sum withdrawals (up to 60% of total corpus) are 100% tax-free. The remaining 40% (or more) must be utilized to buy annuity pension plans which are fully taxable as regular income in the year of receipt.
              </div>
           </div>
        </div>
      ) : (
        <div className="text-center py-6 text-rose-500 text-xs font-bold">Please select an age under 60 to compute retirement benefits.</div>
      )}
    </div>
  );
};

export default NPSCalculator;
