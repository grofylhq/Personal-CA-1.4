import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, ArrowRight, ShieldCheck, Info, Calendar, 
  Percent, Scale, Building, Coins, HelpCircle, CheckCircle2, AlertTriangle, FileText
} from 'lucide-react';
import { FinancialTooltip } from '../FinancialTooltip';
import { LiveMarketPulse } from '../LiveMarketPulse';
import { formatIndianUnits, clampSafe, LIMITS } from '../../utils/numberLimits';

import { UserProfile } from '../../types';

interface Props { 
  initialData?: any;
  profile?: UserProfile;
  onConsultPathway?: (prompt: string) => void;
}

type AssetCategory = 'Equity' | 'Property' | 'Gold' | 'Debt' | 'Unlisted';

// Cost Inflation Index (CII) Database for India
const CII_DB: { [key: number]: { label: string; value: number } } = {
  2000: { label: 'Before 2001 (CII: 100)', value: 100 },
  2001: { label: '2001-02', value: 100 },
  2002: { label: '2002-03', value: 105 },
  2003: { label: '2003-04', value: 109 },
  2004: { label: '2004-05', value: 113 },
  2005: { label: '2005-06', value: 117 },
  2006: { label: '2006-07', value: 122 },
  2007: { label: '2007-08', value: 129 },
  2008: { label: '2008-09', value: 137 },
  2009: { label: '2009-10', value: 148 },
  2010: { label: '2010-11', value: 167 },
  2011: { label: '2011-12', value: 184 },
  2012: { label: '2012-13', value: 200 },
  2013: { label: '2013-14', value: 220 },
  2014: { label: '2014-15', value: 240 },
  2015: { label: '2015-16', value: 254 },
  2016: { label: '2016-17', value: 264 },
  2017: { label: '2017-18', value: 272 },
  2018: { label: '2018-19', value: 280 },
  2019: { label: '2019-20', value: 289 },
  2020: { label: '2020-21', value: 301 },
  2021: { label: '2021-22', value: 317 },
  2022: { label: '2022-23', value: 331 },
  2023: { label: '2023-24', value: 348 },
  2024: { label: '2024-25', value: 363 },
  2025: { label: '2025-26', value: 375 },
  2026: { label: '2026-27', value: 388 }
};

