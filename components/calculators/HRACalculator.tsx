import React, { useState, useEffect } from 'react';
import { 
  Home, Calculator, Info, CheckCircle2, MapPin, Building2, 
  HelpCircle, Percent, Coins, ArrowRight, ArrowDownRight, AlertTriangle 
} from 'lucide-react';
import { FinancialTooltip } from '../FinancialTooltip';
import { formatIndianUnits, clampSafe, LIMITS } from '../../utils/numberLimits';

interface Props { initialData?: any; }

const HRACalculator: React.FC<Props> = ({ initialData }) => {
  // Input frequency toggle: Monthly vs Annually
  const [frequency, setFrequency] = useState<'monthly' | 'annually'>('monthly');

  // Input Values (Internal values are stored/processed as monthly for uniform math, but user can input annually)
  const [basic, setBasic] = useState<number>(initialData?.basic || 0);
  const [da, setDa] = useState<number>(0); // Dearness Allowance (DA) forming part of retirement benefits
  const [commission, setCommission] = useState<number>(0); // Commission as fixed % of turnover
  const [hra, setHra] = useState<number>(initialData?.hra || 0);
  const [rent, setRent] = useState<number>(initialData?.rent || 0);
  
  const [isMetro, setIsMetro] = useState<boolean>(initialData?.isMetro ?? true);

  // Section 80GG inputs (for people who don't receive HRA but pay rent)
  const [hasNoHRA, setHasNoHRA] = useState<boolean>(false);
  const [adjustedGTI, setAdjustedGTI] = useState<number>(0); // Adjusted Gross Total Income for 80GG

  const handleResetInputs = () => {
    setBasic(0);
    setDa(0);
    setCommission(0);
    setHra(0);
    setRent(0);
    setIsMetro(true);
    setHasNoHRA(false);
    setAdjustedGTI(0);
  };

  const [steps, setSteps] = useState<any>(null);
  const [ggSteps, setGGSteps] = useState<any>(null);

  useEffect(() => {
    // 1. STANDARD HRA CALCULATIONS (Section 10(13A))
    // HRA salary definition: Basic + DA (part of retirement benefits) + Commission %
    const salaryBase = basic + da + commission;
    
    const limit1 = hra;
    const limit2 = isMetro ? salaryBase * 0.5 : salaryBase * 0.4;
    const limit3 = Math.max(0, rent - (salaryBase * 0.1));
    const exempt = Math.min(limit1, limit2, limit3);
    const taxable = Math.max(0, hra - exempt);

    // Percentage splits
    const exemptPercent = hra > 0 ? (exempt / hra) * 100 : 0;
    const taxablePercent = hra > 0 ? (taxable / hra) * 100 : 0;

    setSteps({
      salaryBase,
      limit1,
      limit2,
      limit3,
      exempt,
      taxable,
      exemptPercent,
      taxablePercent
    });

    // 2. SECTION 80GG CALCULATIONS (No HRA received, but pays rent)
    // Deduction is least of:
    // a. Rent paid - 10% of Adjusted GTI
    // b. ₹5,000 per month (₹60,000 per annum)
    // c. 25% of Adjusted GTI
    const monthlyGTI = adjustedGTI / 12;
    const ggLimit1 = Math.max(0, rent - (monthlyGTI * 0.1));
    const ggLimit2 = 5000;
    const ggLimit3 = monthlyGTI * 0.25;
    const ggExempt = Math.min(ggLimit1, ggLimit2, ggLimit3);

    setGGSteps({
      monthlyGTI,
      ggLimit1,
      ggLimit2,
      ggLimit3,
      ggExempt,
      annualGgExempt: ggExempt * 12
    });

  }, [basic, da, commission, hra, rent, isMetro, hasNoHRA, adjustedGTI]);

  // Helper to handle frequency change
  const handleFrequencyChange = (freq: 'monthly' | 'annually') => {
    if (freq === 'annually' && frequency === 'monthly') {
      // Scale up current values
      setBasic(basic * 12);
      setDa(da * 12);
      setCommission(commission * 12);
      setHra(hra * 12);
      setRent(rent * 12);
    } else if (freq === 'monthly' && frequency === 'annually') {
      // Scale down current values
      setBasic(Math.round(basic / 12));
      setDa(Math.round(da / 12));
      setCommission(Math.round(commission / 12));
      setHra(Math.round(hra / 12));
      setRent(Math.round(rent / 12));
    }
    setFrequency(freq);
  };

  // Convert and get standard values to show in computation block
  const getDisplayValue = (val: number) => {
    return val; // Since state stores inputs directly in selected frequency
  };

  const getMonthlyEquivalent = (val: number) => {
    return frequency === 'monthly' ? val : Math.round(val / 12);
  };

  const getAnnualEquivalent = (val: number) => {
    return frequency === 'annually' ? val : val * 12;
  };

  return (
    <div className="space-y-6 animate-slide-up pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
         <div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">HRA & Rent Optimizer</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Section 10(13A) Exemption & Sec 80GG Deductions</p>
         </div>
         <div className="flex items-center gap-3">
           <button 
             onClick={handleResetInputs}
             className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
           >
             Reset Inputs
           </button>
           {/* Frequency selector */}
           <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800">
             <button
               onClick={() => handleFrequencyChange('monthly')}
               className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all ${frequency === 'monthly' ? 'bg-white dark:bg-slate-850 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
             >
               Monthly
             </button>
             <button
               onClick={() => handleFrequencyChange('annually')}
               className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all ${frequency === 'annually' ? 'bg-white dark:bg-slate-850 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
             >
               Annually
             </button>
           </div>
           <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
              <Home size={20} />
           </div>
         </div>
      </div>

      {/* Exemption Selection Toggle */}
      <div className="p-3.5 bg-brand-50/50 dark:bg-brand-900/10 rounded-2xl border border-brand-100 dark:border-brand-900/30 flex items-center justify-between">
         <div className="flex items-center gap-2.5">
            <Coins size={18} className="text-brand-600 dark:text-brand-400" />
            <div>
               <p className="text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase leading-none">Salary HRA vs Flat Rent</p>
               <p className="text-xs text-slate-700 dark:text-slate-300 font-bold mt-1">
                 {hasNoHRA ? 'Claiming Section 80GG (No HRA Component)' : 'Claiming Section 10(13A) (Salary HRA Component)'}
               </p>
            </div>
         </div>
         <button 
           onClick={() => setHasNoHRA(!hasNoHRA)}
           className={`w-10 h-6 rounded-full p-1 transition-colors ${hasNoHRA ? 'bg-brand-500' : 'bg-slate-300 dark:bg-slate-700'} relative shrink-0`}
         >
           <div className={`w-4 h-4 bg-white rounded-full transition-transform ${hasNoHRA ? 'translate-x-4' : 'translate-x-0'}`}></div>
         </button>
      </div>

      {!hasNoHRA ? (
        // STANDARD SECTION 10(13A) LAYOUT
        <div className="space-y-6">
          {/* Location Context */}
          <div className="space-y-3">
             <div className="flex items-center gap-1 px-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Metropolitan Status</span>
                <FinancialTooltip term="Metropolitan Status" iconOnly={true} />
             </div>
             <div className="grid grid-cols-2 gap-3 p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-inner">
               <button 
                 onClick={() => setIsMetro(true)} 
                 className={`flex items-center justify-center gap-2 py-3 text-xs font-bold rounded-xl transition-all duration-300 ${isMetro ? 'bg-white dark:bg-slate-800 shadow-md text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
               >
                 <Building2 size={14} className={isMetro ? "text-brand-500" : "text-slate-400"} />
                 Metro Cities <span className="opacity-40 font-normal">(50%)</span>
               </button>
               <button 
                 onClick={() => setIsMetro(false)} 
                 className={`flex items-center justify-center gap-2 py-3 text-xs font-bold rounded-xl transition-all duration-300 ${!isMetro ? 'bg-white dark:bg-slate-800 shadow-md text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
               >
                 <MapPin size={14} className={!isMetro ? "text-brand-500" : "text-slate-400"} />
                 Non-Metro <span className="opacity-40 font-normal">(40%)</span>
               </button>
             </div>
             <p className="px-2 text-[9px] text-slate-400 italic">
                * Metro includes Mumbai, Delhi, Kolkata, Chennai. Other cities fall under Non-Metro (40%).
             </p>
          </div>

          {/* Salary details */}
          <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-850 space-y-4">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
               <Percent size={14} className="text-amber-500" /> CTC Salary Components ({frequency === 'monthly' ? 'Monthly' : 'Annual'})
            </h4>
            
            <div className="grid grid-cols-1 @md:grid-cols-3 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                 <div className="flex justify-between items-center px-1">
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Basic Salary</span>
                      <FinancialTooltip term="Basic Salary" iconOnly={true} />
                    </div>
                    {basic > 0 && (
                      <span className="text-[9.5px] font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                        {formatIndianUnits(basic)}
                      </span>
                    )}
                 </div>
                 <div className="relative">
                   <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold pointer-events-none">₹</span>
                   <input 
                     type="number" 
                     max={LIMITS.SALARY_MAX}
                     maxLength={15}
                     value={basic === 0 ? '' : basic} 
                     placeholder="0" 
                     onChange={(e) => setBasic(e.target.value === '' ? 0 : clampSafe(Number(e.target.value) || 0, 0, LIMITS.SALARY_MAX))} 
                     className="w-full min-h-[44px] pl-7 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-mono tabular-nums font-semibold outline-none dark:text-white focus:ring-1 focus:ring-brand-500" 
                   />
                 </div>
              </div>

              <div className="space-y-1.5">
                 <div className="flex justify-between items-center px-1">
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Dearness Allowance (DA)</span>
                      <FinancialTooltip term="Dearness Allowance (DA)" iconOnly={true} />
                    </div>
                    {da > 0 && (
                      <span className="text-[9.5px] font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                        {formatIndianUnits(da)}
                      </span>
                    )}
                 </div>
                 <div className="relative">
                   <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold pointer-events-none">₹</span>
                   <input 
                     type="number" 
                     max={LIMITS.SALARY_MAX}
                     maxLength={15}
                     value={da === 0 ? '' : da} 
                     placeholder="0" 
                     onChange={(e) => setDa(e.target.value === '' ? 0 : clampSafe(Number(e.target.value) || 0, 0, LIMITS.SALARY_MAX))} 
                     className="w-full min-h-[44px] pl-7 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-mono tabular-nums font-semibold outline-none dark:text-white focus:ring-1 focus:ring-brand-500" 
                   />
                 </div>
              </div>

              <div className="space-y-1.5">
                 <div className="flex justify-between items-center px-1">
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Fixed Commission</span>
                      <FinancialTooltip term="Fixed Commission" iconOnly={true} />
                    </div>
                    {commission > 0 && (
                      <span className="text-[9.5px] font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                        {formatIndianUnits(commission)}
                      </span>
                    )}
                 </div>
                 <div className="relative">
                   <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold pointer-events-none">₹</span>
                   <input 
                     type="number" 
                     max={LIMITS.SALARY_MAX}
                     maxLength={15}
                     value={commission === 0 ? '' : commission} 
                     placeholder="0" 
                     onChange={(e) => setCommission(e.target.value === '' ? 0 : clampSafe(Number(e.target.value) || 0, 0, LIMITS.SALARY_MAX))} 
                     className="w-full min-h-[44px] pl-7 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-mono tabular-nums font-semibold outline-none dark:text-white focus:ring-1 focus:ring-brand-500" 
                   />
                 </div>
              </div>
            </div>
            <p className="text-[9.5px] text-slate-400 italic">
               * Rent Exemption law considers "Salary" as Basic + DA (forming part of retirement terms) + Fixed commission.
            </p>
          </div>

          {/* HRA and Rent Paid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
               <div className="flex justify-between items-center px-1">
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">HRA Allowance Received</span>
                    <FinancialTooltip term="HRA Allowance Received" iconOnly={true} />
                  </div>
                  {hra > 0 && (
                    <span className="text-[9.5px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {formatIndianUnits(hra)}
                    </span>
                  )}
               </div>
               <div className="relative">
                 <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold pointer-events-none">₹</span>
                 <input 
                   type="number" 
                   max={LIMITS.SALARY_MAX}
                   maxLength={15}
                   value={hra === 0 ? '' : hra} 
                   placeholder="0" 
                   onChange={(e) => setHra(e.target.value === '' ? 0 : clampSafe(Number(e.target.value) || 0, 0, LIMITS.SALARY_MAX))} 
                   className="w-full pl-7 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold outline-none dark:text-white focus:ring-1 focus:ring-brand-500" 
                 />
               </div>
            </div>

            <div className="space-y-1.5">
               <div className="flex justify-between items-center px-1">
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Actual Rent Paid</span>
                    <FinancialTooltip term="Actual Rent Paid" iconOnly={true} />
                  </div>
                  {rent > 0 && (
                    <span className="text-[9.5px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {formatIndianUnits(rent)}
                    </span>
                  )}
               </div>
               <div className="relative">
                 <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold pointer-events-none">₹</span>
                 <input 
                   type="number" 
                   max={LIMITS.RENT_MAX}
                   maxLength={15}
                   value={rent === 0 ? '' : rent} 
                   placeholder="0" 
                   onChange={(e) => setRent(e.target.value === '' ? 0 : clampSafe(Number(e.target.value) || 0, 0, LIMITS.RENT_MAX))} 
                   className="w-full pl-7 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold outline-none dark:text-white focus:ring-1 focus:ring-brand-500" 
                 />
               </div>
            </div>
          </div>

          {steps && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2rem] p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Info size={12} className="text-blue-500" /> Exemption Limit Formulas (Least of 3)
                  </h4>
                  <span className="text-[9px] bg-slate-50 dark:bg-slate-850 text-slate-400 px-2.5 py-1 rounded-full font-bold">SEC 10(13A)</span>
                </div>
                
                <div className="space-y-3">
                  <div className={`flex justify-between items-center p-4 rounded-2xl border transition-all duration-300 ${steps.exempt === steps.limit1 ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900 shadow-xs' : 'bg-slate-50/50 dark:bg-slate-850 border-transparent'}`}>
                    <div className="text-xs">
                      <p className={`font-bold ${steps.exempt === steps.limit1 ? 'text-slate-700 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>1. Actual HRA Received</p>
                      <p className="text-slate-400 text-[10px] mt-0.5">Salary allowance component</p>
                    </div>
                    <div className="text-right">
                       <span className={`font-display font-bold block ${steps.exempt === steps.limit1 ? 'dark:text-white text-emerald-600' : 'dark:text-slate-400 text-slate-700'}`}>₹{steps.limit1.toLocaleString()}</span>
                       {steps.exempt === steps.limit1 && <span className="text-[8px] font-black text-emerald-600 uppercase">Applicable Exemption</span>}
                    </div>
                  </div>
                  
                  <div className={`flex justify-between items-center p-4 rounded-2xl border transition-all duration-300 ${steps.exempt === steps.limit2 ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900 shadow-xs' : 'bg-slate-50/50 dark:bg-slate-850 border-transparent'}`}>
                    <div className="text-xs">
                      <p className={`font-bold ${steps.exempt === steps.limit2 ? 'text-slate-700 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>2. {isMetro ? '50%' : '40%'} of HRA Salary</p>
                      <p className="text-slate-400 text-[10px] mt-0.5">{isMetro ? 'Metro limit (50%)' : 'Non-metro limit (40%)'} on base ₹{steps.salaryBase.toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                       <span className={`font-display font-bold block ${steps.exempt === steps.limit2 ? 'dark:text-white text-emerald-600' : 'dark:text-slate-400 text-slate-700'}`}>₹{steps.limit2.toLocaleString()}</span>
                       {steps.exempt === steps.limit2 && <span className="text-[8px] font-black text-emerald-600 uppercase">Applicable Exemption</span>}
                    </div>
                  </div>
                  
                  <div className={`flex justify-between items-center p-4 rounded-2xl border transition-all duration-300 ${steps.exempt === steps.limit3 ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900 shadow-xs' : 'bg-slate-50/50 dark:bg-slate-850 border-transparent'}`}>
                    <div className="text-xs">
                      <p className={`font-bold ${steps.exempt === steps.limit3 ? 'text-slate-700 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>3. Rent Paid - 10% of HRA Salary</p>
                      <p className="text-slate-400 text-[10px] mt-0.5">Rent ₹{rent.toLocaleString()} minus 10% of base (₹{(steps.salaryBase * 0.1).toLocaleString()})</p>
                    </div>
                    <div className="text-right">
                       <span className={`font-display font-bold block ${steps.exempt === steps.limit3 ? 'dark:text-white text-emerald-600' : 'dark:text-slate-400 text-slate-700'}`}>₹{steps.limit3.toLocaleString()}</span>
                       {steps.exempt === steps.limit3 && <span className="text-[8px] font-black text-emerald-600 uppercase">Applicable Exemption</span>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Exemption Split Ratio visualization bar */}
              <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-2">
                 <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">
                    <span>Taxability Breakdown</span>
                    <span>{steps.exemptPercent.toFixed(0)}% Exempt / {steps.taxablePercent.toFixed(0)}% Taxable</span>
                 </div>
                 <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex shadow-inner">
                    <div style={{ width: `${steps.exemptPercent}%` }} className="bg-emerald-500 h-full transition-all duration-500" />
                    <div style={{ width: `${steps.taxablePercent}%` }} className="bg-rose-500 h-full transition-all duration-500" />
                 </div>
                 <div className="flex justify-between text-[10px] text-slate-400 pt-1 px-1 font-bold">
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Exempt: ₹{steps.exempt.toLocaleString()}</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> Taxable: ₹{steps.taxable.toLocaleString()}</span>
                 </div>
              </div>

              {/* Main stats visual badge */}
              <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group">
                 <div className="absolute right-0 top-0 p-6 opacity-5 rotate-12 group-hover:rotate-0 transition-transform duration-1000">
                    <CheckCircle2 size={80} />
                 </div>
                 <div className="relative z-10">
                    <div className="flex justify-between items-end mb-6">
                       <div>
                          <span className="text-slate-400 text-[10px] uppercase tracking-widest font-black block mb-1">Total Exempted HRA ({frequency === 'monthly' ? 'Monthly' : 'Annual'})</span>
                          <span className="text-4xl font-display font-bold text-emerald-400 tracking-tight">₹{steps.exempt.toLocaleString()}</span>
                       </div>
                       <div className="text-right">
                          <span className="text-slate-400 text-[10px] uppercase tracking-widest font-black block mb-1">{frequency === 'monthly' ? 'Annualized' : 'Monthly equivalent'}</span>
                          <span className="text-lg font-display font-bold text-white opacity-80">
                            ₹{(frequency === 'monthly' ? steps.exempt * 12 : Math.round(steps.exempt / 12)).toLocaleString()}
                          </span>
                       </div>
                    </div>
                    <div className="h-px bg-white/10 my-6 w-full" />
                    <div className="flex justify-between items-center">
                       <div>
                          <span className="text-slate-400 text-[10px] uppercase tracking-widest font-black block mb-1">Taxable HRA portion (Taxed at Slab Rates)</span>
                          <span className="text-2xl font-display font-bold text-rose-400">₹{steps.taxable.toLocaleString()}</span>
                       </div>
                       <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-amber-500 shrink-0">
                          <Building2 size={18} />
                       </div>
                    </div>
                 </div>
              </div>

              {/* PAN advisory note */}
              {getAnnualEquivalent(rent) > 100000 && (
                <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 rounded-2xl flex items-start gap-3">
                   <AlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" />
                   <div className="text-[11px] text-amber-700 dark:text-amber-400 leading-relaxed">
                      <span className="font-bold">Landlord PAN Mandated:</span> Since your rent paid exceeds <span className="font-bold">₹1,00,000 per annum</span>, you must declare your Landlord's PAN card details to your employer in order to claim the HRA tax exemption u/s 10(13A).
                   </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        // SECTION 80GG OPTION FOR NO HRA
        <div className="space-y-6 animate-fade-in">
          <div className="p-4 bg-amber-500/5 border border-amber-500/15 rounded-2xl flex items-start gap-3">
             <Info size={16} className="text-amber-500 mt-0.5 shrink-0" />
             <div className="text-[11px] text-amber-800 dark:text-amber-400 leading-relaxed font-medium">
                <span className="font-bold">What is Section 80GG?</span> It is a special statutory deduction for individuals who pay rent but <span className="font-bold">do not receive HRA</span> in their salary structure. Renters can claim up to ₹60,000 annually by filing Form 10BA.
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="space-y-1.5">
                <div className="flex justify-between items-center px-1">
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Annual Rent Paid (₹)</label>
                  {rent > 0 && (
                    <span className="text-[9.5px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {formatIndianUnits(getAnnualEquivalent(rent))}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold pointer-events-none">₹</span>
                  <input 
                    type="number" 
                    max={LIMITS.RENT_MAX}
                    maxLength={15}
                    value={getAnnualEquivalent(rent) || ''} 
                    placeholder="0"
                    onChange={(e) => {
                      const clamped = clampSafe(Number(e.target.value) || 0, 0, LIMITS.RENT_MAX);
                      setRent(frequency === 'annually' ? clamped : Math.round(clamped / 12));
                    }} 
                    className="w-full pl-7 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold outline-none dark:text-white" 
                  />
                </div>
             </div>

             <div className="space-y-1.5">
                <div className="flex justify-between items-center px-1">
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Adjusted Annual GTI (₹)</label>
                  {adjustedGTI > 0 && (
                    <span className="text-[9.5px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {formatIndianUnits(adjustedGTI)}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold pointer-events-none">₹</span>
                  <input 
                    type="number" 
                    max={LIMITS.SALARY_MAX}
                    maxLength={15}
                    value={adjustedGTI || ''} 
                    placeholder="0"
                    onChange={(e) => setAdjustedGTI(clampSafe(Number(e.target.value) || 0, 0, LIMITS.SALARY_MAX))} 
                    className="w-full pl-7 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold outline-none dark:text-white" 
                  />
                </div>
                <p className="text-[8px] text-slate-400 px-1 leading-normal">Total income minus long-term/short-term gains, Section 80C deductions, etc.</p>
             </div>
          </div>

          {ggSteps && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2rem] p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Info size={12} className="text-amber-500" /> Deduction Breakup (Least of 3)
                  </h4>
                  <span className="text-[9px] bg-slate-50 dark:bg-slate-850 text-slate-400 px-2.5 py-1 rounded-full font-bold">SEC 80GG</span>
                </div>

                <div className="space-y-3 text-xs">
                  <div className={`flex justify-between items-center p-4 rounded-2xl border transition-all ${ggSteps.ggExempt === ggSteps.ggLimit1 ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900 shadow-xs' : 'bg-slate-50/50 dark:bg-slate-850 border-transparent'}`}>
                    <div>
                       <p className="font-bold text-slate-700 dark:text-white">1. Rent Paid - 10% of Adjusted Income</p>
                       <p className="text-slate-400 text-[10px] mt-0.5">Rent ₹{getMonthlyEquivalent(rent).toLocaleString()}/m minus 10% of income (₹{Math.round(ggSteps.monthlyGTI * 0.1).toLocaleString()})</p>
                    </div>
                    <div className="text-right">
                       <span className="font-bold font-mono text-slate-700 dark:text-white">₹{Math.round(ggSteps.ggLimit1).toLocaleString()}/m</span>
                    </div>
                  </div>

                  <div className={`flex justify-between items-center p-4 rounded-2xl border transition-all ${ggSteps.ggExempt === ggSteps.ggLimit2 ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900 shadow-xs' : 'bg-slate-50/50 dark:bg-slate-850 border-transparent'}`}>
                    <div>
                       <p className="font-bold text-slate-700 dark:text-white">2. Statutory Flat Rent Cap</p>
                       <p className="text-slate-400 text-[10px] mt-0.5">Maximum flat limit of ₹5,000 per month</p>
                    </div>
                    <div className="text-right">
                       <span className="font-bold font-mono text-slate-700 dark:text-white">₹5,000/m</span>
                    </div>
                  </div>

                  <div className={`flex justify-between items-center p-4 rounded-2xl border transition-all ${ggSteps.ggExempt === ggSteps.ggLimit3 ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900 shadow-xs' : 'bg-slate-50/50 dark:bg-slate-850 border-transparent'}`}>
                    <div>
                       <p className="font-bold text-slate-700 dark:text-white">3. 25% of Adjusted Income</p>
                       <p className="text-slate-400 text-[10px] mt-0.5">Quarter of monthly Adjusted GTI (₹{Math.round(ggSteps.monthlyGTI).toLocaleString()})</p>
                    </div>
                    <div className="text-right">
                       <span className="font-bold font-mono text-slate-700 dark:text-white">₹{Math.round(ggSteps.ggLimit3).toLocaleString()}/m</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Deduction results summary */}
              <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group">
                 <div className="absolute right-0 top-0 p-6 opacity-5 rotate-12 group-hover:rotate-0 transition-transform duration-1000">
                    <Home size={80} />
                 </div>
                 <div className="relative z-10">
                    <div>
                       <span className="text-slate-400 text-[10px] uppercase tracking-widest font-black block mb-1">Annual Sec 80GG Deduction</span>
                       <span className="text-4xl font-display font-bold text-emerald-400 tracking-tight">₹{Math.round(ggSteps.annualGgExempt).toLocaleString()}</span>
                    </div>
                    <div className="h-px bg-white/10 my-4 w-full" />
                    <p className="text-[10.5px] text-slate-400 font-medium leading-relaxed">
                       * To claim this deduction, you must not own any residential house in the city of employment. Filing <span className="text-indigo-400 font-bold">Form 10BA</span> on the e-filing portal is mandatory before filing your ITR.
                    </p>
                 </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default HRACalculator;
