import React, { useState, useEffect } from 'react';
import { Landmark, Scale, Info, ShieldAlert, Check, HelpCircle, AlertCircle, Percent } from 'lucide-react';

interface Props { initialData?: any; }

interface AnnualCashFlow {
  year: number;
  // Buy Option
  buyOutflow: number;
  buyTaxShield: number;
  buyNetOutflow: number;
  buyDiscounted: number;
  // Lease Option
  leaseOutflow: number;
  leaseTaxShield: number;
  leaseNetOutflow: number;
  leaseDiscounted: number;
}

const LeaseVsBuyCalculator: React.FC<Props> = ({ initialData }) => {
  const [cost, setCost] = useState<number>(initialData?.cost || 800000); // 8 Lakh e.g., corporate vehicle/equipment
  const [loanRate, setLoanRate] = useState<number>(10.5); // 10.5% loan interest
  const [tenure, setTenure] = useState<number>(5); // 5 Years tenure
  const [taxRate, setTaxRate] = useState<number>(25.17); // corporate tax rate (25.17% with surcharges)
  const [discountRate, setDiscountRate] = useState<number>(12); // cost of capital / opportunity cost (12%)
  
  // Lease specific inputs
  const [leaseRent, setLeaseRent] = useState<number>(180000); // Annual lease rental
  const [salvageValue, setSalvageValue] = useState<number>(160000); // Estimated salvage value at the end of Year N (20% default)
  const [maintenance, setMaintenance] = useState<number>(20000); // Annual upkeep/insurance

  const [schedule, setSchedule] = useState<AnnualCashFlow[]>([]);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    // 1. Calculate Loan EMI (Annualized for simplicity of year-on-year flow comparison)
    // EMI = [P x R x (1+R)^N]/[(1+R)^N-1]
    const r = loanRate / 100;
    const n = tenure;
    let annualEMI = 0;
    if (r > 0) {
      annualEMI = (cost * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    } else {
      annualEMI = cost / n;
    }

    const tempSchedule: AnnualCashFlow[] = [];
    let remainingLoanPrincipal = cost;
    let slmDepreciation = (cost - salvageValue) / n;
    if (slmDepreciation < 0) slmDepreciation = 0;

    let totalBuyNPV = 0;
    let totalLeaseNPV = 0;
    let totalBuyNetCash = 0;
    let totalLeaseNetCash = 0;

    for (let y = 1; y <= n; y++) {
      // Buy option calculations
      const interestPayment = remainingLoanPrincipal * r;
      const principalRepayment = Math.min(annualEMI - interestPayment, remainingLoanPrincipal);
      remainingLoanPrincipal = Math.max(0, remainingLoanPrincipal - principalRepayment);

      // Tax shield = (Interest payment + Depreciation + Maintenance) * Corporate Tax Rate
      const buyTaxShield = (interestPayment + slmDepreciation + maintenance) * (taxRate / 100);
      
      // Net cash outflow of Buy = Annual Debt Service (EMI) + Upkeep - Tax Shield
      let buyNetOutflow = annualEMI + maintenance - buyTaxShield;

      // Handle salvage value inflow at the final year (reduces outflow)
      if (y === n) {
        buyNetOutflow -= salvageValue;
      }

      const discountFactor = Math.pow(1 + discountRate / 100, y);
      const buyDiscounted = buyNetOutflow / discountFactor;

      // Lease option calculations
      const leaseOutflow = leaseRent;
      // Tax shield = Lease rental * Corporate Tax Rate
      const leaseTaxShield = leaseRent * (taxRate / 100);
      const leaseNetOutflow = leaseRent - leaseTaxShield;
      const leaseDiscounted = leaseNetOutflow / discountFactor;

      tempSchedule.push({
        year: y,
        buyOutflow: Math.round(annualEMI + maintenance),
        buyTaxShield: Math.round(buyTaxShield),
        buyNetOutflow: Math.round(buyNetOutflow),
        buyDiscounted: Math.round(buyDiscounted),
        leaseOutflow: Math.round(leaseRent),
        leaseTaxShield: Math.round(leaseTaxShield),
        leaseNetOutflow: Math.round(leaseNetOutflow),
        leaseDiscounted: Math.round(leaseDiscounted),
      });

      totalBuyNPV += buyDiscounted;
      totalLeaseNPV += leaseDiscounted;
      totalBuyNetCash += buyNetOutflow;
      totalLeaseNetCash += leaseNetOutflow;
    }

    setSchedule(tempSchedule);
    setResult({
      buyNPV: Math.round(totalBuyNPV),
      leaseNPV: Math.round(totalLeaseNPV),
      buyNetCash: Math.round(totalBuyNetCash),
      leaseNetCash: Math.round(totalLeaseNetCash),
      savings: Math.abs(Math.round(totalBuyNPV - totalLeaseNPV)),
      preferredOption: totalBuyNPV < totalLeaseNPV ? 'BUY' : 'LEASE',
    });

  }, [cost, loanRate, tenure, taxRate, discountRate, leaseRent, salvageValue, maintenance]);


  const handleResetInputs = () => {
    setCost(initialData?.cost || 800000);
    setLoanRate(10.5);
    setTenure(5);
    setTaxRate(25.17);
    setDiscountRate(12);
    setLeaseRent(180000);
    setSalvageValue(160000);
    setMaintenance(20000);
    setSchedule([]);
    setResult(null);
  };
  return (
    <div className="space-y-6 animate-slide-up pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
         <div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">Lease vs. Buy Evaluator</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Net Present Value (NPV) & Tax Shield Optimizer</p>
         </div>
         <div className="flex items-center gap-3">
           <button 
             onClick={handleResetInputs}
             className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
           >
             Reset Inputs
           </button>
           <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <Scale size={20} />
         </div>
         </div>
      </div>

      {/* Grid Inputs */}
      <div className="space-y-4">
        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Asset & Funding Credentials</h4>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
             <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Asset Value / Purchase Price (₹)</label>
             <input 
               type="number" step="10000" value={cost === 0 ? '' : cost} placeholder="0" 
               onChange={(e) => {
                 const val = Number(e.target.value);
                 setCost(val);
                 setSalvageValue(Math.round(val * 0.20)); // auto calculate 20% salvage
                 setLeaseRent(Math.round(val * 0.225)); // auto estimate lease rate
               }} 
               className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-sm outline-none dark:text-white" 
             />
          </div>
          <div className="space-y-1">
             <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Annual Lease Rental (₹)</label>
             <input 
               type="number" step="5000" value={leaseRent === 0 ? '' : leaseRent} placeholder="0" 
               onChange={(e) => setLeaseRent(Number(e.target.value))} 
               className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-sm outline-none dark:text-white" 
             />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1">
             <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider px-1">Loan Rate (% p.a.)</label>
             <input 
               type="number" step="0.1" value={loanRate === 0 ? '' : loanRate} placeholder="0" 
               onChange={(e) => setLoanRate(Number(e.target.value))} 
               className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-sm outline-none dark:text-white" 
             />
          </div>
          <div className="space-y-1">
             <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider px-1">Tenure (Years)</label>
             <input 
               type="number" min="1" max="15" value={tenure === 0 ? '' : tenure} placeholder="5" 
               onChange={(e) => setTenure(Number(e.target.value))} 
               className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-sm outline-none dark:text-white" 
             />
          </div>
          <div className="space-y-1">
             <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider px-1">Salvage Value (₹)</label>
             <input 
               type="number" step="1000" value={salvageValue === 0 ? '' : salvageValue} placeholder="0" 
               onChange={(e) => setSalvageValue(Number(e.target.value))} 
               className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-sm outline-none dark:text-white" 
             />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1">
             <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider px-1">Tax Shield Rate (%)</label>
             <input 
               type="number" step="0.1" value={taxRate === 0 ? '' : taxRate} placeholder="0" 
               onChange={(e) => setTaxRate(Number(e.target.value))} 
               className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-sm outline-none dark:text-white" 
             />
          </div>
          <div className="space-y-1">
             <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider px-1">Discount Rate (%)</label>
             <input 
               type="number" step="0.5" value={discountRate === 0 ? '' : discountRate} placeholder="0" 
               onChange={(e) => setDiscountRate(Number(e.target.value))} 
               className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-sm outline-none dark:text-white" 
             />
          </div>
          <div className="space-y-1">
             <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider px-1">Maintenance (₹/yr)</label>
             <input 
               type="number" step="1000" value={maintenance === 0 ? '' : maintenance} placeholder="0" 
               onChange={(e) => setMaintenance(Number(e.target.value))} 
               className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-sm outline-none dark:text-white" 
             />
          </div>
        </div>
      </div>

      {result && (
        <div className="space-y-4">
          {/* Recommendation Banner */}
          <div className={`p-5 rounded-[2rem] border shadow-lg flex items-center justify-between gap-4 ${
            result.preferredOption === 'BUY'
              ? 'bg-emerald-500/10 dark:bg-emerald-500/5 border-emerald-500/20 text-emerald-800 dark:text-emerald-400'
              : 'bg-indigo-500/10 dark:bg-indigo-500/5 border-indigo-500/20 text-indigo-800 dark:text-indigo-400'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl shrink-0 ${result.preferredOption === 'BUY' ? 'bg-emerald-500/20 text-emerald-600' : 'bg-indigo-500/20 text-indigo-600'}`}>
                <Check size={20} className="stroke-[3]" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-black tracking-widest text-slate-400">NPV Valuation Verdict</p>
                <h4 className="text-lg font-bold">Preferred Decision: {result.preferredOption}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                  Saves ₹{result.savings.toLocaleString()} in present value.
                </p>
              </div>
            </div>
            
            <div className="text-right">
              <span className="text-[9px] font-extrabold uppercase bg-black/5 dark:bg-white/10 px-2.5 py-1 rounded-full">
                Discount Rate: {discountRate}%
              </span>
            </div>
          </div>

          {/* Side-by-side present values */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-850">
               <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Borrow & Buy Option</p>
               <h4 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-1">₹{result.buyNPV.toLocaleString()} <span className="text-xs text-slate-400">NPV</span></h4>
               <p className="text-[10px] text-slate-500 mt-1">Absolute cash outflow: ₹{result.buyNetCash.toLocaleString()}</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-850">
               <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Leasing Option</p>
               <h4 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-1">₹{result.leaseNPV.toLocaleString()} <span className="text-xs text-slate-400">NPV</span></h4>
               <p className="text-[10px] text-slate-500 mt-1">Absolute cash outflow: ₹{result.leaseNetCash.toLocaleString()}</p>
            </div>
          </div>

          {/* Year-by-year cash flows */}
          <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-200 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Discounted Net Outflows Schedule</p>
              <span className="text-[9px] bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded font-bold uppercase">{tenure} Years</span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/50 dark:bg-slate-900/20 text-slate-400 font-bold border-b border-slate-200 dark:border-slate-850">
                    <th className="p-3 text-center">Yr</th>
                    <th className="p-3">Buy Net Out</th>
                    <th className="p-3">Buy Discounted</th>
                    <th className="p-3">Lease Net Out</th>
                    <th className="p-3">Lease Discounted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  {schedule.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50/30 dark:hover:bg-slate-900/20">
                      <td className="p-3 text-center font-bold text-slate-400">{row.year}</td>
                      <td className="p-3 text-slate-600 dark:text-slate-400">₹{row.buyNetOutflow.toLocaleString()}</td>
                      <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">₹{row.buyDiscounted.toLocaleString()}</td>
                      <td className="p-3 text-slate-600 dark:text-slate-400">₹{row.leaseNetOutflow.toLocaleString()}</td>
                      <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">₹{row.leaseDiscounted.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* CA / CFO Statutory Note */}
          <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-850 rounded-2xl flex items-start gap-3">
             <Info size={16} className="text-indigo-500 shrink-0 mt-0.5" />
             <div className="text-[11px] text-slate-500 leading-relaxed">
                <span className="font-bold">Tax Shields Explained:</span> In the <span className="font-bold">Buy Option</span>, interest expenses, depreciation, and operating maintenance costs are fully tax-deductible. In the <span className="font-bold">Lease Option</span>, the entire lease rental payment is recognized as an operational expense (OPEX) under Section 37, which can provide a massive front-loaded tax benefit for vehicles or machinery.
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaseVsBuyCalculator;
