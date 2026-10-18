import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, ExternalLink, MessageSquare, Activity, TrendingUp } from 'lucide-react';

export interface MarketPulseItemClient {
  id: string;
  headline: string;
  source: string;
  domain: string;
  publishedAt: string;
  url: string;
  category: 'Macro' | 'Equities' | 'TaxPolicy' | 'RBI';
  summary: string;
  impactTag: string;
}

interface LiveMarketPulseProps {
  defaultCategory?: 'all' | 'Equities' | 'RBI' | 'TaxPolicy' | 'Macro';
  compact?: boolean;
  contextLabel?: string;
  onConsultCA?: (prompt: string) => void;
}

const CATEGORIES: Array<{ id: 'all' | 'Equities' | 'RBI' | 'TaxPolicy' | 'Macro'; label: string }> = [
  { id: 'all', label: 'All Signals' },
  { id: 'Equities', label: 'Equities & SIP' },
  { id: 'TaxPolicy', label: 'Tax & LTCG' },
  { id: 'RBI', label: 'RBI & Rates' },
  { id: 'Macro', label: 'Macro & GST' }
];

export const LiveMarketPulse: React.FC<LiveMarketPulseProps> = ({
  defaultCategory = 'all',
  compact = false,
  contextLabel = 'Live Financial & Statutory Market Pulse',
  onConsultCA
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | 'Equities' | 'RBI' | 'TaxPolicy' | 'Macro'>(defaultCategory);
  const [items, setItems] = useState<MarketPulseItemClient[]>([]);
  const [benchmarks, setBenchmarks] = useState<{
    rbiRepoRate: string;
    cpiInflation: string;
    ltcgEquityRate: string;
    stcgEquityRate: string;
    ltcgExemption: string;
    ciiCurrentFY: string;
  }>({
    rbiRepoRate: '6.50%',
    cpiInflation: '4.85%',
    ltcgEquityRate: '12.5%',
    stcgEquityRate: '20.0%',
    ltcgExemption: '₹1.25L',
    ciiCurrentFY: '388'
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [sourceMode, setSourceMode] = useState<string>('treg_live_registry');

  const fetchPulse = useCallback(async (cat: string, forceRefresh = false) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (cat && cat !== 'all') params.set('category', cat.toLowerCase());
      if (forceRefresh) params.set('refresh', 'true');

      const res = await fetch(`/api/market-pulse?${params.toString()}`);
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json();
        if (data?.success && Array.isArray(data.items)) {
          setItems(data.items);
          if (data.benchmarks) {
            setBenchmarks(prev => ({ ...prev, ...data.benchmarks }));
          }
          setSourceMode(data.source || 'treg_live_registry');
        }
      }
    } catch (err) {
      console.warn('[LiveMarketPulse] Fetch notice:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPulse(activeCategory, false);
  }, [activeCategory, fetchPulse]);

  const displayedItems = compact ? items.slice(0, 3) : items.slice(0, 4);

  return (
    <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-slate-200 dark:border-neutral-800 p-4 sm:p-5 shadow-xs">
      {/* Top Header & Benchmark Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3.5 border-b border-slate-200/80 dark:border-neutral-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Activity size={16} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-xs sm:text-sm font-display font-bold text-slate-900 dark:text-white tracking-tight truncate">
                {contextLabel}
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-600 dark:text-emerald-400 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {sourceMode.includes('treg') ? 'treg Live' : 'Verified Feed'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400 truncate">
              Real-time Indian macro, RBI monetary signals & capital-market tax intelligence
            </p>
          </div>
        </div>

        {/* Tabular Benchmark Strip */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono tabular-nums text-slate-600 dark:text-neutral-400">
          <span>
            RBI Repo <strong className="text-slate-900 dark:text-white">{benchmarks.rbiRepoRate}</strong>
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-neutral-700">·</span>
          <span>
            CPI <strong className="text-slate-900 dark:text-white">{benchmarks.cpiInflation}</strong>
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-neutral-700">·</span>
          <span>
            LTCG u/s 112A <strong className="text-slate-900 dark:text-white">{benchmarks.ltcgEquityRate}</strong> ({benchmarks.ltcgExemption} exempt)
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-neutral-700">·</span>
          <span>
            CII <strong className="text-slate-900 dark:text-white">{benchmarks.ciiCurrentFY}</strong>
          </span>
        </div>
      </div>

      {/* Category Filter & Refresh Bar */}
      <div className="flex items-center justify-between gap-2 pt-3 pb-2.5">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {CATEGORIES.map(cat => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-black'
                    : 'text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-neutral-800'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => fetchPulse(activeCategory, true)}
          disabled={isLoading}
          className="h-7 px-2.5 rounded-lg border border-slate-200 dark:border-neutral-800 text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-neutral-800 text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors disabled:opacity-50 cursor-pointer"
          title="Refresh live market & policy feed via treg"
        >
          <RefreshCw size={12} className={isLoading ? 'animate-spin text-indigo-500' : ''} />
          <span>Sync Live</span>
        </button>
      </div>

      {/* News & Policy Rows */}
      <div className="divide-y divide-slate-200/70 dark:divide-neutral-800/80">
        {isLoading ? (
          Array.from({ length: compact ? 2 : 3 }).map((_, idx) => (
            <div key={idx} className="py-3 flex items-center justify-between gap-4 animate-pulse">
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="h-3.5 bg-slate-200 dark:bg-neutral-800 rounded w-3/4" />
                <div className="h-3 bg-slate-100 dark:bg-neutral-800/60 rounded w-1/2" />
              </div>
              <div className="h-7 w-24 bg-slate-100 dark:bg-neutral-800 rounded-lg shrink-0" />
            </div>
          ))
        ) : displayedItems.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500 dark:text-neutral-400">
            No live market updates found for this filter. Click Sync Live to refresh.
          </div>
        ) : (
          displayedItems.map(item => (
            <div
              key={item.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 group"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-neutral-400 truncate">
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">{item.impactTag}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.source}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{item.publishedAt}</span>
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-neutral-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors line-clamp-1 flex items-center gap-1.5"
                >
                  <span className="truncate">{item.headline}</span>
                  <ExternalLink size={11} className="shrink-0 opacity-60 group-hover:opacity-100" />
                </a>
                {!compact && item.summary && (
                  <p className="text-[11px] text-slate-600 dark:text-neutral-400 line-clamp-1 leading-relaxed">
                    {item.summary}
                  </p>
                )}
              </div>

              {onConsultCA && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onConsultCA(
                        `As my CFO and Senior Chartered Accountant, analyze the financial and tax impact of this live development on my portfolio and tax liabilities: "${item.headline}" (${item.source} — ${item.summary}). Provide actionable steps under prevailing Indian tax & regulatory provisions.`
                      )
                    }
                    className="h-7 px-2.5 rounded-lg bg-slate-100 hover:bg-indigo-600 hover:text-white dark:bg-neutral-800 dark:hover:bg-indigo-500 text-slate-700 dark:text-neutral-200 text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <MessageSquare size={11} />
                    <span>Ask CA Impact</span>
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
