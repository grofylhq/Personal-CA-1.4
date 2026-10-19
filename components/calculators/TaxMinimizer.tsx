import React, { useState, useMemo } from 'react';
import { 
  Calculator, Coins, ShieldCheck, Landmark, Zap, AlertCircle, 
  Award, CheckCircle2, ArrowUpRight, FileText, ArrowRightLeft, 
  Info, Sparkles, Plus, ToggleLeft, ClipboardCheck, AlertTriangle, Play
} from 'lucide-react';
import { FinancialTooltip } from '../FinancialTooltip';

import { UserProfile } from '../../types';
import { formatIndianUnits, clampSafe, LIMITS } from '../../utils/numberLimits';

interface TaxMinimizerProps {
  initialData?: any;
  profile?: UserProfile;
  onUpdateProfile?: (profile: UserProfile) => void;
}

const TaxMinimizer: React.FC<TaxMinimizerProps> = ({ initialData, profile, onUpdateProfile }) => {
  const [selectedYear, setSelectedYear] = useState<'2025-26' | '2026-27'>('2026-27');
  const [ageGroup, setAgeGroup] = useState<'non-senior' | 'senior'>('non-senior');

  // Core Gross Income Input
  const [income, setIncome] = useState<number>(initialData?.income || 1500000);

  // Recommendation Toggles and Simulators
  const [apply80C, setApply80C] = useState<boolean>(true);
  const [amt80C, setAmt80C] = useState<number>(50000); // 80C slider

  const [apply80D, setApply80D] = useState<boolean>(true);
  const [amt80D, setAmt80D] = useState<number>(10000); // 80D slider

  const [apply80CCD, setApply80CCD] = useState<boolean>(false);
  const [amt80CCD, setAmt80CCD] = useState<number>(0);   // NPS 80CCD(1B) slider

  const [apply80CCD2, setApply80CCD2] = useState<boolean>(false);
  const [amt80CCD2, setAmt80CCD2] = useState<number>(0); // Corporate NPS 80CCD(2) slider

  const [applyHomeLoan, setApplyHomeLoan] = useState<boolean>(false);
  const [amtHomeLoan, setAmtHomeLoan] = useState<number>(0); // Sec 24(b) slider

  const [applyHRA, setApplyHRA] = useState<boolean>(false);
  const [amtHRA, setAmtHRA] = useState<number>(0);       // HRA slider

  // HRA Optimization state variables
  const [basicSalary, setBasicSalary] = useState<number>(600000);
  const [hraReceived, setHraReceived] = useState<number>(225000);
  const [isMetro, setIsMetro] = useState<boolean>(true);
  const [monthlyRent, setMonthlyRent] = useState<number>(20000);

  const [apply80G, setApply80G] = useState<boolean>(false);
  const [amt80G, setAmt80G] = useState<number>(0);       // Donations slider

  const [taxInputTab, setTaxInputTab] = useState<'income' | 'savings_playground' | 'exotic'>('income');

  // Sync default basic salary and HRA received with income updates
  React.useEffect(() => {
    setBasicSalary(Math.round(income * 0.4));
    setHraReceived(Math.round(income * 0.15));
  }, [income]);

  const [autofillSuccessMsg, setAutofillSuccessMsg] = useState<string | null>(null);

  const handleAutofillFromProfile = () => {
    if (!profile) return;
    
    // Set income to profile.monthlyIncome * 12
    const annualIncome = (profile.monthlyIncome || 0) * 12;
    if (annualIncome > 0) {
      setIncome(annualIncome);
    }

    // Set 80C to profile.assets.epf_ppf
    if (profile.assets && profile.assets.epf_ppf > 0) {
      setApply80C(true);
      setAmt80C(Math.min(150000, profile.assets.epf_ppf));
    }

    // Set Home Loan interest Section 24b
    if (profile.liabilities && profile.liabilities.homeLoan > 0) {
      const estimatedInterest = Math.min(200000, Math.round(profile.liabilities.homeLoan * 0.085));
      setApplyHomeLoan(true);
      setAmtHomeLoan(estimatedInterest);
    }

    // Set HRA
    if (profile.monthlyExpenses > 0) {
      setApplyHRA(true);
      setAmtHRA(Math.min(200000, Math.round(profile.monthlyIncome * 0.15)));
    }

    setAutofillSuccessMsg(`Successfully synchronized tax minimizing playground with ${profile.name}'s profile data: Income, EPF assets as 80C, and Home Loan liabilities as Sec 24(b)!`);
    
    setTimeout(() => {
      setAutofillSuccessMsg(null);
    }, 5000);
  };

  // Indian currency formatting helper
  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(num);
  };

  // Base tax slab u/s 115BAC New Regime (Finance Act 2025 / 2026)
  const calculateNewTaxBase = (taxable: number) => {
    if (taxable <= 400000) return 0;
    let tax = 0;
    if (taxable > 2400000) {
      tax += (taxable - 2400000) * 0.3 + 300000;
    } else if (taxable > 2000000) {
      tax += (taxable - 2000000) * 0.25 + 200000;
    } else if (taxable > 1600000) {
      tax += (taxable - 1600000) * 0.2 + 120000;
    } else if (taxable > 1200000) {
      tax += (taxable - 1200000) * 0.15 + 60000;
    } else if (taxable > 800000) {
      tax += (taxable - 800000) * 0.1 + 20000;
    } else if (taxable > 400000) {
      tax += (taxable - 400000) * 0.05;
    }

    // Rebate u/s 87A for New Regime if taxable <= 12,00,000
    if (taxable <= 1200000) {
      return 0;
    }
    // Marginal Relief u/s 87A: tax cannot exceed excess income above 12L
    const excessIncome = taxable - 1200000;
    if (tax > excessIncome) {
      return excessIncome;
    }
    return tax;
  };

  // Base tax slab Old Regime
  const calculateOldTaxBase = (taxable: number, isSenior: boolean) => {
    const limit0 = isSenior ? 300000 : 250000;
    if (taxable <= limit0) return 0;

    let tax = 0;
    if (taxable > 1000000) {
      tax += (taxable - 1000000) * 0.3 + (limit0 === 300000 ? 110000 : 112500);
    } else if (taxable > 500000) {
      tax += (taxable - 500000) * 0.2 + (limit0 === 300000 ? 10000 : 12500);
    } else if (taxable > limit0) {
      tax += (taxable - limit0) * 0.05;
    }

    // Rebate u/s 87A for Old Regime if taxable <= 5,00,000
    if (taxable <= 500000) {
      return 0;
    }
    return tax;
  };

  // 1-Click Optimization Fill
  const handleOneClickOptimize = () => {
    setApply80C(true);
    setAmt80C(150000);
    setApply80D(true);
    setAmt80D(ageGroup === 'senior' ? 50000 : 25000);
    setApply80CCD(true);
    setAmt80CCD(50000);
    setApply80CCD2(true);
    setAmt80CCD2(Math.round(income * 0.10));
    setApplyHomeLoan(true);
    setAmtHomeLoan(200000);
    setApply80G(true);
    setAmt80G(25000);
  };

  // Computations
  const stdDedOld = 50000;
  const stdDedNew = 75000;

  // CURRENT baseline (user's current inputs assuming NO optimization)
  const currentDeductionsOld = stdDedOld;
  const currentTaxableOld = Math.max(0, income - currentDeductionsOld);
  const currentTaxOld = Math.round(calculateOldTaxBase(currentTaxableOld, ageGroup === 'senior') * 1.04);

  const currentDeductionsNew = stdDedNew;
  const currentTaxableNew = Math.max(0, income - currentDeductionsNew);
  const currentTaxNew = Math.round(calculateNewTaxBase(currentTaxableNew) * 1.04);

  const baselineTax = Math.min(currentTaxOld, currentTaxNew);
  const baselineRegime = currentTaxOld <= currentTaxNew ? 'Old' : 'New';

  // SIMULATED state (based on custom toggles & sliders)
  const simulatedDeductionsOld = useMemo(() => {
    let ded = stdDedOld;
    if (apply80C) ded += Math.min(150000, amt80C);
    const max80D = ageGroup === 'senior' ? 50000 : 25000;
    if (apply80D) ded += Math.min(max80D, amt80D);
    if (apply80CCD) ded += Math.min(50000, amt80CCD);
    if (apply80CCD2) ded += amt80CCD2;
    if (applyHomeLoan) ded += Math.min(200000, amtHomeLoan);
    if (applyHRA) ded += amtHRA;
    if (apply80G) ded += amt80G;
    return ded;
  }, [apply80C, amt80C, apply80D, amt80D, apply80CCD, amt80CCD, apply80CCD2, amt80CCD2, applyHomeLoan, amtHomeLoan, applyHRA, amtHRA, apply80G, amt80G, ageGroup]);

  const simulatedDeductionsNew = useMemo(() => {
    let ded = stdDedNew;
    if (apply80CCD2) ded += amt80CCD2; // Only 80CCD(2) is allowed in new regime among standard savings
    return ded;
  }, [apply80CCD2, amt80CCD2]);

  const simulatedTaxableOld = Math.max(0, income - simulatedDeductionsOld);
  const simulatedTaxableNew = Math.max(0, income - simulatedDeductionsNew);

  const simulatedTaxOld = Math.round(calculateOldTaxBase(simulatedTaxableOld, ageGroup === 'senior') * 1.04);
  const simulatedTaxNew = Math.round(calculateNewTaxBase(simulatedTaxableNew) * 1.04);

  // Detailed HRA exemption calculation u/s 10(13A)
  const calculatedHRAExemption = useMemo(() => {
    const annualRent = monthlyRent * 12;
    const tenPercentBasic = basicSalary * 0.1;
    const excessRent = Math.max(0, annualRent - tenPercentBasic);
    const metroCap = isMetro ? basicSalary * 0.5 : basicSalary * 0.4;
    return Math.min(hraReceived, excessRent, metroCap);
  }, [monthlyRent, basicSalary, hraReceived, isMetro]);

  // HRA Break-Even Rent analysis u/s 10(13A)
  const hraBreakEven = useMemo(() => {
    // Deductions excluding current simulated HRA amount
    const otherDeds = simulatedDeductionsOld - amtHRA;
    const targetTax = simulatedTaxNew;
    
    // Find minimum HRA exemption needed to make Old Regime <= New Regime tax
    let breakEvenExemption = -1;
    
    // We increment h up to the statutory cap (hraReceived)
    for (let h = 0; h <= hraReceived; h += 500) {
      const taxable = Math.max(0, income - (otherDeds + h));
      const tax = Math.round(calculateOldTaxBase(taxable, ageGroup === 'senior') * 1.04);
      if (tax <= targetTax) {
        breakEvenExemption = h;
        break;
      }
    }
    
    if (breakEvenExemption === -1) {
      return { feasible: false, exemptionNeeded: 0, rentNeeded: 0 };
    }
    
    // To achieve exemption h:
    // excessRent = Rent - 10% Basic >= h => Rent >= h + 10% Basic
    const tenPercentBasic = basicSalary * 0.1;
    const annualRentNeeded = breakEvenExemption + tenPercentBasic;
    const monthlyRentNeeded = Math.ceil(annualRentNeeded / 12);
    
    return {
      feasible: true,
      exemptionNeeded: breakEvenExemption,
      rentNeeded: monthlyRentNeeded
    };
  }, [simulatedDeductionsOld, amtHRA, simulatedTaxNew, income, hraReceived, basicSalary, ageGroup]);

  const simulatedTax = Math.min(simulatedTaxOld, simulatedTaxNew);
  const simulatedRegime = simulatedTaxOld <= simulatedTaxNew ? 'Old' : 'New';

  // Net Simulated Savings
  const simulatedSavings = Math.max(0, baselineTax - simulatedTax);
  const simulatedSavingsPercent = baselineTax > 0 ? Math.min(100, Math.round((simulatedSavings / baselineTax) * 100)) : 0;

  // Maximum statutory possible savings
  const maxPossibleDeductionsOld = stdDedOld + 150000 + (ageGroup === 'senior' ? 50000 : 25000) + 50000 + Math.round(income * 0.10) + 200000 + amtHRA;
  const maxPossibleTaxOld = Math.round(calculateOldTaxBase(Math.max(0, income - maxPossibleDeductionsOld), ageGroup === 'senior') * 1.04);
  const maxPossibleTaxNew = Math.round(calculateNewTaxBase(Math.max(0, income - stdDedNew - Math.round(income * 0.10))) * 1.04);
  const minTaxPossible = Math.min(maxPossibleTaxOld, maxPossibleTaxNew);
  const maxPossibleSavings = Math.max(0, baselineTax - minTaxPossible);

  // Efficiency Score (Out of 100)
  // Reflects how much of the total possible tax savings are captured by current simulated settings
  const efficiencyScore = useMemo(() => {
    if (maxPossibleSavings <= 0) return 100;
    return Math.min(100, Math.max(5, Math.round((simulatedSavings / maxPossibleSavings) * 100)));
  }, [simulatedSavings, maxPossibleSavings]);

  const efficiencyLabel = useMemo(() => {
    if (efficiencyScore >= 90) return { text: 'Optimal Plan', color: 'text-emerald-500 bg-emerald-500/10' };
    if (efficiencyScore >= 60) return { text: 'Moderately Optimized', color: 'text-amber-500 bg-amber-500/10' };
    return { text: 'Under Optimized', color: 'text-rose-500 bg-rose-500/10' };
  }, [efficiencyScore]);

  // Vouchers / Recommendation detailer
  const saversPlaybook = [
    {
      statute: 'Sec 80C',
      title: 'Tax-Saver PPF / ELSS',
      desc: 'Highly tax-efficient equity or government savings. ELSS is 3-yr lock-in, PPF is 15-yr tax-exempt.',
      lockIn: '3 to 15 Years',
      risk: 'None (PPF) / Medium (ELSS)',
      proof: 'ELSS Account Statement / PPF Deposit Receipt',
      limit: 150000,
      stateValue: amt80C,
      setState: setAmt80C,
      applied: apply80C,
      toggle: setApply80C
    },
    {
      statute: 'Sec 80D',
      title: 'Health Insurance Premium',
      desc: 'Saves taxes on policy premiums for self, spouse, kids, or dependent parents. Cash is allowed up to ₹5k for checkups.',
      lockIn: 'None',
      risk: 'None',
      proof: 'Premium Receipt / Health checkup cash invoice u/s 80D',
      limit: ageGroup === 'senior' ? 50000 : 25000,
      stateValue: amt80D,
      setState: setAmt80D,
      applied: apply80D,
      toggle: setApply80D
    },
    {
      statute: 'Sec 80CCD(1B)',
      title: 'Voluntary NPS Benefit',
      desc: 'Retirement fund contribution offering a dedicated deduction up to ₹50,000 on top of the 1.5L 80C cap.',
      lockIn: 'Till Age 60',
      risk: 'Low to Medium',
      proof: 'NPS Tier 1 Contribution Statement',
      limit: 50000,
      stateValue: amt80CCD,
      setState: setAmt80CCD,
      applied: apply80CCD,
      toggle: setApply80CCD
    },
    {
      statute: 'Sec 80CCD(2)',
      title: 'Employer Corporate NPS',
      desc: 'Employer pays up to 10% of basic salary directly into your NPS. **Allowed in both New and Old Regimes!**',
      lockIn: 'Till Age 60',
      risk: 'Low to Medium',
      proof: 'CTC Restructuring Form / Employer Paysheet',
      limit: Math.round(income * 0.10),
      stateValue: amt80CCD2,
      setState: setAmt80CCD2,
      applied: apply80CCD2,
      toggle: setApply80CCD2
    },
    {
      statute: 'Sec 24(b)',
      title: 'Home Loan Interest Relief',
      desc: 'Interest payable on housing loan for self-occupied property. Standard limit is ₹2,00,000 annually.',
      lockIn: 'None',
      risk: 'None',
      proof: 'Lender Interest Certificate showing Principal vs Interest',
      limit: 200000,
      stateValue: amtHomeLoan,
      setState: setAmtHomeLoan,
      applied: applyHomeLoan,
      toggle: setApplyHomeLoan
    },
    {
      statute: 'Sec 80G',
      title: 'Charitable Contributions',
      desc: 'Deductions on donations made to central/registered national funds. Saves 50% or 100% depending on fund u/s 80G.',
      lockIn: 'None',
      risk: 'None',
      proof: 'Sec 80G Donation Receipt with PAN of recipient body',
      limit: 100000,
      stateValue: amt80G,
      setState: setAmt80G,
      applied: apply80G,
      toggle: setApply80G
    }
  ];


  const handleResetInputs = () => {
    setSelectedYear('2026-27');
    setAgeGroup('non-senior');
    setIncome(initialData?.income || 1500000);
    setApply80C(true);
    setAmt80C(50000);
    setApply80D(true);
    setAmt80D(10000);
    setApply80CCD(false);
    setAmt80CCD(0);
    setApply80CCD2(false);
    setAmt80CCD2(0);
    setApplyHomeLoan(false);
    setAmtHomeLoan(0);
    setApplyHRA(false);
    setAmtHRA(0);
    setBasicSalary(600000);
    setHraReceived(225000);
    setIsMetro(true);
    setMonthlyRent(20000);
    setApply80G(false);
    setAmt80G(0);
    setTaxInputTab('income');
    setAutofillSuccessMsg(null);
  };

  return (
    <div className="space-y-6 animate-slide-up pb-10">
      
      {/* YEAR & TITLE HERO */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
         <div>
            <h3 className="text-xl font-display font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Coins className="text-emerald-500 animate-pulse" size={22} />
              Interactive Tax Minimizer & Playground
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Simulate high-value tax exemptions, build custom playbooks, and optimize your compliance.
            </p>
         </div>
         <div className="flex items-center gap-3">
           <button 
             onClick={handleResetInputs}
             className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
           >
             Reset Inputs
           </button>
           <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800">
           <button
             onClick={() => setSelectedYear('2025-26')}
             className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${selectedYear === '2025-26' ? 'bg-white dark:bg-slate-850 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
           >
             FY 25-26
           </button>
           <button
             onClick={() => setSelectedYear('2026-27')}
             className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${selectedYear === '2026-27' ? 'bg-white dark:bg-slate-850 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
           >
             FY 26-27
           </button>
           </div>
           <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <Coins size={20} />
           </div>
         </div>
      </div>

      {/* PERSONALIZED PROFILE BANNER */}
      {profile && (
        <div className="bg-gradient-to-r from-emerald-500/5 to-indigo-500/5 border border-indigo-500/15 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm animate-fade-in">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                <Sparkles size={14} className="animate-pulse animate-duration-1000" />
              </span>
              <span className="text-xs font-black text-indigo-800 dark:text-indigo-400 uppercase tracking-widest">Personalized Playbook Ready</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              We found interactive asset, liability, and goals data for <strong className="text-slate-850 dark:text-white">{profile.name}</strong>. You can automatically sync this playground with your real-world portfolio.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAutofillFromProfile}
            className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-md flex items-center justify-center gap-1.5 shrink-0"
          >
            <Sparkles size={13} /> Sync Real-World Portfolio
          </button>
        </div>
      )}

      {/* AUTOFILL SUCCESS BANNER */}
      {autofillSuccessMsg && (
        <div className="bg-emerald-500 text-white font-semibold text-xs py-3 px-4 rounded-xl flex items-center gap-2.5 shadow-lg animate-slide-up border border-emerald-600">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{autofillSuccessMsg}</span>
        </div>
      )}

      {/* DYNAMIC METERS & SIMULATION SUMMARY BANNER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        {/* Visual Circular Dashboard Dial */}
        <div className="lg:col-span-2 p-5 rounded-3xl bg-gradient-to-br from-[#0c1e18] via-[#0b291d] to-[#071d15] text-white border border-emerald-500/15 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          
          <div className="space-y-3 md:max-w-xs text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black uppercase tracking-widest text-emerald-400">
              <Sparkles size={11} /> Live Simulation
            </div>
            <h3 className="text-xl font-display font-black text-white leading-tight">Exemption Simulator</h3>
            <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
              Toggle recommendation cards below. Simulated tax values instantly compute on the fly.
            </p>

            {/* Quick 1-Click Optimization Button */}
            <button 
              onClick={handleOneClickOptimize}
              className="w-full md:w-auto mt-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-emerald-500/15 flex items-center justify-center gap-1.5"
            >
              <Zap size={14} fill="currentColor" /> 1-Click Maximize Exemption
            </button>
          </div>

          {/* CSS-SVG Progress Ring Dial for Efficiency Score */}
          <div className="flex flex-col items-center shrink-0">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  className="stroke-slate-800" 
                  strokeWidth="8" 
                  fill="transparent" 
                />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  className="stroke-emerald-400 transition-all duration-700" 
                  strokeWidth="8" 
                  fill="transparent" 
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * efficiencyScore) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <div className="text-center z-10">
                <span className="text-3xl font-display font-black block tracking-tight">{efficiencyScore}%</span>
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mt-0.5">Optimization</span>
              </div>
            </div>
            <span className={`mt-3 px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-wider ${efficiencyLabel.color}`}>
              {efficiencyLabel.text}
            </span>
          </div>

        </div>

        {/* Numeric simulated values card */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 text-white flex flex-col justify-between shadow-xl">
          <div className="space-y-3">
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 block">Simulated Balance</span>
            
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <span className="text-[11px] text-slate-400 font-bold">Unoptimized Baseline Tax:</span>
              <span className="text-xs font-extrabold text-slate-300">{formatCurrency(baselineTax)}</span>
            </div>

            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <span className="text-[11px] text-slate-400 font-bold">Simulated Active Tax:</span>
              <span className="text-xs font-extrabold text-white">{formatCurrency(simulatedTax)}</span>
            </div>

            <div className="flex justify-between items-center pb-1">
              <span className="text-[11px] text-slate-400 font-bold">Estimated Savings u/s Plan:</span>
              <span className="text-sm font-black text-emerald-400">+{formatCurrency(simulatedSavings)}</span>
            </div>
          </div>

          <div className="bg-white/5 p-2.5 rounded-xl border border-white/5 flex items-center gap-2 text-[10px] font-bold text-slate-300 mt-4">
            <Award className="text-emerald-400 shrink-0" size={14} />
            <span>Optimal: <strong className="text-emerald-300 underline underline-offset-2">{simulatedRegime} Regime</strong> u/s sandbox profile</span>
          </div>
        </div>

      </div>

      {/* TABS CONTROLS FOR CATEGORIZED EXEMPTIONS */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-5 shadow-sm">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="text-emerald-500" size={18} />
            <span className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">Exemption parameters config</span>
          </div>
          <div className="flex bg-slate-50 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800 w-full sm:w-auto">
            <button 
              onClick={() => setTaxInputTab('income')}
              className={`flex-1 sm:flex-none px-3 py-1.5 text-[9px] font-black rounded-lg uppercase tracking-wider transition-all ${taxInputTab === 'income' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Annual Income
            </button>
            <button 
              onClick={() => setTaxInputTab('savings_playground')}
              className={`flex-1 sm:flex-none px-3 py-1.5 text-[9px] font-black rounded-lg uppercase tracking-wider transition-all ${taxInputTab === 'savings_playground' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              80C / NPS / Home Loan
            </button>
            <button 
              onClick={() => setTaxInputTab('exotic')}
              className={`flex-1 sm:flex-none px-3 py-1.5 text-[9px] font-black rounded-lg uppercase tracking-wider transition-all ${taxInputTab === 'exotic' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              HRA & Others
            </button>
          </div>
        </div>

        {/* Tab 1: Income configuration */}
        {taxInputTab === 'income' && (
          <div className="space-y-5 py-1 animate-fade-in">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>Annual Gross Income (Adjust to check thresholds):</span>
                <span className="text-emerald-500 font-black">{formatCurrency(income)}</span>
              </div>
              <input 
                type="range" 
                min={300000} 
                max={5000000} 
                step={50000}
                value={income} 
                onChange={(e) => setIncome(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none"
              />
              <div className="flex justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest">
                <span>₹3 Lakhs</span>
                <span>₹15 Lakhs</span>
                <span>₹30 Lakhs</span>
                <span>₹50 Lakhs</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1 bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200/40 dark:border-slate-800/80">
                <div className="flex justify-between items-center">
                  <span className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">Custom Annual Income</span>
                  <div className="flex items-center gap-1">
                    {income >= LIMITS.SALARY_MAX && (
                      <span className="text-[8px] font-black uppercase tracking-tight px-1 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                        Max Cap
                      </span>
                    )}
                    {income > 0 && (
                      <span className="text-[9.5px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        {formatIndianUnits(income)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold pointer-events-none">₹</span>
                  <input 
                    type="number" 
                    max={LIMITS.SALARY_MAX}
                    maxLength={15}
                    value={income === 0 ? '' : income}
                    placeholder="0"
                    onChange={(e) => {
                      let raw = e.target.value.slice(0, 15);
                      setIncome(raw === '' ? 0 : clampSafe(parseFloat(raw) || 0, 0, LIMITS.SALARY_MAX));
                    }}
                    className="w-full pl-6 pr-3 py-1.5 bg-white dark:bg-[#121214] border border-slate-200/60 dark:border-slate-800 rounded-lg text-xs font-bold text-slate-850 dark:text-slate-200 outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-1 bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200/40 dark:border-slate-800/80 flex flex-col justify-center">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Taxpayer Age category (For comparison Old slabs)</span>
                <div className="flex gap-2 mt-1.5">
                  <button 
                    onClick={() => setAgeGroup('non-senior')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${ageGroup === 'non-senior' ? 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-750 shadow-sm text-slate-850 dark:text-white' : 'text-slate-400'}`}
                  >
                    General (&lt;60)
                  </button>
                  <button 
                    onClick={() => setAgeGroup('senior')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${ageGroup === 'senior' ? 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-750 shadow-sm text-slate-850 dark:text-white' : 'text-slate-400'}`}
                  >
                    Senior (60+)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Standard Savings Toggles & Sliders */}
        {taxInputTab === 'savings_playground' && (
          <div className="space-y-4 py-1 animate-fade-in">
            <p className="text-[11px] text-slate-400">
              Check/Uncheck the checkboxes to simulate applying the statutory investment u/s 80C, 80D, 80CCD, or Home Loans.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Sec 80C simulator */}
              <div className={`p-4 rounded-xl border ${apply80C ? 'bg-slate-50/50 dark:bg-slate-950 border-emerald-500/10' : 'bg-slate-50/20 dark:bg-slate-900/10 border-slate-200 dark:border-slate-800 opacity-60'}`}>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      checked={apply80C} 
                      onChange={(e) => setApply80C(e.target.checked)}
                      className="accent-emerald-500 w-4 h-4 rounded cursor-pointer"
                    />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Section 80C Exemption</span>
                  </div>
                  <span className="text-xs font-black text-emerald-500">{formatCurrency(amt80C)}</span>
                </div>
                {apply80C && (
                  <input 
                    type="range" 
                    min={0} 
                    max={150000} 
                    step={5000}
                    value={amt80C} 
                    onChange={(e) => setAmt80C(Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer h-1 bg-slate-200 dark:bg-slate-800 rounded"
                  />
                )}
                <span className="text-[9px] text-slate-400 italic block mt-1">PPF, EPF, LIC premium, ELSS Funds. Max allowance: ₹1,50,000.</span>
              </div>

              {/* Sec 80D simulator */}
              <div className={`p-4 rounded-xl border ${apply80D ? 'bg-slate-50/50 dark:bg-slate-950 border-emerald-500/10' : 'bg-slate-50/20 dark:bg-slate-900/10 border-slate-200 dark:border-slate-800 opacity-60'}`}>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      checked={apply80D} 
                      onChange={(e) => setApply80D(e.target.checked)}
                      className="accent-emerald-500 w-4 h-4 rounded cursor-pointer"
                    />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Section 80D (Health Insurance)</span>
                  </div>
                  <span className="text-xs font-black text-emerald-500">{formatCurrency(amt80D)}</span>
                </div>
                {apply80D && (
                  <input 
                    type="range" 
                    min={0} 
                    max={ageGroup === 'senior' ? 50000 : 25000} 
                    step={2500}
                    value={amt80D} 
                    onChange={(e) => setAmt80D(Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer h-1 bg-slate-200 dark:bg-slate-800 rounded"
                  />
                )}
                <span className="text-[9px] text-slate-400 italic block mt-1">Medical coverage. Max: {ageGroup === 'senior' ? '₹50,000 (Senior)' : '₹25,000 (General)'}.</span>
              </div>

              {/* Sec 80CCD Voluntary NPS */}
              <div className={`p-4 rounded-xl border ${apply80CCD ? 'bg-slate-50/50 dark:bg-slate-950 border-emerald-500/10' : 'bg-slate-50/20 dark:bg-slate-900/10 border-slate-200 dark:border-slate-800 opacity-60'}`}>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      checked={apply80CCD} 
                      onChange={(e) => setApply80CCD(e.target.checked)}
                      className="accent-emerald-500 w-4 h-4 rounded cursor-pointer"
                    />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Sec 80CCD(1B) Voluntary NPS</span>
                  </div>
                  <span className="text-xs font-black text-emerald-500">{formatCurrency(amt80CCD)}</span>
                </div>
                {apply80CCD && (
                  <input 
                    type="range" 
                    min={0} 
                    max={50000} 
                    step={2500}
                    value={amt80CCD} 
                    onChange={(e) => setAmt80CCD(Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer h-1 bg-slate-200 dark:bg-slate-800 rounded"
                  />
                )}
                <span className="text-[9px] text-slate-400 italic block mt-1">Additional voluntary pension contribution. Max: ₹50,000.</span>
              </div>

              {/* Corporate NPS */}
              <div className={`p-4 rounded-xl border ${apply80CCD2 ? 'bg-slate-50/50 dark:bg-slate-950 border-emerald-500/10' : 'bg-slate-50/20 dark:bg-slate-900/10 border-slate-200 dark:border-slate-800 opacity-60'}`}>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      checked={apply80CCD2} 
                      onChange={(e) => setApply80CCD2(e.target.checked)}
                      className="accent-emerald-500 w-4 h-4 rounded cursor-pointer"
                    />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Sec 80CCD(2) Corporate NPS</span>
                  </div>
                  <span className="text-xs font-black text-emerald-500">{formatCurrency(amt80CCD2)}</span>
                </div>
                {apply80CCD2 && (
                  <input 
                    type="range" 
                    min={0} 
                    max={Math.round(income * 0.10)} 
                    step={5000}
                    value={amt80CCD2} 
                    onChange={(e) => setAmt80CCD2(Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer h-1 bg-slate-200 dark:bg-slate-800 rounded"
                  />
                )}
                <span className="text-[9px] text-slate-400 italic block mt-1">Employer pension contribution. Allowed u/s both regimes (Max 10% basic).</span>
              </div>

            </div>
          </div>
        )}

        {/* Tab 3: HRA & Exotic Options */}
        {taxInputTab === 'exotic' && (
          <div className="space-y-4 py-1 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Home Loan Interest Sec 24b */}
              <div className={`p-4 rounded-xl border ${applyHomeLoan ? 'bg-slate-50/50 dark:bg-slate-950 border-emerald-500/10' : 'bg-slate-50/20 dark:bg-slate-900/10 border-slate-200 dark:border-slate-800 opacity-60'}`}>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      checked={applyHomeLoan} 
                      onChange={(e) => setApplyHomeLoan(e.target.checked)}
                      className="accent-emerald-500 w-4 h-4 rounded cursor-pointer"
                    />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Sec 24(b) Home Loan Interest</span>
                  </div>
                  <span className="text-xs font-black text-emerald-500">{formatCurrency(amtHomeLoan)}</span>
                </div>
                {applyHomeLoan && (
                  <input 
                    type="range" 
                    min={0} 
                    max={200000} 
                    step={5000}
                    value={amtHomeLoan} 
                    onChange={(e) => setAmtHomeLoan(Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer h-1 bg-slate-200 dark:bg-slate-800 rounded"
                  />
                )}
                <span className="text-[9px] text-slate-400 italic block mt-1">Interest payable on loan for self-occupied home. Max ₹2,00,000.</span>
              </div>

              {/* HRA Exemption Sec 10(13A) */}
              <div className={`p-4 rounded-xl border md:col-span-2 ${applyHRA ? 'bg-slate-50/50 dark:bg-slate-950 border-emerald-500/10' : 'bg-slate-50/20 dark:bg-slate-900/10 border-slate-200 dark:border-slate-800 opacity-60'}`}>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      checked={applyHRA} 
                      onChange={(e) => setApplyHRA(e.target.checked)}
                      className="accent-emerald-500 w-4 h-4 rounded cursor-pointer"
                    />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">HRA Exemption component</span>
                  </div>
                  <span className="text-xs font-black text-emerald-500">{formatCurrency(amtHRA)}</span>
                </div>
                {applyHRA && (
                  <div className="space-y-4 animate-fade-in">
                    <input 
                      type="range" 
                      min={0} 
                      max={300000} 
                      step={5000}
                      value={amtHRA} 
                      onChange={(e) => setAmtHRA(Number(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1 bg-slate-200 dark:bg-slate-800 rounded"
                    />
                    <div className="relative mt-1">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[10px] font-bold pointer-events-none">₹</span>
                      <input 
                        type="number"
                        max={LIMITS.RENT_MAX}
                        maxLength={15}
                        value={amtHRA}
                        onChange={(e) => {
                          const raw = e.target.value.slice(0, 15);
                          setAmtHRA(raw === '' ? 0 : clampSafe(parseFloat(raw) || 0, 0, LIMITS.RENT_MAX));
                        }}
                        className="w-full pl-6 pr-2 py-1 bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 rounded text-xs font-semibold"
                        placeholder="HRA component amount"
                      />
                    </div>

                    {/* Interactive Break-even HRA & Rent Planner */}
                    <div className="p-3.5 bg-indigo-500/5 dark:bg-indigo-500/5 border border-indigo-500/10 rounded-xl space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-1">
                          <Sparkles size={12} className="animate-pulse text-indigo-500" /> Break-Even Rent Planner
                        </span>
                        <span className="text-[9px] text-slate-400">Integrated Exemption Calculator</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <div className="flex justify-between items-center">
                            <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Basic Salary (Annual)</label>
                            {basicSalary > 0 && <span className="text-[9px] font-mono font-bold text-indigo-500">{formatIndianUnits(basicSalary)}</span>}
                          </div>
                          <input 
                            type="number"
                            max={LIMITS.SALARY_MAX}
                            maxLength={15}
                            value={basicSalary === 0 ? '' : basicSalary}
                            placeholder="0"
                            onChange={(e) => {
                              const raw = e.target.value.slice(0, 15);
                              setBasicSalary(raw === '' ? 0 : clampSafe(parseFloat(raw) || 0, 0, LIMITS.SALARY_MAX));
                            }}
                            className="w-full px-2 py-1 bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 rounded text-xs font-semibold text-slate-850 dark:text-slate-200"
                          />
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between items-center">
                            <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">HRA Allowance</label>
                            {hraReceived > 0 && <span className="text-[9px] font-mono font-bold text-indigo-500">{formatIndianUnits(hraReceived)}</span>}
                          </div>
                          <input 
                            type="number"
                            max={LIMITS.SALARY_MAX}
                            maxLength={15}
                            value={hraReceived === 0 ? '' : hraReceived}
                            placeholder="0"
                            onChange={(e) => {
                              const raw = e.target.value.slice(0, 15);
                              setHraReceived(raw === '' ? 0 : clampSafe(parseFloat(raw) || 0, 0, LIMITS.SALARY_MAX));
                            }}
                            className="w-full px-2 py-1 bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 rounded text-xs font-semibold text-slate-850 dark:text-slate-200"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">City Class & Rent</label>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => setIsMetro(true)}
                              className={`flex-1 py-1 rounded text-[10px] font-bold border transition-all ${isMetro ? 'bg-indigo-600/10 text-indigo-600 border-indigo-500/20' : 'bg-white dark:bg-[#121214] text-slate-600 border-slate-200 dark:border-slate-850'}`}
                            >
                              Metro (50%)
                            </button>
                            <button
                              type="button"
                              onClick={() => setIsMetro(false)}
                              className={`flex-1 py-1 rounded text-[10px] font-bold border transition-all ${!isMetro ? 'bg-indigo-600/10 text-indigo-600 border-indigo-500/20' : 'bg-white dark:bg-[#121214] text-slate-600 border-slate-200 dark:border-slate-850'}`}
                            >
                              Non-Metro
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-slate-200/40 dark:border-slate-800/60">
                        <div className="flex justify-between items-center text-xs font-bold text-slate-700 dark:text-slate-300">
                          <span>Monthly Rent Paid:</span>
                          <span className="text-indigo-600 dark:text-indigo-400 font-black">{formatCurrency(monthlyRent)}/month</span>
                        </div>
                        <input 
                          type="range" 
                          min={5000} 
                          max={100000} 
                          step={1000}
                          value={monthlyRent} 
                          onChange={(e) => setMonthlyRent(Number(e.target.value))}
                          className="w-full accent-indigo-500 cursor-pointer h-1 bg-slate-200 dark:bg-slate-800 rounded"
                        />
                      </div>

                      <div className="p-2.5 bg-white dark:bg-[#121214] border border-indigo-500/10 rounded-lg text-[10px] font-medium text-slate-600 dark:text-slate-300 space-y-1.5 leading-normal">
                        <div className="flex justify-between">
                          <span>Calculated Eligible HRA Exemption u/s 10(13A):</span>
                          <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(calculatedHRAExemption)}</span>
                        </div>
                        {hraBreakEven.feasible ? (
                          <div className="pt-1.5 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-1 text-[10px] text-indigo-600 dark:text-indigo-400">
                            <p className="font-semibold leading-relaxed">
                              💡 <strong>Break-Even rent found</strong>: You must pay a minimum rent of <strong>{formatCurrency(hraBreakEven.rentNeeded)}/month</strong> to get an HRA exemption of <strong>{formatCurrency(hraBreakEven.exemptionNeeded)}</strong>. This will make the Old Regime equal or cheaper than the New Regime!
                            </p>
                            <p className="text-[9px] text-slate-400">
                              Current Rent is {monthlyRent >= hraBreakEven.rentNeeded ? 'ABOVE' : 'BELOW'} your break-even rent.
                            </p>
                          </div>
                        ) : (
                          <div className="pt-1.5 border-t border-slate-200 dark:border-slate-800 text-slate-400 italic">
                            💡 Even with the maximum HRA exemption ({formatCurrency(hraReceived)}), the Old Regime cannot match or beat the New Regime based on your other savings. The New Regime remains your optimal choice.
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => setAmtHRA(calculatedHRAExemption)}
                          className="w-full mt-2 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-[10px] uppercase tracking-wider transition-colors shadow-sm"
                        >
                          Apply Calculated Exemption ({formatCurrency(calculatedHRAExemption)})
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                <span className="text-[9px] text-slate-400 italic block mt-1">Rent paid exemption (Old regime only). Backed by rent receipts & PAN.</span>
              </div>

              {/* Sec 80G Charitable donations */}
              <div className={`p-4 rounded-xl border ${apply80G ? 'bg-slate-50/50 dark:bg-slate-950 border-emerald-500/10' : 'bg-slate-50/20 dark:bg-slate-900/10 border-slate-200 dark:border-slate-800 opacity-60'}`}>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      checked={apply80G} 
                      onChange={(e) => setApply80G(e.target.checked)}
                      className="accent-emerald-500 w-4 h-4 rounded cursor-pointer"
                    />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Section 80G Charity Donations</span>
                  </div>
                  <span className="text-xs font-black text-emerald-500">{formatCurrency(amt80G)}</span>
                </div>
                {apply80G && (
                  <input 
                    type="range" 
                    min={0} 
                    max={100000} 
                    step={5000}
                    value={amt80G} 
                    onChange={(e) => setAmt80G(Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer h-1 bg-slate-200 dark:bg-slate-800 rounded"
                  />
                )}
                <span className="text-[9px] text-slate-400 italic block mt-1">Donations to registered trusts or funds u/s 80G. (Old regime only).</span>
              </div>

            </div>
          </div>
        )}

      </div>

      {/* COMPREHENSIVE DETAILED STATUTORY RECOMMENDATIONS PLAYBOOK */}
      <div className="space-y-3.5">
        <div className="flex items-center gap-2">
          <Award className="text-emerald-500" size={16} />
          <span className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">Legal Minimizer Playbook Vouchers</span>
        </div>

        <div className="grid grid-cols-1 @md:grid-cols-2 md:grid-cols-2 gap-4">
          {saversPlaybook.map((saver, idx) => {
            const utilizationPercent = Math.round((saver.stateValue / saver.limit) * 100);
            
          
  return (
              <div 
                key={idx}
                className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col justify-between min-h-[14rem] relative overflow-hidden ${
                  saver.applied && utilizationPercent >= 95
                    ? 'bg-emerald-500/5 border-emerald-500/20 dark:border-emerald-500/15'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800/80 shadow-sm'
                }`}
              >
                {/* Header elements */}
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 block">{saver.statute}</span>
                    <h4 className="text-sm font-black text-slate-850 dark:text-white mt-0.5 leading-tight">{saver.title}</h4>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input 
                      type="checkbox" 
                      checked={saver.applied}
                      onChange={(e) => saver.toggle(e.target.checked)}
                      className="accent-emerald-500 w-4 h-4 rounded cursor-pointer shrink-0"
                    />
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-500">applied</span>
                  </div>
                </div>

                {/* Main description */}
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal line-clamp-2 my-2.5 font-medium">
                  {saver.desc}
                </p>

                {/* Sub Metadata parameters grid */}
                <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-950 p-2 rounded-xl text-[9px] font-bold text-slate-400 border border-slate-200 dark:border-slate-850">
                  <div>
                    <span className="text-[8px] uppercase tracking-wider text-slate-400 font-bold block">Lock-In</span>
                    <span className="text-slate-700 dark:text-slate-300 block truncate">{saver.lockIn}</span>
                  </div>
                  <div>
                    <span className="text-[8px] uppercase tracking-wider text-slate-400 font-bold block">Risk level</span>
                    <span className="text-slate-700 dark:text-slate-300 block truncate">{saver.risk}</span>
                  </div>
                  <div>
                    <span className="text-[8px] uppercase tracking-wider text-slate-400 font-bold block">Max Allowance</span>
                    <span className="text-slate-750 dark:text-emerald-400 block truncate">{formatCurrency(saver.limit)}</span>
                  </div>
                </div>

                {/* Required HR Proof details */}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-850 flex items-center gap-2 mt-3">
                  <FileText size={12} className="text-indigo-400 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 block">HR Proof required:</span>
                    <p className="text-[10px] text-slate-600 dark:text-slate-300 font-bold truncate leading-tight">
                      {saver.proof}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {profile && onUpdateProfile && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Sparkles className="text-emerald-500 shrink-0" size={20} />
            <div>
              <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Sync Optimized Tax Deductions</h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                Apply your Section 80C (₹{amt80C.toLocaleString()}) & 80D (₹{amt80D.toLocaleString()}) deductions directly to your Live Profile & Dashboard.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              const currentEPF = profile.assets?.epf_ppf || 0;
              const currentMF = profile.assets?.mutualFunds || 0;
              onUpdateProfile({
                ...profile,
                monthlyIncome: Math.max(profile.monthlyIncome, Math.round(income / 12)),
                assets: {
                  ...profile.assets,
                  epf_ppf: Math.max(currentEPF, amt80C),
                  mutualFunds: Math.max(currentMF, amt80CCD + amt80CCD2)
                }
              });
            }}
            className="shrink-0 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/20 active:scale-95 transition-all flex items-center gap-2"
          >
            <Sparkles size={14} /> Apply to Live Dashboard
          </button>
        </div>
      )}

    </div>
  );
};

export default TaxMinimizer;