const CapitalGainsCalculator: React.FC<Props> = ({ initialData, profile, onConsultPathway }) => {
  const [assetType, setAssetType] = useState<AssetCategory>('Equity');
  const [purchasePrice, setPurchasePrice] = useState<number>(initialData?.purchase || 0);
  const [salePrice, setSalePrice] = useState<number>(initialData?.sale || 0);
  const [transferExpenses, setTransferExpenses] = useState<number>(0);
  
  // Fair Market Value as of 1st April 2001 (For pre-2001 acquisitions)
  const [fmv2001, setFmv2001] = useState<number>(0);
  
  // Financial Year Selection
  const [purchaseYear, setPurchaseYear] = useState<number>(2018); // Default 2018-19
  const [saleYear, setSaleYear] = useState<number>(2025); // Default 2025-26
  
  // Custom exemptions / reinvestment
  const [sec54Reinvestment, setSec54Reinvestment] = useState<number>(0);
  const [sec54ECBonds, setSec54ECBonds] = useState<number>(0);
  
  // Individual's applicable tax slab rate for Short-Term capital gains (STCG)
  const [slabRate, setSlabRate] = useState<number>(30); // Default 30% slab

  const handleResetInputs = () => {
    setPurchasePrice(0);
    setSalePrice(0);
    setTransferExpenses(0);
    setFmv2001(0);
    setPurchaseYear(2018);
    setSaleYear(2025);
    setSec54Reinvestment(0);
    setSec54ECBonds(0);
    setSlabRate(30);
  };

  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    // 1. Core Calculations
    const netConsideration = Math.max(0, salePrice - transferExpenses);
    
    // For pre-2001 properties, take the higher of purchase cost or Fair Market Value on April 1, 2001
    const baseCost = purchaseYear === 2000 ? Math.max(purchasePrice, fmv2001) : purchasePrice;
    const absoluteGain = Math.max(0, netConsideration - baseCost);
    
    // Holding Period determination
    const holdingPeriodYears = Math.max(1, saleYear - purchaseYear);
    
    let isLTCG = false;
    let baseRate = 0;
    let equityExemption = 0;
    let allowsGrandfathering = false;
    let allowsIndexation = false;

    // Determine type of gain and rates based on statutory Indian rules
    switch (assetType) {
      case 'Equity':
        // Listed equities / Equity-oriented mutual funds
        isLTCG = holdingPeriodYears >= 1;
        baseRate = isLTCG ? 12.5 : 20; // Budget 2024 amendment rates
        equityExemption = isLTCG ? 125000 : 0; // ₹1.25L exemption on equity LTCG
        allowsIndexation = false;
        break;
        
      case 'Property':
        // Land & Buildings
        isLTCG = holdingPeriodYears >= 2;
        allowsIndexation = isLTCG;
        // Grandfathering: assets bought before July 23, 2024 can choose 12.5% without indexation OR 20% with indexation
        // Our purchaseYears are before 2024 so allowsGrandfathering is true
        allowsGrandfathering = isLTCG && (purchaseYear < 2024 || (purchaseYear === 2024 && true)); 
        baseRate = isLTCG ? 12.5 : slabRate; // STCG is taxed at slab rates
        break;

      case 'Gold':
        // Gold / Jewellery / Gold ETFs
        isLTCG = holdingPeriodYears >= 2;
        // Budget 2024 reduced Gold LTCG to 12.5% without indexation
        baseRate = isLTCG ? 12.5 : slabRate;
        allowsIndexation = isLTCG; // comparison if bought before July 23, 2024
        allowsGrandfathering = isLTCG && purchaseYear < 2024;
        break;

      case 'Debt':
        // Debt Mutual Funds (Purchased after 1st April 2023) are always STCG taxed at slab rates
        isLTCG = false;
        baseRate = slabRate;
        allowsIndexation = false;
        break;

      case 'Unlisted':
        // Unlisted Shares
        isLTCG = holdingPeriodYears >= 2;
        baseRate = isLTCG ? 12.5 : slabRate;
        allowsIndexation = false;
        break;
    }

    // 2. Indexation & Grandfathering Math
    const ciiPurchase = CII_DB[purchaseYear]?.value || 100;
    const ciiSale = CII_DB[saleYear]?.value || 375;
    const indexedCost = baseCost * (ciiSale / ciiPurchase);
    const indexedGain = Math.max(0, netConsideration - indexedCost);

    // Exemptions under Section 54, 54F, 54EC
    // Section 54EC is capped at ₹50 Lakhs
    const validSec54EC = Math.min(sec54ECBonds, 5000000);
    const totalReinvestmentExemption = sec54Reinvestment + validSec54EC;

    // Apply Exemptions to gains
    const gainAfterReinvestment = Math.max(0, absoluteGain - totalReinvestmentExemption);
    const indexedGainAfterReinvestment = Math.max(0, indexedGain - totalReinvestmentExemption);

    let finalTaxableGain = 0;
    let finalTaxAmount = 0;
    let comparisonText = '';
    let selectedRegime: 'indexed' | 'unindexed' | 'standard' = 'standard';
    let alternativeTax = 0;

    if (allowsGrandfathering && (assetType === 'Property' || assetType === 'Gold')) {
      // Grandfathering Tax calculation: Compare 12.5% unindexed vs 20% indexed
      const unindexedTaxable = Math.max(0, gainAfterReinvestment);
      const unindexedTax = unindexedTaxable * 0.125;

      const indexedTaxable = Math.max(0, indexedGainAfterReinvestment);
      const indexedTax = indexedTaxable * 0.20;

      if (unindexedTax < indexedTax) {
        finalTaxableGain = unindexedTaxable;
        finalTaxAmount = unindexedTax;
        alternativeTax = indexedTax;
        selectedRegime = 'unindexed';
        comparisonText = `The 12.5% Non-Indexed scheme is more beneficial for you, saving ₹${Math.round(indexedTax - unindexedTax).toLocaleString()} compared to the 20% Indexed scheme.`;
      } else {
        finalTaxableGain = indexedTaxable;
        finalTaxAmount = indexedTax;
        alternativeTax = unindexedTax;
        selectedRegime = 'indexed';
        comparisonText = `The 20% Indexed scheme is more beneficial for you, saving ₹${Math.round(unindexedTax - indexedTax).toLocaleString()} compared to the 12.5% Non-Indexed scheme.`;
      }
    } else {
      // Standard taxation flow
      const taxableAfterExemption = Math.max(0, gainAfterReinvestment - equityExemption);
      finalTaxableGain = taxableAfterExemption;
      finalTaxAmount = (taxableAfterExemption * baseRate) / 100;
    }

    // Health and Education Cess of 4%
    const cess = finalTaxAmount * 0.04;
    const totalTax = finalTaxAmount + cess;

    setResult({
      netConsideration,
      baseCost,
      absoluteGain,
      holdingPeriodYears,
      isLTCG,
      baseRate,
      equityExemption,
      allowsGrandfathering,
      allowsIndexation,
      ciiPurchase,
      ciiSale,
      indexedCost: Math.round(indexedCost),
      indexedGain: Math.round(indexedGain),
      totalReinvestmentExemption,
      finalTaxableGain: Math.round(finalTaxableGain),
      finalTaxAmount: Math.round(finalTaxAmount),
      cess: Math.round(cess),
      totalTax: Math.round(totalTax),
      selectedRegime,
      comparisonText,
      alternativeTax: Math.round(alternativeTax * 1.04) // Alternative tax with 4% cess
    });

  }, [
    assetType, purchasePrice, salePrice, transferExpenses, 
    purchaseYear, saleYear, sec54Reinvestment, sec54ECBonds, slabRate, fmv2001
  ]);

  // Handle year constraints: Purchase year cannot be after sale year
  const handlePurchaseYearChange = (year: number) => {
    setPurchaseYear(year);
    if (year > saleYear) {
      setSaleYear(year);
    }
  };

  const handleSaleYearChange = (year: number) => {
    setSaleYear(year);
    if (year < purchaseYear) {
      setPurchaseYear(year);
    }
  };

  return (
    <div className="space-y-6 animate-slide-up pb-10">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
         <div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">Capital Gains Optimizer</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              FY 2025-26 & 2026-27 (Finance Act 2025/2026 Grandfathering Comparison)
            </p>
         </div>
         <div className="flex items-center gap-3">
            <button 
              onClick={handleResetInputs}
              className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
            >
              Reset Inputs
            </button>
            <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center text-brand-600 dark:text-brand-400 shrink-0">
               <TrendingUp size={20} />
            </div>
         </div>
      </div>

      {/* Quick Scenario Preset Banner */}
      <div className="p-4 bg-indigo-500/5 dark:bg-indigo-500/5 border border-indigo-500/10 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div>
          <h4 className="text-xs font-bold text-indigo-700 dark:text-indigo-400 flex items-center gap-1">
            <Percent size={14} className="animate-pulse" /> Pre-2001 Property Query Solver
          </h4>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-normal">
            Instantly solve: Land & building purchased in 1989 for ₹10 Lakhs, sold in 2026 for ₹45 Lakhs.
          </p>
        </div>
        <button
          onClick={() => {
            setAssetType('Property');
            setPurchasePrice(1000000);
            setSalePrice(4500000);
            setPurchaseYear(2000); // Before 2001
            setFmv2001(1000000); // 10L FMV as default base cost
            setSaleYear(2026); // FY 2026-27
            setTransferExpenses(0);
          }}
          className="py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md shrink-0"
        >
          Load 1989 vs 2026 Case
        </button>
      </div>

      {/* Inputs block */}
      <div className="space-y-5">
        {/* Asset category tabs */}
        <div>
          <div className="flex items-center gap-1 mb-2 px-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Asset Class</span>
            <FinancialTooltip term="Asset Class" iconOnly={true} />
          </div>
          <div className="grid grid-cols-2 @sm:grid-cols-3 @md:grid-cols-5 md:grid-cols-5 gap-2">
            {[
              { id: 'Equity', label: 'Listed Equity', icon: Coins },
              { id: 'Property', label: 'Real Estate', icon: Building },
              { id: 'Gold', label: 'Gold & Jewelry', icon: Coins },
              { id: 'Debt', label: 'Debt Funds', icon: FileText },
              { id: 'Unlisted', label: 'Unlisted Share', icon: Scale }
            ].map(type => {
              const Icon = type.icon;
              return (
                <button
                  key={type.id}
                  onClick={() => setAssetType(type.id as AssetCategory)}
                  className={`min-h-[48px] py-2.5 px-2 flex flex-col items-center justify-center gap-1 text-[10px] font-bold rounded-xl border transition-all cursor-pointer ${
                    assetType === type.id 
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-black border-slate-900' 
                      : 'bg-slate-50 dark:bg-slate-900 border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  <Icon size={14} />
                  <span>{type.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Pricing Inputs */}
        <div className="grid grid-cols-1 @sm:grid-cols-3 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <div className="flex justify-between items-center px-1">
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Purchase Price (₹)</span>
                <FinancialTooltip term="Purchase Price" iconOnly={true} />
              </div>
              {purchasePrice > 0 && (
                <span className="text-[9.5px] font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                  {formatIndianUnits(purchasePrice)}
                </span>
              )}
            </div>
            <input 
              type="number" 
              max={LIMITS.INVESTMENT_MAX}
              maxLength={15}
              value={purchasePrice === 0 ? '' : purchasePrice} 
              placeholder="0"
              onChange={(e) => setPurchasePrice(e.target.value === '' ? 0 : clampSafe(Number(e.target.value) || 0, 0, LIMITS.INVESTMENT_MAX))} 
              className="w-full min-h-[44px] p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-mono tabular-nums font-bold text-sm outline-none dark:text-white" 
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between items-center px-1">
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sale Consideration (₹)</span>
                <FinancialTooltip term="Sale Consideration" iconOnly={true} />
              </div>
              {salePrice > 0 && (
                <span className="text-[9.5px] font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                  {formatIndianUnits(salePrice)}
                </span>
              )}
            </div>
            <input 
              type="number" 
              max={LIMITS.INVESTMENT_MAX}
              maxLength={15}
              value={salePrice === 0 ? '' : salePrice} 
              placeholder="0"
              onChange={(e) => setSalePrice(e.target.value === '' ? 0 : clampSafe(Number(e.target.value) || 0, 0, LIMITS.INVESTMENT_MAX))} 
              className="w-full min-h-[44px] p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-mono tabular-nums font-bold text-sm outline-none dark:text-white" 
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between items-center px-1">
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Transfer Exp. (₹)</span>
                <FinancialTooltip term="Transfer Expenses / Brokerage" iconOnly={true} />
              </div>
              {transferExpenses > 0 && (
                <span className="text-[9.5px] font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                  {formatIndianUnits(transferExpenses)}
                </span>
              )}
            </div>
            <input 
              type="number" 
              max={LIMITS.INVESTMENT_MAX}
              maxLength={15}
              value={transferExpenses === 0 ? '' : transferExpenses} 
              placeholder="0"
              onChange={(e) => setTransferExpenses(e.target.value === '' ? 0 : clampSafe(Number(e.target.value) || 0, 0, LIMITS.INVESTMENT_MAX))} 
              className="w-full min-h-[44px] p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-mono tabular-nums font-bold text-sm outline-none dark:text-white" 
            />
          </div>
        </div>

        {/* Financial Years Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1 flex items-center gap-1">
              <Calendar size={11} /> Purchase Financial Year
            </label>
            <select
              value={purchaseYear}
              onChange={(e) => handlePurchaseYearChange(Number(e.target.value))}
              className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-semibold text-sm outline-none dark:text-white"
            >
              {Object.keys(CII_DB).map((yr) => (
                <option key={yr} value={yr}>
                  {CII_DB[Number(yr)].label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1 flex items-center gap-1">
              <Calendar size={11} /> Sale Financial Year
            </label>
            <select
              value={saleYear}
              onChange={(e) => handleSaleYearChange(Number(e.target.value))}
              className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-semibold text-sm outline-none dark:text-white"
            >
              <option value={2024}>FY 2024-25 (CII: 363)</option>
              <option value={2025}>FY 2025-26 (CII: 375)</option>
              <option value={2026}>FY 2026-27 (CII: 388)</option>
            </select>
          </div>
        </div>

        {/* FMV 2001 Input rendered contextually */}
        {purchaseYear === 2000 && (
          <div className="p-4 bg-indigo-500/5 dark:bg-indigo-500/5 rounded-2xl border border-indigo-500/10 space-y-2 animate-fade-in">
            <div className="flex items-center gap-1 px-1">
              <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">Fair Market Value (FMV) as of April 1, 2001 (₹)</span>
              <FinancialTooltip term="Fair Market Value (FMV)" iconOnly={true} />
            </div>
            <input 
              type="number" 
              value={fmv2001 || ''} 
              onChange={(e) => setFmv2001(Math.max(0, Number(e.target.value)))} 
              placeholder="Leave 0 or set higher FMV to optimize tax"
              className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-sm outline-none dark:text-white" 
            />
            <p className="text-[9px] text-slate-400 leading-normal px-1">
              For assets bought before 2001, the Income Tax Act allows you to adopt the FMV as of 1st April 2001 as your base acquisition cost. Since real estate values grew substantially in the 1990s, specifying a higher FMV increases your base cost and legally minimizes your tax.
            </p>
          </div>
        )}

        {/* Additional configuration based on asset details */}
        {(assetType === 'Property' || assetType === 'Gold' || assetType === 'Debt' || assetType === 'Unlisted') && (
          <div className="p-4 bg-slate-100/50 dark:bg-slate-900/30 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 space-y-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
              <Percent size={11} /> Slab Rate Configuration for STCG
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Your Personal Income Tax Slab (%)</label>
                <select
                  value={slabRate}
                  onChange={(e) => setSlabRate(Number(e.target.value))}
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-xl font-semibold text-xs outline-none dark:text-white"
                >
                  <option value={5}>5% Slab</option>
                  <option value={10}>10% Slab</option>
                  <option value={15}>15% Slab</option>
                  <option value={20}>20% Slab</option>
                  <option value={30}>30% Slab</option>
                </select>
                <p className="text-[9px] text-slate-400 leading-normal px-1">STCG or Debt Funds returns are taxed as per your individual tax slab.</p>
              </div>
            </div>
          </div>
        )}

        {/* Statutory Tax Deductions & Exemptions (Sec 54 / 54EC) */}
        {(assetType === 'Property' || assetType === 'Gold') && (
          <div className="p-4 bg-brand-500/5 dark:bg-brand-500/5 rounded-2xl border border-brand-500/10 space-y-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-brand-600 dark:text-brand-400 flex items-center gap-1">
              <ShieldCheck size={12} /> Legal Deductions & Exemptions
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex justify-between items-center px-1">
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sec 54 / 54F House Reinvestment (₹)</span>
                    <FinancialTooltip term="Sec 54 / 54F House Reinvestment" iconOnly={true} />
                  </div>
                  {sec54Reinvestment > 0 && (
                    <span className="text-[9.5px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {formatIndianUnits(sec54Reinvestment)}
                    </span>
                  )}
                </div>
                <input 
                  type="number" 
                  max={LIMITS.INVESTMENT_MAX}
                  maxLength={15}
                  value={sec54Reinvestment === 0 ? '' : sec54Reinvestment} 
                  onChange={(e) => setSec54Reinvestment(e.target.value === '' ? 0 : clampSafe(Number(e.target.value) || 0, 0, LIMITS.INVESTMENT_MAX))} 
                  placeholder="e.g. Price of new property bought"
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-xl font-semibold text-xs outline-none dark:text-white" 
                />
                <p className="text-[9px] text-slate-400 px-1">Reinvestment of net proceeds to buy another house (Max ₹10 Cr).</p>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center px-1">
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sec 54EC Bonds (₹)</span>
                    <FinancialTooltip term="Sec 54EC Infrastructure Bonds" iconOnly={true} />
                  </div>
                  {sec54ECBonds > 0 && (
                    <span className="text-[9.5px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {formatIndianUnits(sec54ECBonds)} (Max 50L)
                    </span>
                  )}
                </div>
                <input 
                  type="number" 
                  max={5000000}
                  maxLength={8}
                  value={sec54ECBonds === 0 ? '' : sec54ECBonds} 
                  onChange={(e) => setSec54ECBonds(e.target.value === '' ? 0 : clampSafe(Number(e.target.value) || 0, 0, 5000000))} 
                  placeholder="Max ₹50 Lakhs (NHAI / REC)"
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-xl font-semibold text-xs outline-none dark:text-white" 
                />
                <p className="text-[9px] text-slate-400 px-1">Investment in REC, NHAI or PFC bonds within 6 months (Statutory Max ₹50 Lakhs).</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results panel */}
      {result && (
        <div className="space-y-5">
           {/* Primary Verdict Card */}
           <div className="p-5 bg-slate-900 dark:bg-slate-950 rounded-[2rem] text-white shadow-xl relative overflow-hidden group">
              <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:scale-110 transition-transform"><TrendingUp size={100} /></div>
              <div className="relative z-10">
                 
                 <div className="flex flex-wrap justify-between items-center gap-2 mb-4 border-b border-white/10 pb-3">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-brand-400">
                        {result.isLTCG ? 'Long-Term Capital Gain (LTCG)' : 'Short-Term Capital Gain (STCG)'}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-0.5 font-bold uppercase">
                        Holding Period: {result.holdingPeriodYears} Year{result.holdingPeriodYears !== 1 ? 's' : ''} ({purchaseYear}-{saleYear})
                      </p>
                    </div>
                    <div className="text-right">
                       <span className="text-[10px] bg-brand-500/20 text-brand-300 font-extrabold uppercase px-3 py-1 rounded-full border border-brand-500/30">
                         Rate: {result.baseRate}%
                       </span>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end mb-4">
                    <div>
                       <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Total Estimated Tax Liability</p>
                       <p className="text-3xl md:text-4xl font-display font-black text-white">
                         ₹{result.totalTax.toLocaleString()}
                       </p>
                       <p className="text-[10px] text-slate-400 mt-1">Includes 4% Health & Education Cess</p>
                    </div>
                    <div className="md:text-right">
                       <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Net Gain (after transaction costs)</p>
                       <p className="text-xl font-bold text-emerald-400">₹{result.absoluteGain.toLocaleString()}</p>
                    </div>
                 </div>

                 {/* Grandfathering scheme highlight if present */}
                 {result.allowsGrandfathering && result.comparisonText && (
                   <div className="p-3.5 bg-brand-500/10 border border-brand-500/30 rounded-xl mt-4 text-xs font-semibold text-brand-300 flex items-start gap-2.5">
                     <CheckCircle2 size={16} className="text-brand-400 shrink-0 mt-0.5 animate-bounce" />
                     <div>
                       <p className="font-extrabold text-[10px] uppercase tracking-wider text-brand-400">Lower Tax Regime Selected</p>
                       <p className="mt-1 font-medium text-[11px] leading-relaxed">{result.comparisonText}</p>
                     </div>
                   </div>
                 )}

                 {/* Detailed Computation Breakup */}
                 <div className="bg-white/5 rounded-2xl p-4 text-[11px] font-medium space-y-2 mt-4 border border-white/10">
                    <div className="flex justify-between text-slate-400">
                       <span>Gross Consideration Recieved:</span>
                       <span>₹{salePrice.toLocaleString()}</span>
                    </div>
                    {transferExpenses > 0 && (
                      <div className="flex justify-between text-slate-400">
                         <span>Less: Transfer Expenses / Commissions:</span>
                         <span className="text-red-400">-₹{transferExpenses.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-400 border-b border-white/5 pb-1 font-bold">
                       <span>Net Sale Consideration:</span>
                       <span className="text-white">₹{result.netConsideration.toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between text-slate-400">
                       <span>Original Cost of Acquisition:</span>
                     </div>

                     {purchaseYear === 2000 && fmv2001 > 0 && (
                       <div className="flex justify-between text-slate-400">
                          <span>Adopted Fair Market Value (as on 1st April 2001):</span>
                          <span className="text-amber-300 font-semibold">₹{fmv2001.toLocaleString()}</span>
                       </div>
                     )}

                     <div className="flex justify-between text-slate-400">
                        <span>Effective Base Acquisition Cost:</span>
                       <span>₹{result.baseCost.toLocaleString()}</span>
                    </div>

                    {result.allowsIndexation && (
                      <div className="flex justify-between text-slate-400">
                         <span>Indexed Cost of Acquisition ({result.ciiPurchase} → {result.ciiSale}):</span>
                         <span className="text-indigo-300 font-semibold">₹{result.indexedCost.toLocaleString()}</span>
                      </div>
                    )}

                    {result.totalReinvestmentExemption > 0 && (
                      <div className="flex justify-between text-slate-400">
                         <span>Less: Sec 54 & 54EC Reinvestment Deductions:</span>
                         <span className="text-emerald-400 font-semibold">-₹{result.totalReinvestmentExemption.toLocaleString()}</span>
                      </div>
                    )}

                    {result.equityExemption > 0 && (
                      <div className="flex justify-between text-slate-400">
                         <span>Less: Sec 112A LTCG Exemption Threshold:</span>
                         <span className="text-emerald-400 font-semibold">-₹{result.equityExemption.toLocaleString()}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-white border-t border-white/10 pt-2 mt-2 font-bold text-xs">
                       <span>Taxable Capital Gain:</span>
                       <span className="text-brand-400">₹{result.finalTaxableGain.toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between text-slate-400 pt-1 border-t border-white/5">
                       <span>Base Capital Gain Tax:</span>
                       <span>₹{result.finalTaxAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                       <span>Health & Education Cess (4%):</span>
                       <span>₹{result.cess.toLocaleString()}</span>
                    </div>
                 </div>
              </div>
           </div>

           {/* Grandfathering Comparison Details */}
           {result.allowsGrandfathering && (
             <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 rounded-2xl overflow-hidden shadow-sm">
                <div className="p-4 border-b border-slate-200 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/50">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
                     <Scale size={11} /> Grandfathering Schemes Comparison
                  </p>
                </div>
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className={`p-3.5 rounded-xl border ${result.selectedRegime === 'unindexed' ? 'bg-brand-500/5 border-brand-500/20' : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-850'}`}>
                    <div className="flex justify-between items-center">
                       <span className="text-xs font-bold text-slate-800 dark:text-slate-200">12.5% Non-Indexed Scheme</span>
                       {result.selectedRegime === 'unindexed' && (
                         <span className="text-[8px] bg-brand-500 text-white font-extrabold uppercase px-2 py-0.5 rounded-full">Recommended</span>
                       )}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">Tax rate of 12.5% computed on absolute gains (no Cost Inflation indexing).</p>
                    <p className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-2">
                      ₹{Math.round(Math.max(0, result.absoluteGain - result.totalReinvestmentExemption) * 0.125 * 1.04).toLocaleString()}
                    </p>
                  </div>

                  <div className={`p-3.5 rounded-xl border ${result.selectedRegime === 'indexed' ? 'bg-brand-500/5 border-brand-500/20' : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-850'}`}>
                    <div className="flex justify-between items-center">
                       <span className="text-xs font-bold text-slate-800 dark:text-slate-200">20% Indexed Scheme</span>
                       {result.selectedRegime === 'indexed' && (
                         <span className="text-[8px] bg-brand-500 text-white font-extrabold uppercase px-2 py-0.5 rounded-full">Recommended</span>
                       )}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">Tax rate of 20% computed on indexed gains (Cost adjusted via CII).</p>
                    <p className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-2">
                      ₹{Math.round(Math.max(0, result.indexedGain - result.totalReinvestmentExemption) * 0.20 * 1.04).toLocaleString()}
                    </p>
                  </div>
                </div>
             </div>
           )}

           {/* Professional compliance / advisory note */}
           <div className="p-4 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 rounded-2xl flex items-start gap-3">
              <Info size={16} className="text-indigo-500 shrink-0 mt-0.5" />
              <div className="text-[11px] text-indigo-700 dark:text-indigo-400 leading-relaxed">
                 <span className="font-bold">CA Statutory Note:</span> For property purchased before 2001, you can replace the actual cost of acquisition with the Fair Market Value (FMV) as of <span className="font-bold">1st April 2001</span>. Under the Finance Act grandfathering scheme for assets acquired before <span className="font-bold">July 23, 2024</span>, resident individuals can pay the lower of 12.5% (without indexation) or 20% (with indexation).
              </div>
           </div>

           <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-2xl flex items-start gap-3">
              <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
              <div className="text-[11px] text-emerald-700 dark:text-emerald-400 leading-relaxed">
                 <span className="font-bold">Tax Saving Strategy:</span> Under Section 54/54F, you can claim 100% exemption on LTCG from property/other assets by investing the capital gains or net consideration in purchasing another residential house in India within 2 years, or constructing one within 3 years. Alternatively, Section 54EC allows investing up to ₹50 Lakhs in specified bond instruments.
              </div>
           </div>

           {/* Live Capital Gains & Market Policy Pulse via treg */}
           <LiveMarketPulse
             defaultCategory="TaxPolicy"
             compact={true}
             contextLabel="Live Capital Gains & Market Policy Pulse"
             onConsultCA={onConsultPathway}
           />
        </div>
      )}
    </div>
  );
};

export default CapitalGainsCalculator;
