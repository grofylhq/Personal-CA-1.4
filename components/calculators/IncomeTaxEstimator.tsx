import React, { useState, useMemo } from 'react';
import { 
  ShieldCheck, Info, ChevronDown, ChevronUp, Calculator, 
  ArrowRight, TrendingUp, Sparkles, CheckCircle2, AlertTriangle, 
  HelpCircle, Coins, Award, HelpCircle as HelpIcon, ArrowDownRight, Layers
} from 'lucide-react';
import { FinancialTooltip } from '../FinancialTooltip';

import { UserProfile } from '../../types';
import { formatIndianUnits, clampSafe, LIMITS } from '../../utils/numberLimits';

interface Props { 
  initialData?: any; 
  profile?: UserProfile;
}

const InputGroup: React.FC<{
  label: string;
  value: number;
  onChange: (val: number) => void;
  desc?: string;
  max?: number;
}> = ({ label, value, onChange, desc, max = LIMITS.SALARY_MAX }) => {
  const [localVal, setLocalVal] = useState<string>(value !== 0 ? String(value) : '');
  const [isAtLimit, setIsAtLimit] = useState<boolean>(false);

  React.useEffect(() => {
    const num = localVal === '' ? 0 : Number(localVal);
    const propNum = value || 0;
    if (num !== propNum) {
      setLocalVal(propNum === 0 ? '' : String(propNum));
    }
    setIsAtLimit(propNum >= max);
  }, [value, max]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;
    // Hard restrict length to 15 digits to prevent memory overload / scientific blowup
    if (raw.length > 15) {
      raw = raw.slice(0, 15);
    }

    if (raw === '') {
      setLocalVal('');
      setIsAtLimit(false);
      onChange(0);
      return;
    }

    const n = parseFloat(raw);
    if (isNaN(n) || !isFinite(n)) {
      setLocalVal('');
      setIsAtLimit(false);
      onChange(0);
      return;
    }

    if (n > max) {
      setLocalVal(String(max));
      setIsAtLimit(true);
      onChange(max);
    } else {
      setLocalVal(raw);
      setIsAtLimit(n === max);
      onChange(Math.max(0, n));
    }
  };

  const handleBlur = () => {
    if (localVal === '') {
      onChange(0);
      return;
    }
    const n = parseFloat(localVal);
    const clamped = clampSafe(isNaN(n) ? 0 : n, 0, max);
    setLocalVal(clamped === 0 ? '' : String(clamped));
    onChange(clamped);
  };

  const currentNum = localVal === '' ? 0 : parseFloat(localVal);
  const unitBadge = currentNum > 0 ? formatIndianUnits(currentNum) : null;

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center gap-1.5">
        <span className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
          <FinancialTooltip term={label} iconOnly={true}>{label}</FinancialTooltip>
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {isAtLimit && (
            <span className="text-[8.5px] font-black uppercase tracking-tight px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              Max Cap
            </span>
          )}
          {unitBadge && (
            <span className="text-[9.5px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 shadow-2xs">
              {unitBadge}
            </span>
          )}
          {desc && !unitBadge && <span className="text-[9px] text-slate-400 dark:text-slate-500 italic">{desc}</span>}
        </div>
      </div>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold pointer-events-none">₹</span>
        <input 
          type="number" 
          value={localVal} 
          placeholder="0"
          max={max}
          maxLength={15}
          onChange={handleChange}
          onBlur={handleBlur}
          className={`w-full pl-7 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border ${
            isAtLimit ? 'border-amber-400 dark:border-amber-500/50 ring-1 ring-amber-400/20' : 'border-slate-200 dark:border-slate-800'
          } rounded-xl text-sm font-semibold focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all dark:text-white`}
        />
      </div>
    </div>
  );
};

