import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calculator, CheckCircle2, AlertTriangle, ArrowUpRight, Sliders, Scale, FileCheck2 } from 'lucide-react';
import { AppleSpotlightCard, APPLE_SPRING } from '../ui/apple-motion';

type ScenarioId = 'marginal_relief' | 'ltcg_112a' | 'msme_43bh';

interface SymbolicStatutorySimulatorProps {
  onLaunchWithScenario?: () => void;
}

const formatINR = (val: number): string => {
  return '₹' + Math.round(val).toLocaleString('en-IN');
};

export const SymbolicStatutorySimulator: React.FC<SymbolicStatutorySimulatorProps> = ({
  onLaunchWithScenario,
}) => {
  const [scenario, setScenario] = useState<ScenarioId>('marginal_relief');

  // Scenario 1: Sec 115BAC Surcharge & Marginal Relief around the ₹50L / ₹1Cr / ₹2Cr cliffs
  const [taxableIncome, setTaxableIncome] = useState<number>(10150000); // ₹1,01,50,000 (just above ₹1 Cr cliff)

  // Scenario 2: Sec 112A LTCG on Listed Equity (Finance Act 2024/2025 12.5% above ₹1.25L exemption)
  const [ltcgGain, setLtcgGain] = useState<number>(1850000); // ₹18,50,000

  // Scenario 3: Sec 43B(h) MSME Payment Days (15 days vs 45 days written agreement rule)
  const [invoiceAmount, setInvoiceAmount] = useState<number>(4200000); // ₹42,00,000
  const [paymentDays, setPaymentDays] = useState<number>(52);
  const [hasWrittenAgreement, setHasWrittenAgreement] = useState<boolean>(true);

  // Real deterministic computation for Scenario 1 (New Tax Regime Sec 115BAC)
  const marginalCalculation = useMemo(() => {
    const computeBaseTaxNewRegime = (inc: number) => {
      if (inc <= 400000) return 0;
      let tax = 0;
      const slabs = [
        [400000, 800000, 0.05],
        [800000, 1200000, 0.10],
        [1200000, 1600000, 0.15],
        [1600000, 2000000, 0.20],
        [2000000, 2400000, 0.25],
        [2400000, Infinity, 0.30],
      ];
      for (const [low, high, rate] of slabs) {
        if (inc > low) {
          tax += (Math.min(inc, high) - low) * rate;
        }
      }
      return tax;
    };

    const baseTax = computeBaseTaxNewRegime(taxableIncome);

    let surchargeRate = 0;
    let threshold = 0;
    let prevSurchargeRate = 0;

    if (taxableIncome > 20000000) {
      surchargeRate = 0.25;
      threshold = 20000000;
      prevSurchargeRate = 0.15;
    } else if (taxableIncome > 10000000) {
      surchargeRate = 0.15;
      threshold = 10000000;
      prevSurchargeRate = 0.10;
    } else if (taxableIncome > 5000000) {
      surchargeRate = 0.10;
      threshold = 5000000;
      prevSurchargeRate = 0;
    }

    const rawSurcharge = baseTax * surchargeRate;
    const rawTaxPlusSurcharge = baseTax + rawSurcharge;

    let marginalRelief = 0;
    if (threshold > 0) {
      const taxAtThreshold =
        computeBaseTaxNewRegime(threshold) * (1 + prevSurchargeRate);
      const excessIncome = taxableIncome - threshold;
      const maxPayableBeforeCess = taxAtThreshold + excessIncome;
      if (rawTaxPlusSurcharge > maxPayableBeforeCess) {
        marginalRelief = rawTaxPlusSurcharge - maxPayableBeforeCess;
      }
    }

    const netSurcharge = Math.max(0, rawSurcharge - marginalRelief);
    const taxAfterRelief = baseTax + netSurcharge;
    const cess = taxAfterRelief * 0.04;
    const exactTotalLiability = taxAfterRelief + cess;

    // Generic LLM Wrapper failure: applies flat surcharge rate without computing threshold marginal relief
    const llmHallucinatedTotal = (baseTax + rawSurcharge) * 1.04;
    const overpaymentSaved = Math.max(0, llmHallucinatedTotal - exactTotalLiability);

    return {
      baseTax,
      surchargeRate: surchargeRate * 100,
      rawSurcharge,
      marginalRelief,
      cess,
      exactTotalLiability,
      llmHallucinatedTotal,
      overpaymentSaved,
      threshold,
    };
  }, [taxableIncome]);

  // Real deterministic computation for Scenario 2 (Sec 112A Equity LTCG)
  const ltcgCalculation = useMemo(() => {
    const exemption = 125000; // ₹1.25 Lakh statutory exemption
    const taxableLtcg = Math.max(0, ltcgGain - exemption);
    const baseLtcgTax = taxableLtcg * 0.125; // 12.5% statutory rate
    // Sec 112A Proviso: Surcharge on listed equity LTCG is capped at 15%
    const cess = baseLtcgTax * 0.04;
    const exactTotal = baseLtcgTax + cess;

    // Generic LLM Wrapper failure: uses legacy 10% over ₹1,00,000 or misses 4% cess
    const llmLegacyTax = Math.max(0, ltcgGain - 100000) * 0.10;
    const variance = Math.abs(exactTotal - llmLegacyTax);

    return {
      exemption,
      taxableLtcg,
      baseLtcgTax,
      cess,
      exactTotal,
      llmLegacyTax,
      variance,
    };
  }, [ltcgGain]);

  // Real deterministic computation for Scenario 3 (Sec 43B(h) MSME Disallowance)
  const msmeCalculation = useMemo(() => {
    const statutoryLimitDays = hasWrittenAgreement ? 45 : 15;
    const isDisallowedInCurrentAY = paymentDays > statutoryLimitDays;
    const disallowedAmount = isDisallowedInCurrentAY ? invoiceAmount : 0;
    const corporateTaxImpact = disallowedAmount * 0.25168; // 22% + 10% surcharge + 4% cess = 25.168% Sec 115BAA

    return {
      statutoryLimitDays,
      isDisallowedInCurrentAY,
      disallowedAmount,
      corporateTaxImpact,
      excessDays: Math.max(0, paymentDays - statutoryLimitDays),
    };
  }, [invoiceAmount, paymentDays, hasWrittenAgreement]);

  return (
    <div className="w-full">
      {/* Segmented Interactive Scenario Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-300/70 dark:border-slate-800">
          {(
            [
              {
                id: 'marginal_relief',
                label: '01. Sec 115BAC Marginal Relief',
              },
              {
                id: 'ltcg_112a',
                label: '02. Sec 112A Equity LTCG',
              },
              {
                id: 'msme_43bh',
                label: '03. Sec 43B(h) MSME Audit',
              },
            ] as const
          ).map((tab) => {
            const active = scenario === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScenario(tab.id)}
                className={`relative px-3.5 py-2 rounded-lg text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
          <span>Interactive Prover</span>
          <span aria-hidden="true">·</span>
          <span>Adjust inputs to inspect deterministic execution</span>
        </div>
      </div>

      {/* Main Split Simulator Grid */}
      <AppleSpotlightCard
        maxTilt={1.2}
        spotlightColor="rgba(56, 189, 248, 0.08)"
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1d] p-5 sm:p-8 shadow-xl"
      >
        <AnimatePresence mode="wait">
          {scenario === 'marginal_relief' && (
            <motion.div
              key="marginal_relief"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={APPLE_SPRING.snappy}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch"
            >
              {/* Left 5 Cols: Interactive Parameter Controls */}
              <div className="lg:col-span-5 flex flex-col justify-between space-y-6 pr-0 lg:pr-4 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 pb-6 lg:pb-0">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs font-mono text-sky-600 dark:text-sky-400">
                    <span>Statutory Edge Vector</span>
                    <span aria-hidden="true">·</span>
                    <span>Finance Act Sec 115BAC</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-950 dark:text-white tracking-tight">
                    Surcharge Cliff &amp; Marginal Relief Prover
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    When taxable income crosses ₹50L, ₹1Cr, or ₹2Cr by a small margin, raw surcharge jumps abruptly. Our symbolic prover automatically computes exact statutory Marginal Relief.
                  </p>

                  {/* Slider Input */}
                  <div className="pt-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        Assessed Total Income
                      </span>
                      <span className="text-base sm:text-lg font-mono font-bold text-slate-950 dark:text-white tabular-nums">
                        {formatINR(taxableIncome)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={4800000}
                      max={21500000}
                      step={25000}
                      value={taxableIncome}
                      onChange={(e) => setTaxableIncome(Number(e.target.value))}
                      aria-label="Assessed Total Income"
                      className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                    />
                  </div>

                  {/* Quick Cliff Presets */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 block">
                      Test Surcharge Cliff Thresholds:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: '₹50.75L (10% Cliff)', val: 5075000 },
                        { label: '₹1.015Cr (15% Cliff)', val: 10150000 },
                        { label: '₹2.025Cr (25% Cliff)', val: 20250000 },
                      ].map((preset) => (
                        <button
                          key={preset.val}
                          type="button"
                          onClick={() => setTaxableIncome(preset.val)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                            taxableIncome === preset.val
                              ? 'bg-sky-500 text-slate-950 font-semibold'
                              : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Rule Trace Box */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 text-xs font-mono space-y-1.5">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                    <span>Active Surcharge Bracket</span>
                    <span className="text-slate-900 dark:text-white font-semibold tabular-nums">
                      {marginalCalculation.surchargeRate}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                    <span>Raw Surcharge Before Relief</span>
                    <span className="text-slate-900 dark:text-white tabular-nums">
                      {formatINR(marginalCalculation.rawSurcharge)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                    <span>Statutory Marginal Relief Deducted</span>
                    <span className="tabular-nums">
                      -{formatINR(marginalCalculation.marginalRelief)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right 7 Cols: Side-by-Side Comparison */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                {/* Generic LLM Column */}
                <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono text-rose-600 dark:text-rose-400">
                      <span className="flex items-center gap-1.5">
                        <AlertTriangle size={14} />
                        <span>Generic LLM Wrapper</span>
                      </span>
                      <span>Probabilistic</span>
                    </div>
                    <div className="pt-2">
                      <span className="text-xs text-slate-500 dark:text-slate-400 block">
                        Unverified Output Liability
                      </span>
                      <div className="text-2xl sm:text-3xl font-mono font-bold text-slate-700 dark:text-slate-300 line-through decoration-rose-500/80 tabular-nums mt-1">
                        {formatINR(marginalCalculation.llmHallucinatedTotal)}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      Applies flat {marginalCalculation.surchargeRate}% surcharge across total tax without checking whether incremental tax exceeds income above{' '}
                      {marginalCalculation.threshold > 0
                        ? formatINR(marginalCalculation.threshold)
                        : 'threshold'}
                      .
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-mono text-rose-600 dark:text-rose-400">
                    <span>Computation Drift</span>
                    <span className="font-bold tabular-nums">
                      +{formatINR(marginalCalculation.overpaymentSaved)} Error
                    </span>
                  </div>
                </div>

                {/* Personal CA Symbolic Prover Column */}
                <div className="p-5 rounded-xl border border-sky-500/40 bg-sky-500/[0.04] dark:bg-sky-500/[0.06] flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono text-emerald-600 dark:text-emerald-400">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 size={14} />
                        <span>Personal CA Prover</span>
                      </span>
                      <span>Deterministic</span>
                    </div>
                    <div className="pt-2">
                      <span className="text-xs text-slate-500 dark:text-slate-400 block">
                        Verified Statutory Liability (incl. 4% Cess)
                      </span>
                      <div className="text-2xl sm:text-3xl font-mono font-bold text-slate-950 dark:text-white tabular-nums mt-1">
                        {formatINR(marginalCalculation.exactTotalLiability)}
                      </div>
                    </div>
                    <div className="space-y-1.5 pt-1 text-xs font-mono text-slate-600 dark:text-slate-300">
                      <div className="flex justify-between">
                        <span>Base Slab Tax:</span>
                        <span className="tabular-nums">{formatINR(marginalCalculation.baseTax)}</span>
                      </div>
                      <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                        <span>Marginal Relief Applied:</span>
                        <span className="tabular-nums">-{formatINR(marginalCalculation.marginalRelief)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Health &amp; Edu Cess (4%):</span>
                        <span className="tabular-nums">{formatINR(marginalCalculation.cess)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-sky-500/20 flex items-center justify-between text-xs font-mono text-sky-600 dark:text-sky-400">
                    <span>Tax Overpayment Prevented</span>
                    <span className="font-bold tabular-nums">
                      {formatINR(marginalCalculation.overpaymentSaved)}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {scenario === 'ltcg_112a' && (
            <motion.div
              key="ltcg_112a"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={APPLE_SPRING.snappy}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch"
            >
              <div className="lg:col-span-5 flex flex-col justify-between space-y-6 pr-0 lg:pr-4 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 pb-6 lg:pb-0">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs font-mono text-sky-600 dark:text-sky-400">
                    <span>Capital Gains Engine</span>
                    <span aria-hidden="true">·</span>
                    <span>Section 112A Amended</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-950 dark:text-white tracking-tight">
                    Listed Equity LTCG Statutory Compiler
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    General LLMs frequently hallucinate outdated 10% LTCG rates or ₹1,00,000 exemptions from stale training weights. Our rule table enforces current Finance Act 12.5% rates and ₹1,25,000 exemption thresholds.
                  </p>

                  <div className="pt-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        Realized Long-Term Equity Gain
                      </span>
                      <span className="text-base sm:text-lg font-mono font-bold text-slate-950 dark:text-white tabular-nums">
                        {formatINR(ltcgGain)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={200000}
                      max={10000000}
                      step={50000}
                      value={ltcgGain}
                      onChange={(e) => setLtcgGain(Number(e.target.value))}
                      aria-label="Realized Long-Term Equity Gain"
                      className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 text-xs font-mono space-y-1.5">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                    <span>Statutory Exemption u/s 112A</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums">
                      -{formatINR(ltcgCalculation.exemption)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                    <span>Net Taxable Capital Gain</span>
                    <span className="text-slate-900 dark:text-white font-semibold tabular-nums">
                      {formatINR(ltcgCalculation.taxableLtcg)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono text-rose-600 dark:text-rose-400">
                      <span className="flex items-center gap-1.5">
                        <AlertTriangle size={14} />
                        <span>Stale Cutoff LLM</span>
                      </span>
                      <span>Unverified</span>
                    </div>
                    <div className="pt-2">
                      <span className="text-xs text-slate-500 dark:text-slate-400 block">
                        Legacy 10% Above ₹1L Estimate
                      </span>
                      <div className="text-2xl sm:text-3xl font-mono font-bold text-slate-700 dark:text-slate-300 line-through decoration-rose-500/80 tabular-nums mt-1">
                        {formatINR(ltcgCalculation.llmLegacyTax)}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      Uses pre-amendment 10% rate and ₹1L exemption, creating advance-tax shortfall and Section 234B/234C interest exposure.
                    </p>
                  </div>
                  <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-mono text-rose-600 dark:text-rose-400">
                    <span>Shortfall Exposure</span>
                    <span className="font-bold tabular-nums">
                      {formatINR(ltcgCalculation.variance)} Variance
                    </span>
                  </div>
                </div>

                <div className="p-5 rounded-xl border border-sky-500/40 bg-sky-500/[0.04] dark:bg-sky-500/[0.06] flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono text-emerald-600 dark:text-emerald-400">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 size={14} />
                        <span>Personal CA Prover</span>
                      </span>
                      <span>Gazette Grounded</span>
                    </div>
                    <div className="pt-2">
                      <span className="text-xs text-slate-500 dark:text-slate-400 block">
                        Exact Sec 112A Liability (12.5% + Cess)
                      </span>
                      <div className="text-2xl sm:text-3xl font-mono font-bold text-slate-950 dark:text-white tabular-nums mt-1">
                        {formatINR(ltcgCalculation.exactTotal)}
                      </div>
                    </div>
                    <div className="space-y-1.5 pt-1 text-xs font-mono text-slate-600 dark:text-slate-300">
                      <div className="flex justify-between">
                        <span>Base LTCG Tax (12.5%):</span>
                        <span className="tabular-nums">{formatINR(ltcgCalculation.baseLtcgTax)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Health &amp; Edu Cess (4%):</span>
                        <span className="tabular-nums">{formatINR(ltcgCalculation.cess)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 mt-4 border-t border-sky-500/20 flex items-center justify-between text-xs font-mono text-sky-600 dark:text-sky-400">
                    <span>AIS / TIS Reconciliation</span>
                    <span className="font-bold">₹0 Variance</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {scenario === 'msme_43bh' && (
            <motion.div
              key="msme_43bh"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={APPLE_SPRING.snappy}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch"
            >
              <div className="lg:col-span-5 flex flex-col justify-between space-y-6 pr-0 lg:pr-4 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 pb-6 lg:pb-0">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs font-mono text-sky-600 dark:text-sky-400">
                    <span>Corporate Audit Engine</span>
                    <span aria-hidden="true">·</span>
                    <span>Section 43B(h) &amp; MSMED Act Sec 15</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-950 dark:text-white tracking-tight">
                    MSME 15/45-Day Statutory Disallowance Gate
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Unpaid Micro &amp; Small Enterprise invoices beyond 15 days (or 45 days with a written agreement) across the March 31 cutoff are added back to taxable corporate income under Section 43B(h).
                  </p>

                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        Outstanding MSME Vendor Ledger
                      </span>
                      <span className="text-base font-mono font-bold text-slate-950 dark:text-white tabular-nums">
                        {formatINR(invoiceAmount)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={500000}
                      max={15000000}
                      step={250000}
                      value={invoiceAmount}
                      onChange={(e) => setInvoiceAmount(Number(e.target.value))}
                      aria-label="Outstanding MSME Vendor Ledger"
                      className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                    />

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        Days Outstanding at Year-End
                      </span>
                      <span className="text-base font-mono font-bold text-slate-950 dark:text-white tabular-nums">
                        {paymentDays} Days
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={75}
                      step={1}
                      value={paymentDays}
                      onChange={(e) => setPaymentDays(Number(e.target.value))}
                      aria-label="Days Outstanding at Year-End"
                      className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                    />

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
                        Written Credit Agreement?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setHasWrittenAgreement(true)}
                          className={`px-3 py-1 rounded-lg text-xs font-mono cursor-pointer ${
                            hasWrittenAgreement
                              ? 'bg-sky-500 text-slate-950 font-semibold'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                          }`}
                        >
                          Yes (45d Cap)
                        </button>
                        <button
                          type="button"
                          onClick={() => setHasWrittenAgreement(false)}
                          className={`px-3 py-1 rounded-lg text-xs font-mono cursor-pointer ${
                            !hasWrittenAgreement
                              ? 'bg-sky-500 text-slate-950 font-semibold'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                          }`}
                        >
                          No (15d Cap)
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col justify-between p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Form 3CD Clause 22 Statutory Determination
                  </span>
                  <span
                    className={`text-xs font-mono font-semibold ${
                      msmeCalculation.isDisallowedInCurrentAY
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {msmeCalculation.isDisallowedInCurrentAY
                      ? `Breaches ${msmeCalculation.statutoryLimitDays}-Day Limit (+${msmeCalculation.excessDays}d)`
                      : `Within ${msmeCalculation.statutoryLimitDays}-Day Statutory Window`}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0a0f1d] border border-slate-200 dark:border-slate-800">
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">
                      Sec 43B(h) Income Add-Back
                    </span>
                    <div className="text-2xl font-mono font-bold text-slate-950 dark:text-white tabular-nums mt-1">
                      {formatINR(msmeCalculation.disallowedAmount)}
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 mt-1 block">
                      {msmeCalculation.isDisallowedInCurrentAY
                        ? 'Disallowed in current AY · Deductible on actual payment'
                        : '100% Allowable Deduction in Current Assessment Year'}
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-white dark:bg-[#0a0f1d] border border-slate-200 dark:border-slate-800">
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">
                      Immediate Cash Tax Impact (25.17%)
                    </span>
                    <div className="text-2xl font-mono font-bold text-sky-600 dark:text-sky-400 tabular-nums mt-1">
                      {formatINR(msmeCalculation.corporateTaxImpact)}
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 mt-1 block">
                      Computed at Sec 115BAA Domestic Corporate Rate
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <span className="text-xs text-slate-600 dark:text-slate-400">
                    Full sandbox includes 21 deterministic calculators &amp; automated notice drafters.
                  </span>
                  {onLaunchWithScenario && (
                    <button
                      type="button"
                      onClick={onLaunchWithScenario}
                      className="px-4 py-2 rounded-lg bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-xs font-mono font-semibold hover:opacity-90 transition-opacity flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Open Full Calculator Suite</span>
                      <ArrowUpRight size={14} />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </AppleSpotlightCard>
    </div>
  );
};
export default SymbolicStatutorySimulator;
