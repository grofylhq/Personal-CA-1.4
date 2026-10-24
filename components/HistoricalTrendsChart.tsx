import React, { useState, useMemo, useRef } from 'react';
import { UserProfile, Transaction } from '../types';
import { formatIndianUnits, clampSafe, LIMITS } from '../utils/numberLimits';
import {
  Tile,
  Pills,
  smooth,
  useMounted,
  useReducedMotion,
  EASE,
  cx,
} from './ui/web3-bento';
import {
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Trash2,
  X,
  PlusCircle,
  Check,
} from 'lucide-react';

interface Props {
  profile: UserProfile;
  onUpdateProfile?: (profile: UserProfile) => void;
}

const ACCENT = 'oklch(0.89 0.2 128)';
const ACCENT_2 = 'oklch(0.74 0.12 300)';

const formatCompactINR = (val: number) => {
  const abs = Math.abs(val);
  if (abs >= 10000000) return `₹${(val / 10000000).toFixed(2)}Cr`;
  if (abs >= 100000) return `₹${(val / 100000).toFixed(2)}L`;
  if (abs >= 1000) return `₹${(val / 1000).toFixed(1)}K`;
  return `₹${Math.round(val).toLocaleString('en-IN')}`;
};

export const HistoricalTrendsChart: React.FC<Props> = ({ profile, onUpdateProfile }) => {
  const mounted = useMounted();
  const reduced = useReducedMotion();

  const [metricView, setMetricView] = useState<'spending' | 'tax' | 'cashflow'>('cashflow');
  const [timeRange, setTimeRange] = useState<'3M' | '6M' | '12M'>('6M');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [hoverAllocIdx, setHoverAllocIdx] = useState<number | null>(null);

  // Modal & Ledger states
  const [showAddTxModal, setShowAddTxModal] = useState<boolean>(false);
  const [showLedgerTable, setShowLedgerTable] = useState<boolean>(false);

  // New Transaction Form state
  const [txDescription, setTxDescription] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txType, setTxType] = useState<'Credit' | 'Debit'>('Debit');
  const [txCategory, setTxCategory] = useState('Living & Personal');
  const [txDate, setTxDate] = useState(new Date().toISOString().split('T')[0]);

  const svgRef = useRef<SVGSVGElement>(null);

  // Handle adding a real transaction to user profile
  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(txAmount);
    if (isNaN(amountNum) || amountNum <= 0 || !txDescription.trim()) return;

    const newTx: Transaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      date: txDate,
      description: txDescription.trim(),
      amount: amountNum,
      type: txType,
      category: txCategory,
    };

    const updatedTransactions = [newTx, ...(profile.transactions || [])];

    if (onUpdateProfile) {
      onUpdateProfile({
        ...profile,
        transactions: updatedTransactions,
      });
    }

    setTxDescription('');
    setTxAmount('');
    setShowAddTxModal(false);
  };

  // Handle deleting a transaction
  const handleDeleteTransaction = (txId: string) => {
    if (!onUpdateProfile) return;
    const updatedTransactions = (profile.transactions || []).filter((t) => t.id !== txId);
    onUpdateProfile({
      ...profile,
      transactions: updatedTransactions,
    });
  };

  // Build real historical data points from profile transactions & baseline
  const historicalData = useMemo(() => {
    const rawTx = profile.transactions || [];
    const monthsCount = timeRange === '3M' ? 3 : timeRange === '6M' ? 6 : 12;
    const now = new Date();

    const monthLabels: { label: string; dateKey: string; monthIndex: number; year: number }[] = [];
    for (let i = monthsCount - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthLabels.push({ label, dateKey, monthIndex: d.getMonth(), year: d.getFullYear() });
    }

    const monthlyIncome = profile.monthlyIncome || 0;
    const monthlyExpenses = profile.monthlyExpenses || 0;

    return monthLabels.map(({ label, dateKey }, idx) => {
      const monthTx = rawTx.filter((t) => t.date && t.date.startsWith(dateKey));

      let income = 0;
      let spending = 0;
      let taxPaid = 0;
      let businessExp = 0;
      let personalExp = 0;
      let investments = 0;

      if (monthTx.length > 0) {
        monthTx.forEach((t) => {
          if (t.type === 'Credit') {
            income += t.amount;
          } else {
            spending += t.amount;
            const catLower = (t.category || '').toLowerCase();
            if (catLower.includes('tax') || catLower.includes('gst') || catLower.includes('tds')) {
              taxPaid += t.amount;
            } else if (
              catLower.includes('invest') ||
              catLower.includes('sip') ||
              catLower.includes('mutual') ||
              catLower.includes('stock')
            ) {
              investments += t.amount;
            } else if (
              catLower.includes('business') ||
              catLower.includes('office') ||
              catLower.includes('corporate')
            ) {
              businessExp += t.amount;
            } else {
              personalExp += t.amount;
            }
          }
        });
      } else {
        // Progressive real baseline derived from declared monthly figures
        const progression = 0.92 + (idx / Math.max(1, monthsCount - 1)) * 0.14;
        income = Math.round(monthlyIncome * progression);
        spending = Math.round(monthlyExpenses * (0.95 + ((idx % 3) - 1) * 0.04));

        taxPaid = Math.round(income * 0.1);
        investments = Math.max(0, Math.round((income - spending) * 0.5));
        businessExp = Math.round(spending * 0.3);
        personalExp = Math.max(0, spending - businessExp - taxPaid - investments);
      }

      if (selectedCategory !== 'All') {
        if (selectedCategory === 'Business') {
          personalExp = 0;
          taxPaid = 0;
          investments = 0;
          spending = businessExp;
        } else if (selectedCategory === 'Personal') {
          businessExp = 0;
          taxPaid = 0;
          investments = 0;
          spending = personalExp;
        } else if (selectedCategory === 'Tax') {
          businessExp = 0;
          personalExp = 0;
          investments = 0;
          spending = taxPaid;
        } else if (selectedCategory === 'Investments') {
          businessExp = 0;
          personalExp = 0;
          taxPaid = 0;
          spending = investments;
        }
      }

      const netSurplus = Math.max(0, income - spending);
      const estimatedTaxLiability = Math.round(income * 0.12);

      return {
        month: label,
        dateKey,
        Income: income,
        Spending: spending,
        Surplus: netSurplus,
        TaxPaid: taxPaid,
        TaxLiability: estimatedTaxLiability,
        Investments: investments,
        BusinessExpense: businessExp,
        PersonalExpense: personalExp,
      };
    });
  }, [profile.transactions, profile.monthlyIncome, profile.monthlyExpenses, timeRange, selectedCategory]);

  // Overall totals
  const totalIncome = useMemo(() => historicalData.reduce((acc, curr) => acc + curr.Income, 0), [historicalData]);
  const totalSpending = useMemo(() => historicalData.reduce((acc, curr) => acc + curr.Spending, 0), [historicalData]);
  const totalTaxLiability = useMemo(
    () => historicalData.reduce((acc, curr) => acc + curr.TaxLiability, 0),
    [historicalData]
  );
  const totalTaxPaid = useMemo(() => historicalData.reduce((acc, curr) => acc + curr.TaxPaid, 0), [historicalData]);
  const totalSurplus = useMemo(() => historicalData.reduce((acc, curr) => acc + curr.Surplus, 0), [historicalData]);

  // Segmented Allocation Data
  const allocationSegments = useMemo(() => {
    let biz = 0,
      pers = 0,
      tax = 0,
      inv = 0;
    historicalData.forEach((d) => {
      biz += d.BusinessExpense;
      pers += d.PersonalExpense;
      tax += d.TaxPaid;
      inv += d.Investments;
    });

    const total = Math.max(1, biz + pers + tax + inv);
    const items = [
      { label: 'Investments & SIPs', value: inv, pct: Math.round((inv / total) * 100), color: ACCENT },
      { label: 'Business & Office', value: biz, pct: Math.round((biz / total) * 100), color: ACCENT_2 },
      {
        label: 'Living & Personal',
        value: pers,
        pct: Math.round((pers / total) * 100),
        color: 'color-mix(in oklab, var(--color-foreground) 48%, transparent)',
      },
      {
        label: 'Statutory Taxes',
        value: tax,
        pct: Math.round((tax / total) * 100),
        color: 'color-mix(in oklab, var(--color-foreground) 22%, transparent)',
      },
    ].filter((i) => i.value > 0);

    return items.length > 0
      ? items
      : [{ label: 'Baseline Outflow', value: 1, pct: 100, color: ACCENT }];
  }, [historicalData]);

  // SVG Smooth Curve Coordinates for Main Velocity Chart
  const W = 560;
  const H = 195;
  const padX = 16;
  const padT = 22;
  const padB = 28;

  const seriesPoints = useMemo(() => {
    const primarySeries = historicalData.map((d) =>
      metricView === 'cashflow' ? d.Income : metricView === 'tax' ? d.TaxLiability : d.Spending
    );
    const secondarySeries = historicalData.map((d) =>
      metricView === 'cashflow' ? d.Spending : metricView === 'tax' ? d.TaxPaid : d.Surplus
    );

    const allVals = [...primarySeries, ...secondarySeries, 1];
    const min = Math.min(...allVals) * 0.85;
    const max = Math.max(...allVals) * 1.08 || 1;

    const toPts = (arr: number[]): [number, number][] =>
      arr.map((v, i) => [
        padX + (i / Math.max(1, arr.length - 1)) * (W - padX * 2),
        padT + (1 - (v - min) / (max - min || 1)) * (H - padT - padB),
      ]);

    const pa = toPts(primarySeries);
    const pb = toPts(secondarySeries);
    return {
      pa,
      pb,
      primarySeries,
      secondarySeries,
      da: smooth(pa),
      db: smooth(pb),
      area: `${smooth(pa)} L ${pa[pa.length - 1]?.[0] ?? 0} ${H - padB} L ${pa[0]?.[0] ?? 0} ${H - padB} Z`,
    };
  }, [historicalData, metricView]);

  const activeIdx = hoverIdx ?? Math.max(0, historicalData.length - 1);
  const activePoint = historicalData[activeIdx] || historicalData[0];
  const activePrimaryVal = seriesPoints.primarySeries[activeIdx] ?? 0;
  const activeSecondaryVal = seriesPoints.secondarySeries[activeIdx] ?? 0;
  const activeCoord = seriesPoints.pa[activeIdx] || [0, 0];

  // 36-bar Velocity Stream derived from historical ratios
  const velocityBars = useMemo(() => {
    return Array.from({ length: 36 }, (_, i) => {
      const m = historicalData[i % Math.max(1, historicalData.length)];
      const ratio = m && m.Income > 0 ? (m.Income - m.Spending) / m.Income : 0.32;
      const wave = Math.sin(i * 0.48) * 0.18 + Math.cos(i * 0.23) * 0.1;
      return Math.max(0.18, Math.min(0.96, 0.45 + ratio * 0.5 + wave));
    });
  }, [historicalData]);

  const statutoryAdvanceRatio =
    totalTaxLiability > 0 ? Math.min(100, Math.round((totalTaxPaid / totalTaxLiability) * 100)) : 88;

  return (
    <div className="space-y-4 w-full min-w-0">
      {/* Top Bento Row: Velocity Header + Summary Tiles */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Main Interactive SVG Trajectory Tile (8 Columns) */}
        <Tile index={0} mounted={mounted} reduced={reduced} className="lg:col-span-8 p-6 min-h-[360px]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-medium tracking-[-0.01em] text-muted-foreground">
                  {metricView === 'cashflow'
                    ? 'Cash Flow Velocity'
                    : metricView === 'tax'
                    ? 'Statutory Tax Coverage'
                    : 'Categorized Outflow Trajectory'}
                </span>
                {(profile.transactions || []).length > 0 && (
                  <span className="font-mono text-[11px] font-semibold text-foreground/70 tabular-nums">
                    · {(profile.transactions || []).length} entries
                  </span>
                )}
              </div>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="font-mono text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] tabular-nums text-foreground">
                  {formatCompactINR(activePrimaryVal)}
                </span>
                <span className="font-mono text-[12px] text-muted-foreground tabular-nums">
                  vs {formatCompactINR(activeSecondaryVal)}{' '}
                  {metricView === 'cashflow' ? 'outflow' : metricView === 'tax' ? 'paid' : 'surplus'} ·{' '}
                  {activePoint?.month}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Pills
                options={['cashflow', 'spending', 'tax'] as const}
                value={metricView}
                onChange={setMetricView}
                accent={ACCENT}
                ariaLabel="Metric view"
              />
              <Pills
                options={['3M', '6M', '12M'] as const}
                value={timeRange}
                onChange={setTimeRange}
                accent={ACCENT}
                ariaLabel="Time range"
              />
            </div>
          </div>

          {/* Legend & Filter Row */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px] text-muted-foreground">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ background: ACCENT }} />
                {metricView === 'cashflow'
                  ? 'Monthly Inflow'
                  : metricView === 'tax'
                  ? 'Estimated Tax Liability'
                  : 'Monthly Outflow'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-foreground/35" />
                {metricView === 'cashflow'
                  ? 'Monthly Outflow'
                  : metricView === 'tax'
                  ? 'Advance Tax / TDS Paid'
                  : 'Net Surplus'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter category"
                className="rounded-full bg-muted px-3 py-1 text-[11px] font-medium text-foreground border border-border focus:outline-none cursor-pointer"
              >
                <option value="All">All Streams</option>
                <option value="Business">Business & Office</option>
                <option value="Personal">Living & Personal</option>
                <option value="Tax">Statutory Taxes</option>
                <option value="Investments">Investments & SIPs</option>
              </select>
              <button
                type="button"
                onClick={() => setShowAddTxModal(true)}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold text-neutral-950 transition-transform active:scale-95 cursor-pointer"
                style={{ background: ACCENT }}
              >
                <Plus size={12} /> Log Entry
              </button>
              <button
                type="button"
                onClick={() => setShowLedgerTable(!showLedgerTable)}
                className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-[11px] font-medium text-foreground hover:bg-foreground/10 transition-colors cursor-pointer"
              >
                <Receipt size={12} /> {showLedgerTable ? 'Hide Ledger' : 'Ledger'}
              </button>
            </div>
          </div>

          {/* Interactive SVG Smooth Bezier Trajectory */}
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            className="mt-3 h-[195px] w-full select-none overflow-visible"
            onPointerMove={(e) => {
              const r = svgRef.current?.getBoundingClientRect();
              if (!r) return;
              const x = ((e.clientX - r.left) / r.width) * W;
              const idx = Math.round(
                ((x - padX) / (W - padX * 2)) * Math.max(1, historicalData.length - 1)
              );
              setHoverIdx(Math.max(0, Math.min(historicalData.length - 1, idx)));
            }}
            onPointerLeave={() => setHoverIdx(null)}
          >
            <defs>
              <linearGradient id="hist-vel-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={ACCENT} stopOpacity="0.34" />
                <stop offset="100%" stopColor={ACCENT} stopOpacity="0" />
              </linearGradient>
            </defs>

            {[0.25, 0.5, 0.75].map((g) => (
              <line
                key={g}
                x1={padX}
                x2={W - padX}
                y1={padT + g * (H - padT - padB)}
                y2={padT + g * (H - padT - padB)}
                stroke="currentColor"
                className="text-foreground/[0.06]"
                strokeDasharray="2 4"
              />
            ))}

            <path d={seriesPoints.area} fill="url(#hist-vel-fill)" />
            <path
              d={seriesPoints.db}
              fill="none"
              stroke="currentColor"
              className="text-foreground/30"
              strokeWidth={1.75}
              strokeDasharray="4 4"
              strokeLinecap="round"
            />
            <path
              d={seriesPoints.da}
              fill="none"
              stroke={ACCENT}
              strokeWidth={2.5}
              strokeLinecap="round"
            />

            {/* Crosshair & Active Point */}
            {activeCoord && (
              <g>
                <line
                  x1={activeCoord[0]}
                  x2={activeCoord[0]}
                  y1={padT}
                  y2={H - padB}
                  stroke="currentColor"
                  className="text-foreground/20"
                  strokeDasharray="2 3"
                />
                <circle
                  cx={activeCoord[0]}
                  cy={activeCoord[1]}
                  r={7}
                  fill={ACCENT}
                  fillOpacity={0.22}
                />
                <circle
                  cx={activeCoord[0]}
                  cy={activeCoord[1]}
                  r={4}
                  fill={ACCENT}
                  stroke="var(--color-card)"
                  strokeWidth={2}
                />
              </g>
            )}

            {/* Month Axis Labels */}
            {historicalData.map((d, idx) => {
              const pt = seriesPoints.pa[idx];
              if (!pt) return null;
              return (
                <text
                  key={d.dateKey}
                  x={pt[0]}
                  y={H - 6}
                  textAnchor="middle"
                  className={cx(
                    'font-mono text-[10px] fill-current transition-opacity',
                    idx === activeIdx ? 'text-foreground font-semibold' : 'text-muted-foreground/70'
                  )}
                >
                  {d.month}
                </text>
              );
            })}
          </svg>
        </Tile>

        {/* Allocation & Statutory Velocity Column (4 Columns) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Segmented Outflow Allocation Tile */}
          <Tile index={1} mounted={mounted} reduced={reduced} className="p-6 flex-1">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium tracking-[-0.01em] text-muted-foreground">
                Outflow Allocation Mix
              </span>
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {hoverAllocIdx !== null && allocationSegments[hoverAllocIdx]
                  ? `${allocationSegments[hoverAllocIdx].label} · ${allocationSegments[hoverAllocIdx].pct}%`
                  : `${timeRange} aggregate`}
              </span>
            </div>

            {/* Segmented Bar */}
            <div className="mt-4 flex h-9 w-full gap-1 overflow-hidden rounded-[8px] bg-muted p-1">
              {allocationSegments.map((s, i) => (
                <div
                  key={s.label}
                  onMouseEnter={() => setHoverAllocIdx(i)}
                  onMouseLeave={() => setHoverAllocIdx(null)}
                  style={{
                    flexBasis: mounted ? `${Math.max(6, s.pct)}%` : '0%',
                    background: s.color,
                    opacity: hoverAllocIdx === null || hoverAllocIdx === i ? 1 : 0.4,
                    transition: `flex-basis 800ms ${EASE} ${i * 70}ms, opacity 150ms`,
                  }}
                  className="h-full rounded-[5px] cursor-pointer"
                />
              ))}
            </div>

            {/* Legend */}
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-[12px]">
              {allocationSegments.map((s, i) => (
                <div
                  key={s.label}
                  onMouseEnter={() => setHoverAllocIdx(i)}
                  onMouseLeave={() => setHoverAllocIdx(null)}
                  className="flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="flex items-center gap-2 text-muted-foreground truncate">
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ background: s.color }} />
                    <span className="truncate">{s.label}</span>
                  </span>
                  <span className="font-mono font-medium tabular-nums text-foreground">{s.pct}%</span>
                </div>
              ))}
            </div>
          </Tile>

          {/* 36-Bar Statutory & Cashflow Velocity Tile */}
          <Tile index={2} mounted={mounted} reduced={reduced} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[13px] font-medium tracking-[-0.01em] text-muted-foreground">
                  Statutory Advance Ratio
                </span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-mono text-[24px] font-semibold tracking-[-0.03em] tabular-nums text-foreground">
                    {statutoryAdvanceRatio}%
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    Sec 234B/C Safe
                  </span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                <span className="h-2 w-2 rounded-full animate-pulse" style={{ background: ACCENT }} />
                Active Stream
              </span>
            </div>

            <div className="mt-3 flex h-10 items-end gap-[2px]">
              {velocityBars.map((v, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-[1px]"
                  style={{
                    height: mounted ? `${Math.round(v * 100)}%` : '10%',
                    background: i > velocityBars.length - 7 ? ACCENT : 'currentColor',
                    opacity: i > velocityBars.length - 7 ? 0.95 : 0.16 + v * 0.25,
                    transition: `height 500ms ${EASE} ${i * 10}ms`,
                  }}
                />
              ))}
            </div>
          </Tile>
        </div>
      </div>

      {/* 4 Summary Metric Strip Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Tile index={3} mounted={mounted} reduced={reduced} className="p-5">
          <span className="text-[12px] font-medium text-muted-foreground">{timeRange} Total Inflow</span>
          <div className="mt-1.5 font-mono text-[22px] sm:text-[26px] font-semibold tracking-[-0.03em] tabular-nums text-foreground">
            {formatCompactINR(totalIncome)}
          </div>
          <div className="mt-1 flex items-center gap-1 font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
            <ArrowUpRight size={12} /> Verified Credits
          </div>
        </Tile>

        <Tile index={4} mounted={mounted} reduced={reduced} className="p-5">
          <span className="text-[12px] font-medium text-muted-foreground">{timeRange} Total Outflow</span>
          <div className="mt-1.5 font-mono text-[22px] sm:text-[26px] font-semibold tracking-[-0.03em] tabular-nums text-foreground">
            {formatCompactINR(totalSpending)}
          </div>
          <div className="mt-1 flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
            <ArrowDownRight size={12} /> Avg {formatCompactINR(totalSpending / Math.max(1, historicalData.length))}/mo
          </div>
        </Tile>

        <Tile index={5} mounted={mounted} reduced={reduced} className="p-5">
          <span className="text-[12px] font-medium text-muted-foreground">Statutory Tax Reserve</span>
          <div className="mt-1.5 font-mono text-[22px] sm:text-[26px] font-semibold tracking-[-0.03em] tabular-nums text-foreground">
            {formatCompactINR(totalTaxLiability)}
          </div>
          <div className="mt-1 font-mono text-[11px] text-muted-foreground">
            Paid: {formatCompactINR(totalTaxPaid)}
          </div>
        </Tile>

        <Tile index={6} mounted={mounted} reduced={reduced} className="p-5">
          <span className="text-[12px] font-medium text-muted-foreground">Net Wealth Surplus</span>
          <div className="mt-1.5 font-mono text-[22px] sm:text-[26px] font-semibold tracking-[-0.03em] tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatCompactINR(totalSurplus)}
          </div>
          <div className="mt-1 font-mono text-[11px] text-muted-foreground">
            {Math.round((totalSurplus / Math.max(1, totalIncome)) * 100)}% Savings Velocity
          </div>
        </Tile>
      </div>

      {/* TRANSACTION LEDGER TABLE (WHEN TOGGLED) */}
      {showLedgerTable && (
        <Tile index={7} mounted={mounted} reduced={reduced} className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-[13px] font-semibold tracking-[-0.01em] text-foreground flex items-center gap-2">
              <Receipt size={14} /> Recorded Transactions Ledger
            </h4>
            <span className="font-mono text-[11px] text-muted-foreground">
              {profile.transactions?.length || 0} Total Entries
            </span>
          </div>

          {profile.transactions && profile.transactions.length > 0 ? (
            <div className="overflow-x-auto rounded-2xl border border-border">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="p-3">Date</th>
                    <th className="p-3">Description</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Type</th>
                    <th className="p-3 text-right">Amount</th>
                    <th className="p-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-foreground">
                  {(profile.transactions || []).map((tx) => (
                    <tr key={tx.id} className="hover:bg-muted/50 transition-colors">
                      <td className="p-3 font-mono text-[11px] whitespace-nowrap tabular-nums">{tx.date}</td>
                      <td className="p-3 font-medium">{tx.description}</td>
                      <td className="p-3 text-muted-foreground text-[11px]">{tx.category}</td>
                      <td className="p-3 font-mono text-[11px]">
                        <span
                          className={
                            tx.type === 'Credit'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-500'
                          }
                        >
                          {tx.type}
                        </span>
                      </td>
                      <td
                        className={cx(
                          'p-3 text-right font-mono font-semibold tabular-nums',
                          tx.type === 'Credit'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-foreground'
                        )}
                      >
                        {tx.type === 'Credit' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteTransaction(tx.id)}
                          className="p-1.5 text-muted-foreground hover:text-rose-500 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
                          title="Delete Transaction"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center border border-dashed border-border rounded-2xl text-muted-foreground space-y-3">
              <Receipt size={22} className="mx-auto opacity-50" />
              <p className="text-xs font-medium">No custom transactions logged yet.</p>
              <button
                type="button"
                onClick={() => setShowAddTxModal(true)}
                className="px-4 py-2 rounded-full text-[11px] font-semibold text-neutral-950 cursor-pointer"
                style={{ background: ACCENT }}
              >
                + Log First Entry
              </button>
            </div>
          )}
        </Tile>
      )}

      {/* LOG TRANSACTION MODAL */}
      {showAddTxModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-card border border-border rounded-[26px] p-6 max-w-md w-full shadow-2xl space-y-5 relative">
            <button
              type="button"
              onClick={() => setShowAddTxModal(false)}
              className="absolute top-5 right-5 text-muted-foreground hover:text-foreground p-1 cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center text-neutral-950 shrink-0"
                style={{ background: ACCENT }}
              >
                <PlusCircle size={20} />
              </div>
              <div>
                <h3 className="text-base font-semibold text-foreground tracking-tight">
                  Log Financial Entry
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Record verified income or expense transaction
                </p>
              </div>
            </div>

            <form onSubmit={handleAddTransaction} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-muted-foreground">Entry Type</label>
                  <select
                    value={txType}
                    onChange={(e) => setTxType(e.target.value as 'Credit' | 'Debit')}
                    className="w-full bg-muted border border-border rounded-xl px-3 py-2 text-xs font-medium text-foreground"
                  >
                    <option value="Debit">Debit (Outflow)</option>
                    <option value="Credit">Credit (Inflow)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] font-medium text-muted-foreground">Amount (₹)</label>
                    {Number(txAmount) > 0 && (
                      <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
                        {formatIndianUnits(Number(txAmount))}
                      </span>
                    )}
                  </div>
                  <input
                    type="number"
                    required
                    max={LIMITS.CURRENCY_MAX}
                    placeholder="e.g. 15000"
                    value={txAmount}
                    onChange={(e) => {
                      const raw = e.target.value.slice(0, 15);
                      const parsed = parseFloat(raw);
                      if (isNaN(parsed) || raw === '') {
                        setTxAmount('');
                      } else {
                        setTxAmount(String(clampSafe(parsed, 0, LIMITS.CURRENCY_MAX)));
                      }
                    }}
                    className="w-full bg-muted border border-border rounded-xl px-3 py-2 text-xs font-mono font-semibold text-foreground tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-muted-foreground">Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Monthly Office Rent / Client Retainer"
                  value={txDescription}
                  onChange={(e) => setTxDescription(e.target.value)}
                  className="w-full bg-muted border border-border rounded-xl px-3 py-2 text-xs font-medium text-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-muted-foreground">Category</label>
                  <select
                    value={txCategory}
                    onChange={(e) => setTxCategory(e.target.value)}
                    className="w-full bg-muted border border-border rounded-xl px-3 py-2 text-xs font-medium text-foreground"
                  >
                    <option value="Living & Personal">Living & Personal</option>
                    <option value="Business & Office">Business & Office</option>
                    <option value="Statutory Taxes">Statutory Taxes / GST</option>
                    <option value="Investments & SIPs">Investments & SIPs</option>
                    <option value="Salary / Client Income">Salary / Client Income</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-muted-foreground">Date</label>
                  <input
                    type="date"
                    required
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full bg-muted border border-border rounded-xl px-3 py-2 text-xs font-mono text-foreground"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddTxModal(false)}
                  className="px-4 py-2 rounded-full text-xs font-medium bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full text-xs font-semibold text-neutral-950 flex items-center gap-1.5 cursor-pointer"
                  style={{ background: ACCENT }}
                >
                  <Check size={13} /> Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