const IncomeTaxEstimator: React.FC<Props> = ({ initialData, profile }) => {
  const [selectedYear, setSelectedYear] = useState<'2025-26' | '2026-27'>('2026-27');
  const [ageGroup, setAgeGroup] = useState<'non-senior' | 'senior' | 'super-senior'>('non-senior');

  // Income Heads
  const [salary, setSalary] = useState<number>(initialData?.income || 1200000);
  const [otherSources, setOtherSources] = useState<number>(0);
  const [businessIncome, setBusinessIncome] = useState<number>(0);

  // Presumptive Business/Professional Income u/s 44AD / 44ADA
  const [isPresumptive, setIsPresumptive] = useState<boolean>(false);
  const [presumptiveType, setPresumptiveType] = useState<'44AD' | '44ADA'>('44ADA');
  const [grossReceipts, setGrossReceipts] = useState<number>(0);
  const [actualExpenses, setActualExpenses] = useState<number>(0);
  const [presumptiveDigitalPercent, setPresumptiveDigitalPercent] = useState<number>(100); // 100 means 100% digital transactions (6% tax rate)

  // Capital Gains Breakdown (Special Tax Rates)
  const [stcg111A, setStcg111A] = useState<number>(0); // Listed shares/MFs @ 20%
  const [ltcg112A, setLtcg112A] = useState<number>(0); // Listed shares/MFs @ 12.5% u/s 112A (1.25L exemption)
  const [ltcg112, setLtcg112] = useState<number>(0);   // Real Estate / Gold @ 12.5% u/s 112 (without indexation)
  const [otherStcg, setOtherStcg] = useState<number>(0); // Debt MFs, unlisted shares, etc @ slab rates

  // House Property details
  const [rentReceived, setRentReceived] = useState<number>(0);
  const [muniTaxes, setMuniTaxes] = useState<number>(0);
  const [hpInterest, setHpInterest] = useState<number>(0);

  // Deductions (Old Regime Only)
  const [deduction80C, setDeduction80C] = useState<number>(0);
  const [deduction80D, setDeduction80D] = useState<number>(0);
  const [deduction80TTA, setDeduction80TTA] = useState<number>(0);
  const [deduction80CCD1B, setDeduction80CCD1B] = useState<number>(0); // Voluntary NPS
  const [deduction80CCD2, setDeduction80CCD2] = useState<number>(0);   // Employer NPS (Both Regimes)
  const [deduction80E, setDeduction80E] = useState<number>(0);       // Education loan interest
  const [deduction80G, setDeduction80G] = useState<number>(0);       // Charity/Donations
  const [deduction80GG, setDeduction80GG] = useState<number>(0);     // Rent deduction (no HRA)

  const [expandedSection, setExpandedSection] = useState<string | null>('salary');

  const [autofillSuccessMsg, setAutofillSuccessMsg] = useState<string | null>(null);

  const handleAutofillFromProfile = () => {
    if (!profile) return;
    
    // Monthly income to annual salary
    const annualIncome = (profile.monthlyIncome || 0) * 12;
    if (annualIncome > 0) {
      setSalary(annualIncome);
    }

    // Map EPF/PPF to 80C
    if (profile.assets && profile.assets.epf_ppf) {
      setDeduction80C(Math.min(150000, profile.assets.epf_ppf));
    }

    // Map home loan to Section 24(b) House Property Interest
    if (profile.liabilities && profile.liabilities.homeLoan > 0) {
      // Estimate 8.5% annual interest on outstanding home loan
      const estimatedInterest = Math.min(200000, Math.round(profile.liabilities.homeLoan * 0.085));
      setHpInterest(estimatedInterest);
    }

    setAutofillSuccessMsg(`Successfully imported values from ${profile.name}'s profile: Annual Salary (${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(annualIncome)}), Sec 80C deductions, and Home Loan interest!`);
    
    setTimeout(() => {
      setAutofillSuccessMsg(null);
    }, 5000);
  };

  const handleResetInputs = () => {
    setSalary(0);
    setOtherSources(0);
    setBusinessIncome(0);
    setStcg111A(0);
    setLtcg112A(0);
    setLtcg112(0);
    setOtherStcg(0);
    setRentReceived(0);
    setMuniTaxes(0);
    setHpInterest(0);
    setDeduction80C(0);
    setDeduction80D(0);
    setDeduction80TTA(0);
    setDeduction80CCD1B(0);
    setDeduction80CCD2(0);
    setDeduction80E(0);
    setDeduction80G(0);
    setDeduction80GG(0);
    setIsPresumptive(false);
    setGrossReceipts(0);
    setActualExpenses(0);
  };

  // Calculations for House Property
  const hpIncome = useMemo(() => {
    const nav = Math.max(0, rentReceived - muniTaxes);
    const stdDed = nav * 0.3; // 30% u/s 24(a)
    return nav - stdDed - hpInterest;
  }, [rentReceived, muniTaxes, hpInterest]);

  // Aggregate Normal Income
  const totalNormalIncome = useMemo(() => {
    const hpNet = hpIncome > 0 ? hpIncome : 0;
    const finalBusinessIncome = isPresumptive 
      ? (presumptiveType === '44ADA' ? grossReceipts * 0.5 : grossReceipts * (presumptiveDigitalPercent === 100 ? 0.06 : 0.08))
      : businessIncome;
    return salary + finalBusinessIncome + otherSources + otherStcg + hpNet;
  }, [salary, businessIncome, otherSources, otherStcg, hpIncome, isPresumptive, presumptiveType, grossReceipts, presumptiveDigitalPercent]);

  // House Property Loss Set-off limits:
  // Old regime: up to ₹2,00,000 can be set-off against normal income
  // New regime: Loss cannot be set-off against other heads (u/s 24b self-occupied is ignored)
  const hpLossToSetOffOld = useMemo(() => {
    return hpIncome < 0 ? Math.min(200000, Math.abs(hpIncome)) : 0;
  }, [hpIncome]);

  const grossTotalIncome = useMemo(() => {
    return totalNormalIncome + stcg111A + ltcg112A + ltcg112 + (hpIncome < 0 ? hpIncome : 0);
  }, [totalNormalIncome, stcg111A, ltcg112A, ltcg112, hpIncome]);

  // Standard deductions:
  // Salaried standard deduction:
  // Old Regime: ₹50,000
  // New Regime: ₹75,000
  const stdDedSalaryOld = salary > 0 ? 50000 : 0;
  const stdDedSalaryNew = salary > 0 ? 75000 : 0;

  // Chapter VI-A Deductions (Old Regime)
  const deductionsOldTotal = useMemo(() => {
    const final80C = Math.min(150000, deduction80C);
    // 80D limits: Non-senior up to 25k, senior up to 50k
    const max80D = ageGroup === 'non-senior' ? 25000 : 50000;
    const final80D = Math.min(max80D, deduction80D);
    
    // 80TTA/TTB: Non-senior up to 10k (TTA), Senior up to 50k (TTB)
    const maxTTA = ageGroup === 'non-senior' ? 10000 : 50000;
    const final80TTA = Math.min(maxTTA, deduction80TTA);

    const final80CCD1B = Math.min(50000, deduction80CCD1B);

    // Section 80GG Rent limit: Max 60,000 annually (5000/month)
    const final80GG = Math.min(60000, deduction80GG);

    return final80C + final80D + final80TTA + final80CCD1B + deduction80E + deduction80G + final80GG;
  }, [deduction80C, deduction80D, deduction80TTA, deduction80CCD1B, deduction80E, deduction80G, deduction80GG, ageGroup]);

  // Helper: Slab Tax Generator
  const calculateSlabTax = (taxableNormal: number, isNewRegime: boolean, age: 'non-senior' | 'senior' | 'super-senior') => {
    const slabs: { limit: number; rate: number }[] = [];
    const breakdown: { range: string; taxable: number; rate: number; tax: number }[] = [];

    if (isNewRegime) {
      // New Regime slabs are unified across all age groups (Finance Act 2025 and 2026)
      const limits = [400000, 800000, 1200000, 1600000, 2000000, 2400000];
      const rates = [0.05, 0.10, 0.15, 0.20, 0.25, 0.30];
      
      let temp = taxableNormal;
      let prevLimit = 0;
      let totalTax = 0;

      // Slab 0: Up to 4L (0%)
      const slab0Taxable = Math.min(temp, 400000);
      breakdown.push({ range: '₹0 - ₹4 Lakh', taxable: slab0Taxable, rate: 0, tax: 0 });
      temp -= slab0Taxable;
      prevLimit = 400000;

      for (let i = 0; i < limits.length; i++) {
        if (temp <= 0) break;
        const nextLimit = limits[i];
        if (i === limits.length - 1) {
          // Last slab (Above 24L)
          const slabTaxable = temp;
          const tax = slabTaxable * rates[i];
          totalTax += tax;
          breakdown.push({ range: `Above ₹24 Lakh`, taxable: slabTaxable, rate: rates[i] * 100, tax });
          temp = 0;
        } else {
          const slabSize = limits[i + 1] - limits[i];
          const slabTaxable = Math.min(temp, slabSize);
          const tax = slabTaxable * rates[i];
          totalTax += tax;
          breakdown.push({ range: `₹${(limits[i]/100000).toFixed(0)}L - ₹${(limits[i+1]/100000).toFixed(0)}L`, taxable: slabTaxable, rate: rates[i] * 100, tax });
          temp -= slabTaxable;
        }
      }
      return { tax: totalTax, breakdown };
    } else {
      // Old Regime slabs vary by age group
      let basicExemption = 250000;
      if (age === 'senior') basicExemption = 300000;
      else if (age === 'super-senior') basicExemption = 500000;

      let temp = taxableNormal;
      let totalTax = 0;

      // Slab 1: Basic Exemption (0%)
      const slab1Taxable = Math.min(temp, basicExemption);
      breakdown.push({ range: `₹0 - ₹${(basicExemption/100000).toFixed(1)} Lakh`, taxable: slab1Taxable, rate: 0, tax: 0 });
      temp -= slab1Taxable;

      if (basicExemption === 250000) {
        // Slab 2: 2.5L to 5L (5%)
        const slab2Taxable = Math.min(temp, 250000);
        if (slab2Taxable > 0) {
          const tax = slab2Taxable * 0.05;
          totalTax += tax;
          breakdown.push({ range: '₹2.5L - ₹5 Lakh', taxable: slab2Taxable, rate: 5, tax });
          temp -= slab2Taxable;
        }
      } else if (basicExemption === 300000) {
        // Slab 2: 3L to 5L (5%)
        const slab2Taxable = Math.min(temp, 200000);
        if (slab2Taxable > 0) {
          const tax = slab2Taxable * 0.05;
          totalTax += tax;
          breakdown.push({ range: '₹3L - ₹5 Lakh', taxable: slab2Taxable, rate: 5, tax });
          temp -= slab2Taxable;
        }
      }

      // Slab 3: 5L to 10L (20%)
      const slab3Taxable = Math.min(temp, 500000);
      if (slab3Taxable > 0) {
        const tax = slab3Taxable * 0.20;
        totalTax += tax;
        breakdown.push({ range: '₹5L - ₹10 Lakh', taxable: slab3Taxable, rate: 20, tax });
        temp -= slab3Taxable;
      }

      // Slab 4: Above 10L (30%)
      if (temp > 0) {
        const tax = temp * 0.30;
        totalTax += tax;
        breakdown.push({ range: 'Above ₹10 Lakh', taxable: temp, rate: 30, tax });
      }

      return { tax: totalTax, breakdown };
    }
  };

  // Tax computation details for Old and New Regimes
  const computation = useMemo(() => {
    // ----------------------
    // 1. OLD REGIME DETAILS
    // ----------------------
    const hpSetoffOld = Math.max(0, hpIncome < 0 ? Math.min(200000, Math.abs(hpIncome)) : 0);
    const taxableNormalOld = Math.max(0, totalNormalIncome - hpSetoffOld - stdDedSalaryOld - deductionsOldTotal - deduction80CCD2);
    const totalTaxableOld = taxableNormalOld + stcg111A + ltcg112A + ltcg112;

    const slabOldCalculated = calculateSlabTax(taxableNormalOld, false, ageGroup);
    const baseSlabTaxOld = slabOldCalculated.tax;

    // Special Capital Gains tax Old Regime
    const specialStcgOld = stcg111A * 0.20; // 20% listed STCG u/s 111A
    const ltcg112AExemptOld = Math.max(0, ltcg112A - 125000);
    const specialLtcg112AOld = ltcg112AExemptOld * 0.125; // 12.5% u/s 112A (July 2024 budget standard)
    const specialLtcg112Old = ltcg112 * 0.125; // 12.5% real estate u/s 112 (without indexation standard)

    const basicTaxOld = baseSlabTaxOld + specialStcgOld + specialLtcg112AOld + specialLtcg112Old;

    // Rebate u/s 87A (Old Regime): total taxable income <= 5,00,000 gets 100% base tax rebate up to 12.5k
    let rebateOld = totalTaxableOld <= 500000 ? Math.min(basicTaxOld, 12500) : 0;
    
    let taxAfterRebateOld = Math.max(0, basicTaxOld - rebateOld);
    
    // Surcharge (Old Regime)
    let surchargeRateOld = 0;
    if (totalTaxableOld > 50000000) surchargeRateOld = 0.25; // Capped at 25% now u/s Finance Act
    else if (totalTaxableOld > 20000000) surchargeRateOld = 0.25;
    else if (totalTaxableOld > 10000000) surchargeRateOld = 0.15;
    else if (totalTaxableOld > 5000000) surchargeRateOld = 0.10;

    let surchargeOld = taxAfterRebateOld * surchargeRateOld;

    // Marginal Relief Old Regime for Surcharge
    if (totalTaxableOld > 5000000 && surchargeRateOld > 0) {
      let limit = 5000000;
      if (totalTaxableOld > 20000000) limit = 20000000;
      else if (totalTaxableOld > 10000000) limit = 10000000;

      // Calculate base tax at exactly limit
      const slabTaxAtLimit = calculateSlabTax(Math.min(taxableNormalOld, limit), false, ageGroup).tax;
      const totalTaxAtLimit = slabTaxAtLimit + specialStcgOld + specialLtcg112AOld + specialLtcg112Old; // simplified
      
      const excessIncome = totalTaxableOld - limit;
      const excessTaxIncludingSurcharge = (taxAfterRebateOld + surchargeOld) - totalTaxAtLimit;

      if (excessTaxIncludingSurcharge > excessIncome) {
        const relief = excessTaxIncludingSurcharge - excessIncome;
        surchargeOld = Math.max(0, surchargeOld - relief);
      }
    }

    const cessOld = (taxAfterRebateOld + surchargeOld) * 0.04;
    const finalTaxOld = taxAfterRebateOld + surchargeOld + cessOld;

    // ----------------------
    // 2. NEW REGIME DETAILS
    // ----------------------
    // Standard deduction of 75k + Employer NPS u/s 80CCD(2) are deductible
    const taxableNormalNew = Math.max(0, totalNormalIncome - stdDedSalaryNew - deduction80CCD2);
    const totalTaxableNew = taxableNormalNew + stcg111A + ltcg112A + ltcg112;

    const slabNewCalculated = calculateSlabTax(taxableNormalNew, true, ageGroup);
    const baseSlabTaxNew = slabNewCalculated.tax;

    // Special Capital Gains tax New Regime
    const specialStcgNew = stcg111A * 0.20; // 20%
    const ltcg112AExemptNew = Math.max(0, ltcg112A - 125000);
    const specialLtcg112ANew = ltcg112AExemptNew * 0.125; // 12.5% u/s 112A
    const specialLtcg112New = ltcg112 * 0.125; // 12.5% u/s 112

    const basicTaxNew = baseSlabTaxNew + specialStcgNew + specialLtcg112ANew + specialLtcg112New;

    // Rebate u/s 87A (New Regime): 100% tax rebate if taxable income <= 12 Lakhs (FY 2025-26/FY 2026-27 under standard slabs).
    // Note: Special rate tax like 112A is not eligible for 87A rebate u/s 112A itself, but slab tax & 111A STCG are eligible.
    // Let's model this carefully. Rebate is capped at tax liability excluding LTCG u/s 112A.
    const eligibleTaxForRebateNew = baseSlabTaxNew + specialStcgNew + specialLtcg112New;
    let rebateNew = 0;
    
    if (totalTaxableNew <= 1200000) {
      rebateNew = eligibleTaxForRebateNew;
    } else {
      // Marginal Relief u/s 87A for New Regime (FY 2025-26 & FY 2026-27):
      // If total income marginally exceeds 12 Lakhs, the tax after rebate cannot exceed the income exceeding 12 Lakhs.
      const excessIncomeNew = totalTaxableNew - 1200000;
      if (eligibleTaxForRebateNew > excessIncomeNew && excessIncomeNew > 0) {
        rebateNew = eligibleTaxForRebateNew - excessIncomeNew;
      }
    }

    let taxAfterRebateNew = Math.max(0, basicTaxNew - rebateNew);

    // Surcharge (New Regime - Capped at 25%)
    let surchargeRateNew = 0;
    if (totalTaxableNew > 50000000) surchargeRateNew = 0.25;
    else if (totalTaxableNew > 20000000) surchargeRateNew = 0.25;
    else if (totalTaxableNew > 10000000) surchargeRateNew = 0.15;
    else if (totalTaxableNew > 5000000) surchargeRateNew = 0.10;

    let surchargeNew = taxAfterRebateNew * surchargeRateNew;

    // Marginal Relief New Regime for Surcharge
    if (totalTaxableNew > 5000000 && surchargeRateNew > 0) {
      let limit = 5000000;
      if (totalTaxableNew > 20000000) limit = 20000000;
      else if (totalTaxableNew > 10000000) limit = 10000000;

      const slabTaxAtLimit = calculateSlabTax(Math.min(taxableNormalNew, limit), true, ageGroup).tax;
      const totalTaxAtLimit = slabTaxAtLimit + specialStcgNew + specialLtcg112ANew + specialLtcg112New;
      
      const excessIncome = totalTaxableNew - limit;
      const excessTaxIncludingSurcharge = (taxAfterRebateNew + surchargeNew) - totalTaxAtLimit;

      if (excessTaxIncludingSurcharge > excessIncome) {
        const relief = excessTaxIncludingSurcharge - excessIncome;
        surchargeNew = Math.max(0, surchargeNew - relief);
      }
    }

    const cessNew = (taxAfterRebateNew + surchargeNew) * 0.04;
    const finalTaxNew = taxAfterRebateNew + surchargeNew + cessNew;

    return {
      old: {
        gross: grossTotalIncome,
        normalTaxable: taxableNormalOld,
        totalTaxable: totalTaxableOld,
        slabCalculated: slabOldCalculated,
        specialTax: specialStcgOld + specialLtcg112AOld + specialLtcg112Old,
        rebate: rebateOld,
        surcharge: surchargeOld,
        cess: cessOld,
        totalTax: finalTaxOld
      },
      new: {
        gross: grossTotalIncome,
        normalTaxable: taxableNormalNew,
        totalTaxable: totalTaxableNew,
        slabCalculated: slabNewCalculated,
        specialTax: specialStcgNew + specialLtcg112ANew + specialLtcg112New,
        rebate: rebateNew,
        surcharge: surchargeNew,
        cess: cessNew,
        totalTax: finalTaxNew
      }
    };
  }, [
    totalNormalIncome, hpIncome, stdDedSalaryOld, stdDedSalaryNew,
    deductionsOldTotal, deduction80CCD2, stcg111A, ltcg112A, ltcg112, ageGroup
  ]);

  const recommended = computation.new.totalTax <= computation.old.totalTax ? 'New' : 'Old';
  const taxSavings = Math.abs(computation.old.totalTax - computation.new.totalTax);

  // Active regime's slab details for progress rendering
  const activeSlabs = recommended === 'New' ? computation.new.slabCalculated.breakdown : computation.old.slabCalculated.breakdown;
  const activeTaxableNormal = recommended === 'New' ? computation.new.normalTaxable : computation.old.normalTaxable;

  return (
    <div className="space-y-6 animate-slide-up pb-10">
      {/* HEADER CONTROLS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
         <div>
            <h3 className="text-xl font-display font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Calculator className="text-emerald-500" size={22} />
              Professional Tax Planner & Estimator
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Comprehensive FY {selectedYear} statutory computational ledger with precise surcharge thresholds.
            </p>
         </div>
         
         <div className="flex flex-wrap items-center gap-3">
           <button 
             onClick={handleResetInputs}
             className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
           >
             Reset Inputs
           </button>
           <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800">
             <button
               onClick={() => setSelectedYear('2025-26')}
               className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${selectedYear === '2025-26' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
             >
               FY 25-26
             </button>
             <button
               onClick={() => setSelectedYear('2026-27')}
               className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${selectedYear === '2026-27' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
             >
               FY 26-27
             </button>
           </div>
           <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <Calculator size={20} />
           </div>
         </div>
      </div>

      {/* PERSONALIZED PROFILE BANNER */}
      {profile && (
        <div className="bg-gradient-to-r from-emerald-500/5 to-teal-500/5 border border-emerald-500/15 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm animate-fade-in">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <span className="p-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Sparkles size={14} className="animate-pulse" />
              </span>
              <span className="text-xs font-black text-emerald-800 dark:text-emerald-400 uppercase tracking-widest">Personalized Context Detected</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              We found a complete asset, liability, and income ledger for <strong className="text-slate-850 dark:text-white">{profile.name}</strong>. You can instantly synchronize this estimator with your personal context.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAutofillFromProfile}
            className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-md flex items-center justify-center gap-1.5 shrink-0"
          >
            <Sparkles size={13} /> Auto-Fill Profile Data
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

      {/* TAXPAYER AGE CATEGORY PICKER */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-0.5">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Taxpayer Age Bracket</span>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Under Old Regime, age affects your basic exemption ceiling (Up to ₹5L for Super Seniors).</span>
        </div>
        <div className="grid grid-cols-3 gap-2 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800 w-full md:w-auto">
          <button 
            onClick={() => setAgeGroup('non-senior')}
            className={`px-3 py-2 text-xs font-bold rounded-lg transition-all ${ageGroup === 'non-senior' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow' : 'text-slate-400 hover:text-slate-600'}`}
          >
            General (&lt;60)
          </button>
          <button 
            onClick={() => setAgeGroup('senior')}
            className={`px-3 py-2 text-xs font-bold rounded-lg transition-all ${ageGroup === 'senior' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow' : 'text-slate-400 hover:text-slate-600'}`}
          >
            Senior (60-80)
          </button>
          <button 
            onClick={() => setAgeGroup('super-senior')}
            className={`px-3 py-2 text-xs font-bold rounded-lg transition-all ${ageGroup === 'super-senior' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow' : 'text-slate-400 hover:text-slate-600'}`}
          >
            Super (80+)
          </button>
        </div>
      </div>

      {/* INPUT SECTIONS ACCORDION */}
      <div className="space-y-3">
        
        {/* Salary & Other Standard Heads */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm transition-all duration-300">
          <button onClick={() => setExpandedSection(expandedSection === 'salary' ? null : 'salary')} className="w-full px-4 py-3 flex items-center justify-between bg-slate-50/50 dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-widest flex items-center gap-2">
              <Layers size={14} className="text-emerald-500" /> Salary, Profession & Others
            </span>
            {expandedSection === 'salary' ? <ChevronUp size={16} className="dark:text-slate-400"/> : <ChevronDown size={16} className="dark:text-slate-400"/>}
          </button>
          {expandedSection === 'salary' && (
            <div className="p-4 space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <InputGroup label="Gross Salary" value={salary} onChange={setSalary} desc="Form 16 Line 10" />
                {!isPresumptive ? (
                  <InputGroup label="Business/Profession Income" value={businessIncome} onChange={setBusinessIncome} desc="Net revenue/Regular accounting" />
                ) : (
                  <div className="p-3 bg-indigo-500/5 dark:bg-indigo-500/5 border border-indigo-500/10 rounded-xl space-y-2">
                    <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-400 block uppercase tracking-widest">Presumptive Mode Active</span>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Declared Income: <span className="font-bold text-slate-800 dark:text-white">₹{Math.round(presumptiveType === '44ADA' ? grossReceipts * 0.5 : grossReceipts * (presumptiveDigitalPercent === 100 ? 0.06 : 0.08)).toLocaleString()}</span>
                    </p>
                  </div>
                )}
                <InputGroup label="Income from Other Sources" value={otherSources} onChange={setOtherSources} desc="Savings/FD Interest/Dividends" />
              </div>

              {/* Presumptive taxation selector */}
              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Presumptive Taxation Optimizer (Sec 44AD / 44ADA)</h4>
                    <p className="text-[10px] text-slate-500 leading-normal mt-0.5">Declare a flat profit rate and save on detailed book auditing.</p>
                  </div>
                  <button 
                    onClick={() => setIsPresumptive(!isPresumptive)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all self-start ${
                      isPresumptive 
                        ? 'bg-indigo-600 text-white shadow-sm' 
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {isPresumptive ? 'Disable Presumptive' : 'Enable Presumptive'}
                  </button>
                </div>

                {isPresumptive && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800/60 animate-fade-in">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Scheme Type</label>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setPresumptiveType('44ADA')}
                          className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs border transition-all ${
                            presumptiveType === '44ADA'
                              ? 'bg-indigo-600/10 text-indigo-600 border-indigo-500/20 dark:bg-indigo-500/10'
                              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          Sec 44ADA (Professionals)
                        </button>
                        <button 
                          onClick={() => setPresumptiveType('44AD')}
                          className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs border transition-all ${
                            presumptiveType === '44AD'
                              ? 'bg-indigo-600/10 text-indigo-600 border-indigo-500/20 dark:bg-indigo-500/10'
                              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          Sec 44AD (Businesses)
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal italic">
                        {presumptiveType === '44ADA' 
                          ? 'For freelancers, developers, consultants, doctors, lawyers, etc. profit rate is 50%.' 
                          : 'For traders, retailers, manufacturers with turnover up to ₹3 Crores.'
                        }
                      </p>
                    </div>

                    <div className="space-y-3">
                      <InputGroup label="Gross Receipts" value={grossReceipts} onChange={setGrossReceipts} desc="Total invoices / collections" />
                      
                      {presumptiveType === '44AD' && (
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Digital Inflow Rate</label>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => setPresumptiveDigitalPercent(100)}
                              className={`flex-1 py-1.5 px-2 rounded-lg font-bold text-[10px] border transition-all ${
                                presumptiveDigitalPercent === 100
                                  ? 'bg-emerald-600/10 text-emerald-600 border-emerald-500/20'
                                  : 'bg-white dark:bg-slate-900 text-slate-600 border-slate-200 dark:border-slate-800'
                              }`}
                            >
                              100% Digital (6% profit)
                            </button>
                            <button
                              onClick={() => setPresumptiveDigitalPercent(0)}
                              className={`flex-1 py-1.5 px-2 rounded-lg font-bold text-[10px] border transition-all ${
                                presumptiveDigitalPercent === 0
                                  ? 'bg-amber-600/10 text-amber-600 border-amber-500/20'
                                  : 'bg-white dark:bg-slate-900 text-slate-600 border-slate-200 dark:border-slate-800'
                              }`}
                            >
                              Cash Involved (8% profit)
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Optimizer Advice Card */}
                    <div className="md:col-span-2 p-3 bg-emerald-500/5 dark:bg-emerald-500/5 border border-emerald-500/10 rounded-xl space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest">Optimization Analysis</span>
                        <div className="w-full sm:w-48">
                          <InputGroup label="Estimate Expenses" value={actualExpenses} onChange={setActualExpenses} desc="Actual expense estimate" />
                        </div>
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 space-y-1">
                        {grossReceipts > 0 ? (
                          (() => {
                            const presumptiveProfit = presumptiveType === '44ADA' 
                              ? grossReceipts * 0.5 
                              : grossReceipts * (presumptiveDigitalPercent === 100 ? 0.06 : 0.08);
                            const actualProfit = Math.max(0, grossReceipts - actualExpenses);
                            const difference = actualProfit - presumptiveProfit;

                            if (difference > 0) {
                              return (
                                <p className="text-emerald-600 dark:text-emerald-400 font-medium leading-relaxed">
                                  ✓ <strong>Highly Optimal</strong>: Section {presumptiveType} reduces your taxable profit by <strong>₹{Math.round(difference).toLocaleString()}</strong> compared to your actual estimated profits! You legally avoid paying tax on this difference and are exempt from maintaining audited accounts u/s 44AA/44AB.
                                </p>
                              );
                            } else if (difference < 0) {
                              return (
                                <p className="text-amber-600 dark:text-amber-400 font-medium leading-relaxed">
                                  ⚠ <strong>Caution</strong>: Your actual expenses are high, meaning your actual business profit (₹{Math.round(actualProfit).toLocaleString()}) is lower than the presumptive profit threshold (₹{Math.round(presumptiveProfit).toLocaleString()}). Filing under normal bookkeeping (ITR-3) might save you more tax, though it requires maintaining audited accounts.
                                </p>
                              );
                            } else {
                              return (
                                <p className="text-slate-500 leading-relaxed">
                                  Input your estimated actual expenses above to let our algorithm analyze if presumptive taxation is more optimal than normal book maintenance.
                                </p>
                              );
                            }
                          })()
                        ) : (
                          <p className="text-slate-400 dark:text-slate-500 italic">Enter your Gross Receipts to see the comparative benefit analysis.</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Capital Gains (Surgical breakdown for Special Rates) */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm transition-all duration-300">
          <button onClick={() => setExpandedSection(expandedSection === 'cg' ? null : 'cg')} className="w-full px-4 py-3 flex items-center justify-between bg-slate-50/50 dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-widest flex items-center gap-2">
              <TrendingUp size={14} className="text-emerald-500" /> Advanced Capital Gains Breakdown
            </span>
            {expandedSection === 'cg' ? <ChevronUp size={16} className="dark:text-slate-400"/> : <ChevronDown size={16} className="dark:text-slate-400"/>}
          </button>
          {expandedSection === 'cg' && (
            <div className="p-4 space-y-4 animate-fade-in">
              <p className="text-[11px] text-slate-400 leading-normal">
                Special tax schedules apply to Capital Gains (STCG u/s 111A, LTCG u/s 112A). These bypass normal slab schedules and apply flat, dedicated tax rates.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputGroup label="Listed Equity STCG (Sec 111A)" value={stcg111A} onChange={setStcg111A} desc="Taxed @ 20% flat" />
                <InputGroup label="Listed Equity LTCG (Sec 112A)" value={ltcg112A} onChange={setLtcg112A} desc="Taxed @ 12.5% over ₹1.25L" />
                <InputGroup label="Real Estate / Gold LTCG (Sec 112)" value={ltcg112} onChange={setLtcg112} desc="Taxed @ 12.5% without indexation" />
                <InputGroup label="Debt & Other STCG" value={otherStcg} onChange={setOtherStcg} desc="Added to Normal income (slab rates)" />
              </div>
            </div>
          )}
        </div>

        {/* House Property Section */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm transition-all duration-300">
          <button onClick={() => setExpandedSection(expandedSection === 'hp' ? null : 'hp')} className="w-full px-4 py-3 flex items-center justify-between bg-slate-50/50 dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-widest flex items-center gap-2">
              <Calculator size={14} className="text-emerald-500" /> House Property (u/s 24)
            </span>
            {expandedSection === 'hp' ? <ChevronUp size={16} className="dark:text-slate-400"/> : <ChevronDown size={16} className="dark:text-slate-400"/>}
          </button>
          {expandedSection === 'hp' && (
            <div className="p-4 space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <InputGroup label="Rent Received" value={rentReceived} onChange={setRentReceived} desc="Annual Rent from property" max={LIMITS.RENT_MAX} />
                <InputGroup label="Municipal Taxes Paid" value={muniTaxes} onChange={setMuniTaxes} desc="Paid to local body" max={LIMITS.RENT_MAX} />
                <InputGroup label="Interest on Home Loan" value={hpInterest} onChange={setHpInterest} desc="Self-occupied/Let-out interest" max={LIMITS.HOME_LOAN_INT_MAX} />
              </div>
              
              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl text-[11px] font-medium text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 shadow-inner">
                <div className="flex justify-between mb-1.5"><span>Net Annual Value (Rent - Taxes):</span> <span className="font-bold text-slate-850 dark:text-slate-200">₹{Math.max(0, rentReceived - muniTaxes).toLocaleString()}</span></div>
                <div className="flex justify-between mb-1.5"><span>Standard Deduction (30% u/s 24a):</span> <span className="text-rose-500">-₹{(Math.max(0, rentReceived - muniTaxes) * 0.3).toLocaleString()}</span></div>
                <div className="flex justify-between mb-1.5"><span>Home Loan Interest Deduction (u/s 24b):</span> <span className="text-rose-500">-₹{hpInterest.toLocaleString()}</span></div>
                <div className="flex justify-between font-bold border-t border-slate-200 dark:border-slate-800 mt-2.5 pt-2.5 text-slate-900 dark:text-white">
                  <span>Net House Property Income:</span> 
                  <span className={hpIncome >= 0 ? 'text-emerald-600' : 'text-rose-600'}>₹{hpIncome.toLocaleString()}</span>
                </div>
                {hpIncome < 0 && (
                   <p className="mt-2 text-[10px] text-slate-400 dark:text-slate-500 italic font-normal">* Loss from HP can be set-off against normal income heads up to ₹2 Lakhs in the Old Regime only.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Deductions Breakdown */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm transition-all duration-300">
          <button onClick={() => setExpandedSection(expandedSection === 'ded' ? null : 'ded')} className="w-full px-4 py-3 flex items-center justify-between bg-slate-50/50 dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-widest flex items-center gap-2">
              <ShieldCheck size={14} className="text-emerald-500" /> Deductions Checklist
            </span>
            {expandedSection === 'ded' ? <ChevronUp size={16} className="dark:text-slate-400"/> : <ChevronDown size={16} className="dark:text-slate-400"/>}
          </button>
          {expandedSection === 'ded' && (
            <div className="p-4 space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <InputGroup label="Section 80C (PPF, ELSS, EPF)" value={deduction80C} onChange={setDeduction80C} desc="Old only - Max 1.5L" max={LIMITS.DEDUCTION_80C_MAX} />
                <InputGroup label="Section 80D (Mediclaim Premium)" value={deduction80D} onChange={setDeduction80D} desc="Old only - Max 25k/50k" max={LIMITS.DEDUCTION_80D_MAX} />
                <InputGroup label="Section 80CCD(1B) Voluntary NPS" value={deduction80CCD1B} onChange={setDeduction80CCD1B} desc="Old only - Max 50k" max={LIMITS.DEDUCTION_80CCD1B_MAX} />
                <InputGroup label="80TTA/TTB Savings Bank Interest" value={deduction80TTA} onChange={setDeduction80TTA} desc="Old only - Max 10k/50k" max={LIMITS.DEDUCTION_80TTA_MAX} />
                <InputGroup label="80CCD(2) Corporate NPS" value={deduction80CCD2} onChange={setDeduction80CCD2} desc="Both regimes - Max 10-14%" max={LIMITS.SALARY_MAX} />
                <InputGroup label="Section 80E Education Loan Int." value={deduction80E} onChange={setDeduction80E} desc="Old only - Actual interest" max={LIMITS.HOME_LOAN_INT_MAX} />
                <InputGroup label="Section 80G Charitable Donations" value={deduction80G} onChange={setDeduction80G} desc="Old only - 50% / 100%" max={LIMITS.SALARY_MAX} />
                <InputGroup label="Section 80GG Rent paid" value={deduction80GG} onChange={setDeduction80GG} desc="Old only - Max 60,000" max={LIMITS.DEDUCTION_80GG_MAX} />
              </div>
            </div>
          )}
        </div>

      </div>

      {/* DYNAMIC PROGRESS SLAB PROGRESS BAR VISUALIZER */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Sparkles className="text-emerald-500" size={16} />
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest">Regime Slabs Utilization Bar</span>
        </div>
        <div className="space-y-4">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Progressive Slab Distribution for: <strong>{recommended} Regime</strong></span>
            <span>Normal Net Taxable: <strong className="text-slate-800 dark:text-white">₹{activeTaxableNormal.toLocaleString()}</strong></span>
          </div>

          {/* Interactive Stacked Horizontal Slabs representing Income division */}
          <div className="w-full bg-slate-100 dark:bg-slate-950 rounded-2xl h-6 flex overflow-hidden border border-slate-200/50 dark:border-slate-800/80 p-0.5">
            {activeSlabs.map((slab, index) => {
              if (activeTaxableNormal <= 0) {
                return (
                  <div key={index} className="h-full bg-slate-200/50 dark:bg-slate-900" style={{ width: index === 0 ? '100%' : '0%' }}>
                    {index === 0 && <span className="text-[9px] font-black text-slate-400 flex items-center justify-center h-full">Income is below taxable threshold</span>}
                  </div>
                );
              }

              const percentage = Math.max(0, Math.min(100, (slab.taxable / activeTaxableNormal) * 100));
              if (percentage <= 0) return null;

              // Color choices based on tax bracket level
              const bgColors = [
                'bg-emerald-500/20 text-emerald-600 border-r border-emerald-500/10',
                'bg-teal-500/25 text-teal-600 border-r border-teal-500/10',
                'bg-sky-500/25 text-sky-600 border-r border-sky-500/10',
                'bg-blue-500/25 text-blue-600 border-r border-blue-500/10',
                'bg-indigo-500/25 text-indigo-600 border-r border-indigo-500/10',
                'bg-orange-500/25 text-orange-600 border-r border-orange-500/10',
                'bg-rose-500/25 text-rose-600'
              ];

              return (
                <div 
                  key={index} 
                  className={`h-full flex items-center justify-center transition-all relative group ${bgColors[index % bgColors.length]}`}
                  style={{ width: `${percentage}%` }}
                >
                  <span className="text-[8px] font-black tracking-wider truncate px-1">
                    {slab.rate === 0 ? 'Nil' : `${slab.rate}%`}
                  </span>
                  
                  {/* Floating Detailed Tooltip */}
                  <div className="absolute bottom-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white rounded-lg px-2.5 py-1.5 text-[9px] font-bold opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-md">
                    <p className="font-extrabold">{slab.range} bracket ({slab.rate}%)</p>
                    <p className="text-slate-400">Allocated Income: ₹{Math.round(slab.taxable).toLocaleString()}</p>
                    <p className="text-emerald-400">Tax Component: ₹{Math.round(slab.tax).toLocaleString()}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Slabs Legend */}
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
            {activeSlabs.map((slab, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${slab.rate === 0 ? 'bg-emerald-500/35' : slab.rate <= 10 ? 'bg-sky-500/35' : 'bg-rose-500/35'}`} />
                <span>{slab.range} ({slab.rate}%): ₹{Math.round(slab.taxable).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* COMPACT REGIME ADVICE SUMMARY */}
      <div className="bg-slate-900 dark:bg-slate-950 rounded-3xl p-4 sm:p-6 text-white shadow-xl relative overflow-hidden group border border-slate-800">
        <div className="absolute top-0 right-0 p-6 opacity-5 rotate-12 group-hover:rotate-0 transition-transform duration-1000 pointer-events-none">
           <Calculator size={100} />
        </div>
        
        <div className="flex flex-col @sm:flex-row sm:flex-row justify-between items-start @sm:items-center sm:items-center gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-500/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-emerald-400 border border-emerald-500/20">
              <Award size={12} /> Optimal Regime Selection
            </div>
            <h4 className="text-xl sm:text-2xl font-display font-black text-white tracking-tight mt-1.5">
              Select: <span className="underline decoration-emerald-500 decoration-wavy">{recommended} Regime</span>
            </h4>
          </div>
          <div className="text-left @sm:text-right sm:text-right bg-white/5 @sm:bg-transparent sm:bg-transparent p-3 @sm:p-0 sm:p-0 rounded-2xl w-full @sm:w-auto sm:w-auto border border-white/10 @sm:border-none sm:border-none">
             <p className="text-[10px] text-slate-400 uppercase font-extrabold tracking-widest mb-0.5">Potential Tax Savings</p>
             <p className="text-xl sm:text-2xl font-mono font-black text-emerald-400 tabular-nums">₹{Math.round(taxSavings).toLocaleString('en-IN')}</p>
          </div>
        </div>

        {/* MOBILE STACKED REGIME COMPARISON CARDS (< 640px container/viewport) */}
        <div className="@sm:hidden sm:hidden space-y-3 relative z-10">
          {[
            { label: 'Gross Total Income', oldVal: `₹${Math.round(computation.old.gross).toLocaleString('en-IN')}`, newVal: `₹${Math.round(computation.new.gross).toLocaleString('en-IN')}`, tone: 'text-white' },
            { label: 'Standard Deduction (Salaried)', oldVal: `-₹${stdDedSalaryOld.toLocaleString('en-IN')}`, newVal: `-₹${stdDedSalaryNew.toLocaleString('en-IN')}`, tone: 'text-rose-400' },
            { label: 'Chapter VI-A Deductions', oldVal: `-₹${deductionsOldTotal.toLocaleString('en-IN')}`, newVal: deduction80CCD2 > 0 ? `-₹${deduction80CCD2.toLocaleString('en-IN')}` : '—', tone: 'text-rose-400' },
            { label: 'House Property Loss Set-off (u/s 71)', oldVal: `-₹${hpLossToSetOffOld.toLocaleString('en-IN')}`, newVal: '—', tone: 'text-rose-400' },
            { label: 'Net Taxable Income', oldVal: `₹${Math.round(computation.old.totalTaxable).toLocaleString('en-IN')}`, newVal: `₹${Math.round(computation.new.totalTaxable).toLocaleString('en-IN')}`, tone: 'text-white font-bold', highlight: true },
            { label: 'Base Slab Tax', oldVal: `₹${Math.round(computation.old.slabCalculated.tax).toLocaleString('en-IN')}`, newVal: `₹${Math.round(computation.new.slabCalculated.tax).toLocaleString('en-IN')}`, tone: 'text-slate-200' },
            { label: 'Special Capital Gains Tax', oldVal: `₹${Math.round(computation.old.specialTax).toLocaleString('en-IN')}`, newVal: `₹${Math.round(computation.new.specialTax).toLocaleString('en-IN')}`, tone: 'text-slate-200' },
            { label: 'Rebate (Sec 87A / Marginal Relief)', oldVal: `-₹${Math.round(computation.old.rebate).toLocaleString('en-IN')}`, newVal: `-₹${Math.round(computation.new.rebate).toLocaleString('en-IN')}`, tone: 'text-emerald-400' },
            { label: 'Surcharge & Education Cess (4%)', oldVal: `+₹${Math.round(computation.old.surcharge + computation.old.cess).toLocaleString('en-IN')}`, newVal: `+₹${Math.round(computation.new.surcharge + computation.new.cess).toLocaleString('en-IN')}`, tone: 'text-rose-400' },
          ].map((row, idx) => (
            <div key={idx} className={`p-3 rounded-2xl border ${row.highlight ? 'bg-white/10 border-white/20' : 'bg-white/[0.03] border-white/[0.06]'}`}>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">{row.label}</p>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
                <div className="p-2 rounded-xl bg-black/30 border border-white/5">
                  <span className="text-[9px] text-slate-500 uppercase block mb-0.5">Old Regime</span>
                  <span className={row.tone}>{row.oldVal}</span>
                </div>
                <div className="p-2 rounded-xl bg-black/30 border border-white/5">
                  <span className="text-[9px] text-slate-500 uppercase block mb-0.5">New Regime</span>
                  <span className={row.tone}>{row.newVal}</span>
                </div>
              </div>
            </div>
          ))}

          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Final Tax Liability</p>
            <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
              <div>
                <span className="text-[9px] text-slate-400 uppercase block">Old Regime</span>
                <span className="text-base font-black text-white">₹{Math.round(computation.old.totalTax).toLocaleString('en-IN')}</span>
              </div>
              <div>
                <span className="text-[9px] text-emerald-300 uppercase block">New Regime</span>
                <span className="text-base font-black text-emerald-400">₹{Math.round(computation.new.totalTax).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* TABLET & DESKTOP STATUTORY COMPARATIVE LEDGER TABLE (>= 640px) */}
        <div className="hidden @sm:block sm:block space-y-3.5 text-[11px] font-medium relative z-10 font-mono tabular-nums">
           
           <div className="grid grid-cols-3 gap-2 py-2 border-b border-white/10 text-[9px] text-slate-400 font-sans font-black uppercase tracking-widest">
             <span>Computation Particulars</span>
             <span className="text-right">Old Regime</span>
             <span className="text-right">New Regime</span>
           </div>
           
           <div className="grid grid-cols-3 gap-2 py-0.5">
             <span className="text-slate-400 font-sans">Gross Total Income</span>
             <span className="text-right">₹{computation.old.gross.toLocaleString('en-IN')}</span>
             <span className="text-right">₹{computation.new.gross.toLocaleString('en-IN')}</span>
           </div>
           
           <div className="grid grid-cols-3 gap-2 py-0.5">
             <span className="text-slate-400 font-sans">Standard Deduction (Salaried)</span>
             <span className="text-right text-rose-400">-₹{stdDedSalaryOld.toLocaleString('en-IN')}</span>
             <span className="text-right text-rose-400">-₹{stdDedSalaryNew.toLocaleString('en-IN')}</span>
           </div>

           <div className="grid grid-cols-3 gap-2 py-0.5">
             <span className="text-slate-400 font-sans">Chapter VI-A Deductions</span>
             <span className="text-right text-rose-400">-₹{deductionsOldTotal.toLocaleString('en-IN')}</span>
             <span className="text-right text-rose-400">{deduction80CCD2 > 0 ? `-₹${deduction80CCD2.toLocaleString('en-IN')}` : "—"}</span>
           </div>

           <div className="grid grid-cols-3 gap-2 py-0.5">
             <span className="text-slate-400 font-sans">House Property Loss Set-off (u/s 71)</span>
             <span className="text-right text-rose-400">-₹{hpLossToSetOffOld.toLocaleString('en-IN')}</span>
             <span className="text-right text-rose-400">—</span>
           </div>
           
           <div className="grid grid-cols-3 gap-2 font-bold py-2.5 bg-white/5 rounded-xl px-3 -mx-3 border border-white/5">
             <span className="text-white font-sans">Net Taxable Income</span>
             <span className="text-right text-white">₹{Math.round(computation.old.totalTaxable).toLocaleString('en-IN')}</span>
             <span className="text-right text-white">₹{Math.round(computation.new.totalTaxable).toLocaleString('en-IN')}</span>
           </div>
           
           <div className="grid grid-cols-3 gap-2 py-0.5">
             <span className="text-slate-400 font-sans">Base Slab Tax</span>
             <span className="text-right">₹{Math.round(computation.old.slabCalculated.tax).toLocaleString('en-IN')}</span>
             <span className="text-right">₹{Math.round(computation.new.slabCalculated.tax).toLocaleString('en-IN')}</span>
           </div>

           <div className="grid grid-cols-3 gap-2 py-0.5">
             <span className="text-slate-400 font-sans">Special Capital Gains Tax</span>
             <span className="text-right">₹{Math.round(computation.old.specialTax).toLocaleString('en-IN')}</span>
             <span className="text-right">₹{Math.round(computation.new.specialTax).toLocaleString('en-IN')}</span>
           </div>
           
           <div className="grid grid-cols-3 gap-2 py-0.5 text-emerald-400">
             <span className="text-emerald-400 font-sans">Rebate (Sec 87A / Marginal Relief)</span>
             <span className="text-right">-₹{Math.round(computation.old.rebate).toLocaleString('en-IN')}</span>
             <span className="text-right">-₹{Math.round(computation.new.rebate).toLocaleString('en-IN')}</span>
           </div>

           <div className="grid grid-cols-3 gap-2 py-0.5">
             <span className="text-slate-400 font-sans">Surcharge (Marginal Relief Applied)</span>
             <span className="text-right">+₹{Math.round(computation.old.surcharge).toLocaleString('en-IN')}</span>
             <span className="text-right">+₹{Math.round(computation.new.surcharge).toLocaleString('en-IN')}</span>
           </div>
           
           <div className="grid grid-cols-3 gap-2 py-0.5">
             <span className="text-slate-400 font-sans">Education Cess (4%)</span>
             <span className="text-right text-rose-400">+₹{Math.round(computation.old.cess).toLocaleString('en-IN')}</span>
             <span className="text-right text-rose-400">+₹{Math.round(computation.new.cess).toLocaleString('en-IN')}</span>
           </div>
           
           <div className="grid grid-cols-3 gap-2 pt-4 text-base lg:text-lg font-mono font-black items-end border-t border-white/10 tabular-nums">
             <span className="text-brand-400 font-display">Final Tax Liability</span>
             <span className="text-right text-white">₹{Math.round(computation.old.totalTax).toLocaleString('en-IN')}</span>
             <span className="text-right text-emerald-400">₹{Math.round(computation.new.totalTax).toLocaleString('en-IN')}</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default IncomeTaxEstimator;
