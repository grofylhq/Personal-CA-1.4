import React, { useState, useEffect } from 'react';
import { Percent, TrendingDown, Info, ShieldCheck, Scale, FileText } from 'lucide-react';
import { SafeNumberInput } from '../common/SafeNumberInput';
import { LIMITS } from '../../utils/numberLimits';

interface Props { initialData?: any; }

interface DepYearRow {
  year: number;
  slmDep: number;
  slmBookValue: number;
  wdvDep: number;
  wdvBookValue: number;
}

const DepreciationCalculator: React.FC<Props> = ({ initialData }) => {
  const [cost, setCost] = useState<number>(initialData?.cost || 500000);
  const [scrapValue, setScrapValue] = useState<number>(initialData?.scrap || 25000); // 5% default
  const [usefulLife, setUsefulLife] = useState<number>(initialData?.usefulLife || 5);
  const [slmRate, setSlmRate] = useState<number>(19); // computed usually but overrideable
  const [wdvRate, setWdvRate] = useState<number>(40); // 40% (e.g. IT Act Computer block)
  const [assetType, setAssetType] = useState<string>('machinery');

  const [schedule, setSchedule] = useState<DepYearRow[]>([]);
  const [summary, setSummary] = useState<any>(null);

  // Auto set rates based on typical Indian statutory guidelines
  useEffect(() => {
    // Standard rates according to Income Tax Act block of assets
    if (assetType === 'computers') {
      setWdvRate(40);
      setUsefulLife(3);
    } else if (assetType === 'machinery') {
      setWdvRate(15);
      setUsefulLife(15);
    } else if (assetType === 'furniture') {
      setWdvRate(10);
      setUsefulLife(10);
    } else if (assetType === 'buildings') {
      setWdvRate(10);
      setUsefulLife(30);
    } else if (assetType === 'vehicles') {
      setWdvRate(30); // 30% for commercial, 15% standard
      setUsefulLife(8);
    }
  }, [assetType]);

  useEffect(() => {
    // Scrap value is capped at asset cost
    const validScrap = Math.min(scrapValue, cost - 1000);
    
    // SLM rate: (Cost - Scrap) / Useful Life
    const calculatedSlmRate = ((cost - validScrap) / cost / usefulLife) * 100;
    setSlmRate(Number(calculatedSlmRate.toFixed(2)));

    let currentSlmValue = cost;
    let currentWdvValue = cost;
    const tempSchedule: DepYearRow[] = [];

    const yearsToRun = Math.min(usefulLife, 15); // limit schedule table length

    for (let y = 1; y <= yearsToRun; y++) {
      // SLM calculation
      const slmDep = Math.min((cost - validScrap) / usefulLife, currentSlmValue - validScrap);
      const nextSlmValue = Math.max(validScrap, currentSlmValue - slmDep);

      // WDV calculation
      const wdvDep = currentWdvValue * (wdvRate / 100);
      const nextWdvValue = Math.max(validScrap, currentWdvValue - wdvDep);

      tempSchedule.push({
        year: y,
        slmDep: Math.round(slmDep),
        slmBookValue: Math.round(nextSlmValue),
        wdvDep: Math.round(wdvDep),
        wdvBookValue: Math.round(nextWdvValue),
      });

      currentSlmValue = nextSlmValue;
      currentWdvValue = nextWdvValue;
    }

    // Totals after useful life
    const totalSlmDep = cost - currentSlmValue;
    const totalWdvDep = cost - currentWdvValue;

    setSchedule(tempSchedule);
    setSummary({
      totalSlmDep: Math.round(totalSlmDep),
      totalWdvDep: Math.round(totalWdvDep),
      finalSlmValue: Math.round(currentSlmValue),
      finalWdvValue: Math.round(currentWdvValue),
      calculatedSlmRate: calculatedSlmRate.toFixed(2)
    });

  }, [cost, scrapValue, usefulLife, wdvRate]);


  const handleResetInputs = () => {
    setCost(initialData?.cost || 500000);
    setScrapValue(initialData?.scrap || 25000);
    setUsefulLife(initialData?.usefulLife || 5);
    setSlmRate(19);
    setWdvRate(40);
    setAssetType('machinery');
    setSchedule([]);
    setSummary(null);
  };
  return (
    <div className="space-y-6 animate-slide-up pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
         <div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">Depreciation & Asset Modeler</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Companies Act vs Income Tax Act comparisons (SLM vs WDV)</p>
         </div>
         <div className="flex items-center gap-3">
           <button 
             onClick={handleResetInputs}
             className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
           >
             Reset Inputs
           </button>
           <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
            <TrendingDown size={20} />
         </div>
         </div>
      </div>

      <div className="space-y-4">
        {/* Quick select templates */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 px-1">Select Statutory Asset Block</label>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200/40 dark:border-slate-800">
            {[
              { id: 'machinery', label: 'Plant & Mach.' },
              { id: 'computers', label: 'Computers' },
              { id: 'furniture', label: 'Furniture' },
              { id: 'vehicles', label: 'Vehicles' },
              { id: 'buildings', label: 'Buildings' }
            ].map(type => (
              <button
                key={type.id}
                onClick={() => setAssetType(type.id)}
                className={`py-2 px-1 text-[9px] font-bold rounded-lg transition-all ${assetType === type.id ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SafeNumberInput
            label="Original Asset Cost"
            value={cost}
            onChange={(v) => {
              setCost(v);
              setScrapValue(Math.round(v * 0.05));
            }}
            max={LIMITS.CURRENCY_MAX}
            placeholder="500000"
            unitType="currency"
          />
          <SafeNumberInput
            label="Residual / Scrap Value"
            value={scrapValue}
            onChange={setScrapValue}
            max={LIMITS.CURRENCY_MAX}
            placeholder="25000"
            unitType="currency"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SafeNumberInput
            label="Useful Life"
            value={usefulLife}
            onChange={setUsefulLife}
            min={1}
            max={LIMITS.TENURE_YEARS_MAX}
            placeholder="10"
            unitType="years"
          />
          <SafeNumberInput
            label="WDV Tax Depreciation Rate"
            value={wdvRate}
            onChange={setWdvRate}
            min={1}
            max={LIMITS.PERCENTAGE_MAX}
            step="0.5"
            placeholder="15"
            unitType="percentage"
          />
        </div>
      </div>

      {summary && (
        <div className="space-y-4">
          {/* Side by side overview card */}
          <div className="p-4 sm:p-5 bg-slate-900 dark:bg-slate-950 rounded-[2rem] text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5"><Percent size={80} className="text-brand-400" /></div>
            
            <h4 className="text-xs uppercase font-bold tracking-widest text-slate-400 mb-4 flex items-center gap-1.5">
              <Scale size={13} className="text-brand-400" /> Method Comparison Summary
            </h4>

            <div className="grid grid-cols-1 @sm:grid-cols-2 sm:grid-cols-2 gap-4 sm:gap-6 font-mono tabular-nums">
              <div className="border-b @sm:border-b-0 sm:border-b-0 @sm:border-r sm:border-r border-white/10 pb-4 @sm:pb-0 sm:pb-0 @sm:pr-4 sm:pr-4 min-w-0">
                <p className="text-[10px] font-sans uppercase font-bold text-slate-400">SLM (Book - Companies Act)</p>
                <p className="text-xl sm:text-2xl font-bold text-brand-400 mt-1 break-words">₹{summary.totalSlmDep.toLocaleString('en-IN')}</p>
                <p className="text-[10px] font-sans text-slate-400 mt-1">Total depreciation. Rate: {summary.calculatedSlmRate}%</p>
                <p className="text-[11px] font-semibold text-slate-200 mt-2">End Book Value: ₹{summary.finalSlmValue.toLocaleString('en-IN')}</p>
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-sans uppercase font-bold text-slate-400">WDV (Tax - Income Tax Act)</p>
                <p className="text-xl sm:text-2xl font-bold text-indigo-400 mt-1 break-words">₹{summary.totalWdvDep.toLocaleString('en-IN')}</p>
                <p className="text-[10px] font-sans text-slate-400 mt-1">Total depreciation. Rate: {wdvRate}%</p>
                <p className="text-[11px] font-semibold text-slate-200 mt-2">End Book Value: ₹{summary.finalWdvValue.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </div>

          {/* Schedule (Dual-View: Mobile Card Stack <640px & Full Table >=640px) */}
          <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-200 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Year-by-Year Depreciation Schedule</p>
              <span className="text-[9px] bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 px-2 py-0.5 rounded font-mono tabular-nums font-bold uppercase">Up to {usefulLife} Years</span>
            </div>
            
            {/* Mobile Card Stack (< 640px) */}
            <div className="@sm:hidden sm:hidden p-3 space-y-2.5 max-h-80 overflow-y-auto custom-scrollbar">
              {schedule.map((row) => (
                <div key={row.year} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-white/[0.08] space-y-2 font-mono tabular-nums">
                  <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-white/[0.06] pb-1.5">
                    <span className="text-xs font-black text-slate-900 dark:text-white">Year {row.year}</span>
                    <span className="text-[10px] font-sans font-bold text-slate-400">SLM vs WDV</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-[11px]">
                    <div className="p-2 rounded-lg bg-white dark:bg-black/40 border border-slate-200/60 dark:border-white/5">
                      <span className="text-[9px] font-sans uppercase text-brand-600 dark:text-brand-400 font-bold block">SLM Dep</span>
                      <span className="font-bold text-slate-900 dark:text-white block">₹{row.slmDep.toLocaleString('en-IN')}</span>
                      <span className="text-[9px] text-slate-400 block mt-0.5">Book: ₹{row.slmBookValue.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="p-2 rounded-lg bg-white dark:bg-black/40 border border-slate-200/60 dark:border-white/5">
                      <span className="text-[9px] font-sans uppercase text-indigo-600 dark:text-indigo-400 font-bold block">WDV Dep</span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 block">₹{row.wdvDep.toLocaleString('en-IN')}</span>
                      <span className="text-[9px] text-slate-400 block mt-0.5">Book: ₹{row.wdvBookValue.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Tablet & Desktop Full Table (>= 640px) */}
            <div className="hidden @sm:block sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                <thead>
                  <tr className="bg-slate-100/50 dark:bg-slate-900/20 text-slate-400 font-sans font-bold border-b border-slate-200 dark:border-slate-850">
                    <th className="p-3 text-center">Yr</th>
                    <th className="p-3 text-right">SLM Dep</th>
                    <th className="p-3 text-right">SLM Book Val</th>
                    <th className="p-3 text-right">WDV Dep</th>
                    <th className="p-3 text-right">WDV Book Val</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  {schedule.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50/30 dark:hover:bg-slate-900/20">
                      <td className="p-3 text-center font-bold text-slate-400">{row.year}</td>
                      <td className="p-3 text-right text-slate-600 dark:text-slate-400">₹{row.slmDep.toLocaleString('en-IN')}</td>
                      <td className="p-3 text-right font-medium text-slate-800 dark:text-slate-200">₹{row.slmBookValue.toLocaleString('en-IN')}</td>
                      <td className="p-3 text-right text-indigo-600 dark:text-indigo-400">₹{row.wdvDep.toLocaleString('en-IN')}</td>
                      <td className="p-3 text-right font-semibold text-slate-800 dark:text-slate-200">₹{row.wdvBookValue.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* CA Statutory Compliance Guidance */}
          <div className="p-4 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 rounded-2xl flex items-start gap-3">
             <FileText size={16} className="text-indigo-500 shrink-0 mt-0.5" />
             <div className="text-[11px] text-indigo-700 dark:text-indigo-400 leading-relaxed">
                <span className="font-bold">Indian Statutory Rules:</span> In business books, companies must charge depreciation on estimated useful life under <span className="font-bold">Companies Act 2013 (Schedule II)</span>. For tax filings, you must compute depreciation on the standard WDV blocks specified under <span className="font-bold">Income Tax Rules (Rule 5)</span>. The resulting difference gives rise to Deferred Tax Assets/Liabilities (DTA/DTL) as per AS-22/Ind AS 12.
             </div>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-850 rounded-2xl flex items-start gap-3">
             <Info size={16} className="text-brand-500 shrink-0 mt-0.5" />
             <div className="text-[11px] text-slate-500 leading-relaxed">
                <span className="font-bold">CA Tax-Saving Tip:</span> Check if your business qualified for "Additional Depreciation" up to 20% on brand new plant or machinery installed in the previous year. This can significantly reduce taxable business profits.
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepreciationCalculator;
