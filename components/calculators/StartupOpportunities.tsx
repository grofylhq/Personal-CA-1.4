import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Search, Filter, ArrowUpRight, HelpCircle, AlertCircle, 
  RefreshCw, Award, Rocket, Compass, TrendingUp, CheckCircle, Info, Landmark, Lightbulb, ShieldCheck,
  Globe, Share2
} from 'lucide-react';

interface Opportunity {
  id: string;
  title: string;
  category: string;
  deadline: string;
  provider: string;
  description: string;
  grantAmount?: string;
  applyUri: string;
  curatorNotes?: string;
  sourceType?: 'luma' | 'linkedin' | 'website' | string;
}

const StartupOpportunities: React.FC = () => {
  const [opportunities, setOpportunities] = useState<Opportunity[]>(() => {
    try {
      const cached = localStorage.getItem('startup_opportunities_data');
      if (cached) {
        return JSON.parse(cached);
      }
    } catch (e) {
      console.error('Error parsing cached startup opportunities:', e);
    }
    return [];
  });
  const [isLoading, setIsLoading] = useState<boolean>(() => {
    return !localStorage.getItem('startup_opportunities_data');
  });
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isBackgroundSyncing, setIsBackgroundSyncing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeDetailsId, setActiveDetailsId] = useState<string | null>(null);
  const [isLiveSource, setIsLiveSource] = useState<boolean>(true);
  const [showComplianceTips, setShowComplianceTips] = useState<boolean>(true);

  const fetchOpportunities = async (forceRefresh: boolean = false, isSilent: boolean = false) => {
    const now = Date.now();
    const lastFetch = localStorage.getItem('startup_opportunities_last_fetch');

    // If we have cached opportunities and this is not a forced refresh, and the cache is less than 30 mins old, skip fetch
    if (!forceRefresh && !isSilent && opportunities.length > 0 && lastFetch && (now - parseInt(lastFetch, 10) < 1800000)) {
      setIsLoading(false);
      return;
    }

    if (isSilent) {
      setIsBackgroundSyncing(true);
    } else if (forceRefresh) {
      setIsRefreshing(true);
    } else {
      if (opportunities.length === 0) {
        setIsLoading(true);
      }
    }
    setError(null);

    try {
      const url = forceRefresh ? '/api/startup-opportunities?forceRefresh=true' : '/api/startup-opportunities';
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to retrieve opportunities database.');
      }
      const data = await response.json();
      if (data.success && Array.isArray(data.opportunities)) {
        const fetchedList = data.opportunities;
        setOpportunities(prevOpps => {
          const newIds = new Set(fetchedList.map((item: any) => item.id));
          const oldUnique = prevOpps.filter(item => !newIds.has(item.id));
          const combined = [...fetchedList, ...oldUnique].slice(0, 50);
          
          localStorage.setItem('startup_opportunities_data', JSON.stringify(combined));
          localStorage.setItem('startup_opportunities_last_fetch', String(now));
          return combined;
        });
        setIsLiveSource(!data.note?.includes('cached'));
      } else {
        throw new Error('Malformed server response.');
      }
    } catch (err: any) {
      console.error(err);
      if (!isSilent) {
        setError(err.message || 'An error occurred while fetching updates.');
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
      setIsBackgroundSyncing(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();

    // Auto-refresh the list in background silently every 5 minutes
    const interval = setInterval(() => {
      fetchOpportunities(false, true);
    }, 300000);

    return () => clearInterval(interval);
  }, []);

  const categories = ['All', 'Grants & Funding', 'Cohorts & Funding', 'Seed Funding', 'Competitions'];

  const filteredOpportunities = opportunities.filter(opp => {
    const matchesSearch = 
      opp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (opp.sourceType && opp.sourceType.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'All' || opp.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const getCategoryBadgeColor = (cat: string) => {
    switch (cat) {
      case 'Grants & Funding':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900/40';
      case 'Cohorts & Funding':
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30 dark:bg-yellow-950/40 dark:text-yellow-400 dark:border-yellow-900/40';
      case 'Seed Funding':
        return 'bg-orange-500/10 text-orange-400 border-orange-500/30 dark:bg-orange-950/40 dark:text-orange-400 dark:border-orange-900/40';
      case 'Competitions':
        return 'bg-yellow-400/10 text-yellow-300 border-yellow-400/35 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/40';
      default:
        return 'bg-neutral-800 text-neutral-300 border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400 dark:border-neutral-800';
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'Grants & Funding':
        return <Landmark size={14} className="text-amber-500 dark:text-amber-400" />;
      case 'Cohorts & Funding':
        return <Compass size={14} className="text-yellow-500 dark:text-yellow-400" />;
      case 'Seed Funding':
        return <Rocket size={14} className="text-orange-500 dark:text-orange-400" />;
      case 'Competitions':
        return <Award size={14} className="text-yellow-400 dark:text-yellow-300" />;
      default:
        return <Sparkles size={14} className="text-neutral-400" />;
    }
  };

  const getSourceDetails = (sourceType?: string) => {
    switch (sourceType) {
      case 'luma':
        return {
          label: 'Luma Event',
          className: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20 dark:border-purple-500/30',
          icon: <Sparkles size={10} className="text-purple-500" />,
          buttonText: 'Register on Luma'
        };
      case 'linkedin':
        return {
          label: 'LinkedIn Post',
          className: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20 dark:border-blue-500/30',
          icon: <Share2 size={10} className="text-blue-500" />,
          buttonText: 'View LinkedIn Post'
        };
      case 'website':
      default:
        return {
          label: 'Official Website',
          className: 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400 border-slate-200 dark:border-neutral-800',
          icon: <Globe size={10} className="text-slate-500 dark:text-neutral-400" />,
          buttonText: 'Apply on Official Site'
        };
    }
  };

  const handleResetInputs = () => {
    setOpportunities(() => {
      try {
        const cached = localStorage.getItem('startup_opportunities_data');
        if (cached) return JSON.parse(cached);
      } catch (e) {}
      return [];
    });
    setIsLoading(() => !localStorage.getItem('startup_opportunities_data'));
    setIsRefreshing(false);
    setIsBackgroundSyncing(false);
    setError(null);
    setSearchQuery('');
    setSelectedCategory('All');
    setActiveDetailsId(null);
    setIsLiveSource(true);
    setShowComplianceTips(true);
  };
  return (
    <div id="startup-opportunities-panel" className="space-y-4">
      {/* SUBTLE ECOSYSTEM REAL-TIME STATUS HEADER */}
      <div className="flex items-center justify-between text-[11px] font-bold text-neutral-500 px-1 select-none animate-fade-in">
        <div className="flex items-center gap-1.5">
          <span className="flex h-1.5 w-1.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500"></span>
          </span>
          <span className="text-neutral-400 dark:text-neutral-500 uppercase tracking-widest text-[9px] font-black">
            {isLiveSource ? 'Live Venture Engine • Connected' : 'Premium Curated Repository'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleResetInputs}
            className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
          >
            Reset Inputs
          </button>
          <button
            onClick={() => fetchOpportunities(true)}
            disabled={isRefreshing || isBackgroundSyncing}
            className="p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 hover:text-amber-500 transition-colors disabled:opacity-50"
            title="Force-Refresh Startup Opportunities"
          >
            <RefreshCw size={11} className={isRefreshing || isBackgroundSyncing ? 'animate-spin text-amber-500' : ''} />
          </button>
          {isRefreshing || isBackgroundSyncing ? (
            <span className="flex items-center gap-1 text-amber-500 dark:text-amber-400 uppercase tracking-widest text-[9px] font-black">
              Syncing...
            </span>
          ) : (
            <span className="text-neutral-400 dark:text-neutral-500 uppercase tracking-widest text-[9px] font-black">
              {filteredOpportunities.length} Active Listings
            </span>
          )}
        </div>
      </div>

      {/* FILTER & SEARCH BAR WITH ACCENT COLORS */}
      <div className="space-y-3">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-neutral-500">
            <Search size={16} />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by opportunity title, incubator, VC fund, or keyword..."
            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-2xl text-sm placeholder-slate-400 dark:placeholder-neutral-500 text-slate-800 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all shadow-sm"
          />
        </div>

        {/* HORIZONTAL CATEGORY PILLS */}
        <div className="flex flex-wrap gap-2 pb-1">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                  isSelected
                    ? 'bg-gradient-to-r from-amber-400 to-yellow-500 border-amber-400 text-neutral-950 shadow-md font-black scale-[1.02]'
                    : 'bg-white dark:bg-neutral-900 border-slate-200 dark:border-neutral-800 text-slate-600 dark:text-neutral-400 hover:bg-slate-50 dark:hover:bg-neutral-850 hover:border-slate-300 dark:hover:border-neutral-700'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* ERROR PANEL */}
      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-2xl flex items-start gap-3 text-rose-800 dark:text-rose-300 shadow-sm animate-fade-in">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider">Retrieval Advisory</p>
            <p className="text-xs leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {/* LOADING STATE */}
      {isLoading ? (
        <div className="space-y-4 py-16">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-full border-2 border-amber-500/20 border-t-amber-500 animate-spin mb-4" />
            <p className="text-xs font-black uppercase tracking-wider text-neutral-700 dark:text-neutral-300">Scanning Statutory Ecosystem Databases...</p>
            <p className="text-[10px] text-slate-400 dark:text-neutral-500 mt-1.5 max-w-xs leading-relaxed">
              Fetching active live opportunities using Google Search Grounding & real-time APIs
            </p>
          </div>
        </div>
      ) : filteredOpportunities.length === 0 ? (
        <div className="text-center py-16 bg-slate-50/50 dark:bg-neutral-950/10 rounded-3xl border border-dashed border-slate-200 dark:border-neutral-800">
          <Compass size={36} className="mx-auto text-amber-500/40 mb-3 animate-pulse" />
          <p className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-neutral-300">No active opportunities found</p>
          <p className="text-xs text-slate-400 dark:text-neutral-500 mt-1">Try modifying your search criteria or category filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOpportunities.map((opp) => {
            const isExpanded = activeDetailsId === opp.id;
            return (
              <div
                key={opp.id}
                className={`bg-white dark:bg-neutral-900 border rounded-2xl transition-all duration-300 overflow-hidden ${
                  isExpanded
                    ? 'border-amber-500/40 ring-1 ring-amber-500/15 shadow-[0_10px_25px_rgba(245,158,11,0.05)]'
                    : 'border-slate-100 dark:border-neutral-850 hover:border-amber-500/20 hover:shadow-sm'
                }`}
              >
                {/* CARD SUMMARY HEADER */}
                <div
                  onClick={() => setActiveDetailsId(isExpanded ? null : opp.id)}
                  className="p-4 flex flex-col sm:flex-row items-start justify-between gap-4 cursor-pointer select-none"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[9px] font-black uppercase tracking-wider ${getCategoryBadgeColor(opp.category)}`}>
                        {getCategoryIcon(opp.category)}
                        <span>{opp.category}</span>
                      </div>
                      {(() => {
                        const src = getSourceDetails(opp.sourceType);
                      
                          return (
                          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[9px] font-black uppercase tracking-wider ${src.className}`}>
                            {src.icon}
                            <span>{src.label}</span>
                          </div>
                        );
                      })()}
                      {opp.deadline && (
                        <div className="bg-neutral-100 dark:bg-neutral-850 text-neutral-600 dark:text-neutral-400 text-[9px] px-2.5 py-1 rounded-lg font-bold border border-slate-200 dark:border-neutral-800">
                          Due: {opp.deadline}
                        </div>
                      )}
                    </div>

                    <div className="space-y-0.5">
                      <h4 className="font-display font-black text-slate-900 dark:text-white text-sm leading-snug">
                        {opp.title}
                      </h4>
                      <p className="text-xs text-amber-600 dark:text-amber-400 font-bold tracking-wide uppercase">
                        Organized by {opp.provider}
                      </p>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-neutral-400 line-clamp-2 leading-relaxed font-medium">
                      {opp.description}
                    </p>
                  </div>

                  {/* CAPITAL VALUE INDICATOR IN GORGEOUS GOLD */}
                  <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-150 dark:border-neutral-800">
                    {opp.grantAmount && (
                      <div className="text-left sm:text-right">
                        <p className="text-[9px] uppercase font-black text-slate-400 dark:text-neutral-500 tracking-widest">Investment / Grant Value</p>
                        <p className="text-sm font-black text-emerald-600 dark:text-amber-400">{opp.grantAmount}</p>
                      </div>
                    )}
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 shrink-0 bg-amber-500/10 dark:bg-amber-500/5 px-3 py-1.5 rounded-xl border border-amber-500/20 sm:border-0 sm:bg-transparent sm:p-0">
                      {isExpanded ? 'Less info' : 'View Strategy Guide'}
                    </span>
                  </div>
                </div>

                {/* CARD DETAIL BODY */}
                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-slate-100 dark:border-neutral-850 pt-4 bg-slate-50/50 dark:bg-neutral-950/20 space-y-4 animate-slide-down">
                    
                    {/* EXPANDED DESCRIPTION */}
                    <div className="space-y-1.5">
                      <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-neutral-500">Program Scope & Eligibility</h5>
                      <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed font-medium">
                        {opp.description}
                      </p>
                    </div>

                    {/* CA CURATOR STRATEGY CALLOUT (PREMIUM ADVISORY CARD) */}
                    {opp.curatorNotes && (
                      <div className="bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 border border-amber-500/20 p-4 rounded-2xl space-y-2 shadow-inner">
                        <div className="flex items-center gap-2 text-amber-400">
                          <Lightbulb size={15} className="shrink-0 text-amber-400" />
                          <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">Senior CA & VC Strategy Advisory Board</span>
                        </div>
                        <p className="text-xs text-neutral-300 leading-relaxed font-medium">
                          {opp.curatorNotes}
                        </p>
                      </div>
                    )}

                    {/* STRUCTURED MILESTONE CHECKLIST */}
                    <div className="border border-slate-200/60 dark:border-neutral-800 rounded-2xl p-4 bg-white dark:bg-neutral-900/60 space-y-3">
                      <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-neutral-400">Statutory Preparation Progress</h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="flex items-center gap-2.5">
                          <span className="p-0.5 rounded-full bg-emerald-500/10 text-emerald-500">
                            <CheckCircle size={14} />
                          </span>
                          <span className="text-xs text-slate-600 dark:text-neutral-300 font-medium">Private Ltd Incorporation</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="p-0.5 rounded-full bg-amber-500/10 text-amber-500">
                            <CheckCircle size={14} />
                          </span>
                          <span className="text-xs text-slate-600 dark:text-neutral-300 font-medium">DPIIT Govt Recognition Cert</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="p-0.5 rounded-full bg-amber-500/10 text-amber-500">
                            <CheckCircle size={14} />
                          </span>
                          <span className="text-xs text-slate-600 dark:text-neutral-300 font-medium">Compliance Audit Ready</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="p-0.5 rounded-full bg-amber-500/10 text-amber-500">
                            <CheckCircle size={14} />
                          </span>
                          <span className="text-xs text-slate-600 dark:text-neutral-300 font-medium">Seed Pitch Deck & Financial Model</span>
                        </div>
                      </div>
                    </div>

                    {/* OUTBOUND ACTION BUTTON */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-neutral-850">
                      <div className="flex items-center gap-2 text-slate-400 dark:text-neutral-500">
                        <Info size={14} className="text-amber-500/75" />
                        <span className="text-[10px] font-semibold">Requires verified statutory company records upon redirection</span>
                      </div>
                      <a
                        href={opp.applyUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto text-center px-5 py-2.5 bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500 hover:from-amber-350 hover:to-yellow-450 text-neutral-950 font-black text-xs uppercase tracking-widest rounded-2xl transition-all shadow-md flex items-center justify-center gap-1.5 hover:-translate-y-0.5 active:translate-y-0"
                      >
                        {getSourceDetails(opp.sourceType).buttonText} <ArrowUpRight size={14} className="text-neutral-950" />
                      </a>
                    </div>

                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StartupOpportunities;
