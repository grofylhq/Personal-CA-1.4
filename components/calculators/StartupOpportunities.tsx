import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Search, Filter, ArrowUpRight, AlertCircle, 
  RefreshCw, Award, Rocket, Compass, TrendingUp, CheckCircle, Info, Landmark, Lightbulb, 
  Globe, Share2, Check, Clock, Calendar, Database, X, Copy
} from 'lucide-react';
import { supabase } from '../../utils/supabase';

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

const FALLBACK_OPPORTUNITIES: Opportunity[] = [
  {
    id: "opp-sisfs-2026",
    title: "Startup India Seed Fund Scheme (SISFS) 2026-27",
    category: "Grants & Funding",
    deadline: "Rolling (Direct Incubator Route)",
    provider: "DPIIT, Ministry of Commerce & Industry",
    description: "Flagship Central Government grant scheme providing up to ₹20 Lakhs for proof-of-concept/prototype and up to ₹50 Lakhs via convertible debentures or debt-linked instruments for commercialization via accredited incubators.",
    grantAmount: "Up to ₹50 Lakhs (Grants + Debt)",
    applyUri: "https://seedfund.startupindia.gov.in",
    curatorNotes: "Requires DPIIT recognition and active incorporation of less than 2 years. Partner incubators like IITs, IIMs, and T-Hub conduct monthly selection pitches.",
    sourceType: "website"
  },
  {
    id: "opp-birac-big-29",
    title: "BIRAC Biotechnology Ignition Grant (BIG) - 29th Call",
    category: "Grants & Funding",
    deadline: "Quarterly Evaluation Cycles",
    provider: "BIRAC, Department of Biotechnology (DBT)",
    description: "Pure equity-free grant support of up to ₹50 Lakhs for commercialization of novel bio-innovations, med-tech hardware, digital diagnostics, agriculture biotech, and bio-industrial clean tech.",
    grantAmount: "Up to ₹50 Lakhs (100% Equity-Free)",
    applyUri: "https://birac.nic.in/big.php",
    curatorNotes: "Requires proof-of-concept and strong IP patent posture. Unmatched non-dilutive capital for healthcare and life-science founders.",
    sourceType: "website"
  },
  {
    id: "opp-samridh-2026",
    title: "MeitY SAMRIDH Scheme - Accelerator Cohort",
    category: "Cohorts & Funding",
    deadline: "Cohort Window Open",
    provider: "Ministry of Electronics and Information Technology (MeitY)",
    description: "Matches venture capital investment up to ₹40 Lakhs with hands-on acceleration for software, AI/ML, and SaaS startups with working prototypes and early customer revenue.",
    grantAmount: "Up to ₹40 Lakhs Matching Capital",
    applyUri: "https://msh.meity.gov.in/schemes/samridh",
    curatorNotes: "Targeted at tech startups with proven software products looking to scale commercial deployment across India and global markets.",
    sourceType: "website"
  },
  {
    id: "opp-100x-class-12",
    title: "100X.VC Class 12 Pitch Applications",
    category: "Seed Funding",
    deadline: "Rolling Submissions",
    provider: "100X.VC",
    description: "First institutional investor in early-stage Indian startups using India SAFE notes. Offers immediate venture capital, curated mentoring, and a high-profile VC Demo Day.",
    grantAmount: "₹1.25 Crore via iSAFE Note",
    applyUri: "https://www.100x.vc/pitch",
    curatorNotes: "Requires strong founder-market fit, proven early velocity, and scalable digital customer acquisition economics.",
    sourceType: "website"
  },
  {
    id: "opp-peak-xv-surge-11",
    title: "Peak XV Surge Cohort 11",
    category: "Seed Funding",
    deadline: "Seasonal Applications",
    provider: "Peak XV Partners (formerly Sequoia India)",
    description: "Rapid company-building program for early-stage startups in India and Southeast Asia. Combines up to $3 Million in seed funding with deep company-building curriculum.",
    grantAmount: "Up to $3,000,000 USD",
    applyUri: "https://www.surgeahead.com/apply/",
    curatorNotes: "High-conviction founders building across AI, enterprise SaaS, developer tooling, and consumer platforms.",
    sourceType: "website"
  },
  {
    id: "opp-dst-nidhi-eir",
    title: "DST NIDHI-EIR (Entrepreneur-in-Residence) Scheme",
    category: "Grants & Funding",
    deadline: "Ongoing at Partner TBI Centers",
    provider: "Department of Science and Technology (DST)",
    description: "Pre-seed fellowship providing monthly stipend of ₹30,000 for up to 18 months to promising technology entrepreneurs developing innovative physical or digital prototypes.",
    grantAmount: "₹5.4 Lakhs Fellowship + Incubation",
    applyUri: "https://www.nidhi-eir.in",
    curatorNotes: "Ideal for solo technical founders during the initial product incubation and R&D phase.",
    sourceType: "website"
  },
  {
    id: "opp-antler-residency-2026",
    title: "Antler India Founder Residency 2026",
    category: "Seed Funding",
    deadline: "Rolling Admissions",
    provider: "Antler Global",
    description: "Day-zero residency for exceptional individuals and teams to build venture-backable companies, securing pre-seed capital, co-founder matching, and follow-on backing.",
    grantAmount: "₹2.5 Crore ($250k) Pre-Seed Capital",
    applyUri: "https://www.antler.co/india",
    curatorNotes: "Deep hands-on cohort focusing on AI agents, high-velocity software, and global Indian cross-border SaaS.",
    sourceType: "website"
  },
  {
    id: "opp-karnataka-ssf-2026",
    title: "Karnataka Startup Seed Fund",
    category: "Grants & Funding",
    deadline: "Rolling",
    provider: "KSUM / Karnataka Govt",
    description: "Up to ₹50 Lakhs grant + ₹2 Cr subsidy for Karnataka-registered startups in deep-tech, agriculture, defence, health. Requires KSUM recognition.",
    grantAmount: "Up to ₹50 Lakhs",
    applyUri: "https://ksum.org/startup-india/",
    curatorNotes: "Register on KSUM portal first; link your startup to a Karnataka-incorporated entity.",
    sourceType: "website"
  }
];

const StartupOpportunities: React.FC = () => {
  const [opportunities, setOpportunities] = useState<Opportunity[]>(() => {
    try {
      const cached = localStorage.getItem('startup_opportunities_data');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error parsing cached startup opportunities:', e);
    }
    return FALLBACK_OPPORTUNITIES;
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeDetailsId, setActiveDetailsId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchOpportunities = async (isManual: boolean = false) => {
    if (isManual) {
      setIsRefreshing(true);
    }
    setError(null);

    let fetchedOpps: Opportunity[] = [];

    // Tier 1: Try server API endpoint
    try {
      const response = await fetch('/api/startup-opportunities');
      const contentType = response.headers.get('content-type') || '';
      if (response.ok && contentType.includes('application/json')) {
        const data = await response.json();
        if (data && data.success && Array.isArray(data.opportunities) && data.opportunities.length > 0) {
          fetchedOpps = data.opportunities;
        }
      }
    } catch (apiErr) {
      console.warn('[Startup Opportunities API Notice] Falling back to direct Supabase client:', apiErr);
    }

    // Tier 2: Direct Supabase Cloud client query
    if (fetchedOpps.length === 0) {
      try {
        const { data, error: sbErr } = await supabase
          .from('startup_opportunities')
          .select('*')
          .order('updated_at', { ascending: false });

        if (!sbErr && Array.isArray(data) && data.length > 0) {
          fetchedOpps = data.map((item: any): Opportunity => ({
            id: String(item.id || `opp-${Date.now()}`),
            title: item.title || '',
            category: item.category || 'Grants & Funding',
            deadline: item.deadline || 'Rolling Applications',
            provider: item.provider || 'Startup Ecosystem',
            description: item.description || '',
            grantAmount: item.grantAmount || item.grant_amount || '',
            applyUri: item.applyUri || item.apply_uri || '',
            curatorNotes: item.curatorNotes || item.curator_notes || '',
            sourceType: item.sourceType || item.source_type || 'website'
          }));
        }
      } catch (sbException) {
        console.warn('[Startup Opportunities Supabase Direct Notice]', sbException);
      }
    }

    // Tier 3: Use statutory fallback schemes if both returned empty
    if (fetchedOpps.length === 0 && opportunities.length === 0) {
      fetchedOpps = FALLBACK_OPPORTUNITIES;
    }

    if (fetchedOpps.length > 0) {
      setOpportunities(fetchedOpps);
      localStorage.setItem('startup_opportunities_data', JSON.stringify(fetchedOpps));
      setError(null);
    } else if (opportunities.length === 0) {
      setError('Unable to reach opportunities database. Please check your connection.');
    }

    setIsLoading(false);
    setIsRefreshing(false);
  };

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const categories = ['All', 'Grants & Funding', 'Cohorts & Funding', 'Seed Funding', 'Competitions'];

  const filteredOpportunities = opportunities.filter(opp => {
    const matchesSearch = 
      opp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (opp.grantAmount && opp.grantAmount.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (opp.sourceType && opp.sourceType.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'All' || opp.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'Grants & Funding':
        return {
          color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
          icon: <Landmark size={12} className="text-amber-500" />
        };
      case 'Cohorts & Funding':
        return {
          color: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
          icon: <Rocket size={12} className="text-sky-500" />
        };
      case 'Seed Funding':
        return {
          color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
          icon: <TrendingUp size={12} className="text-emerald-500" />
        };
      case 'Competitions':
        return {
          color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
          icon: <Award size={12} className="text-purple-500" />
        };
      default:
        return {
          color: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
          icon: <Sparkles size={12} className="text-slate-500" />
        };
    }
  };

  const getSourceDetails = (sourceType?: string) => {
    switch (sourceType) {
      case 'luma':
        return {
          label: 'Luma Event Registry',
          icon: <Globe size={11} className="text-purple-500" />,
          buttonText: 'Register on Luma',
          badgeClass: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
        };
      case 'linkedin':
        return {
          label: 'Official Founder Post',
          icon: <Share2 size={11} className="text-blue-500" />,
          buttonText: 'View LinkedIn Post',
          badgeClass: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
        };
      case 'website':
      default:
        return {
          label: 'Official Government/VC Portal',
          icon: <Globe size={11} className="text-amber-500" />,
          buttonText: 'Apply on Official Portal',
          badgeClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
        };
    }
  };

  const handleCopyLink = (opp: Opportunity, e: React.MouseEvent) => {
    e.stopPropagation();
    if (opp.applyUri) {
      navigator.clipboard.writeText(opp.applyUri);
      setCopiedId(opp.id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  const isDeadlineRolling = (deadline: string) => {
    return deadline.toLowerCase().includes('rolling') || deadline.toLowerCase().includes('ongoing');
  };

  return (
    <div id="startup-opportunities-panel" className="space-y-4 max-w-5xl mx-auto">
      {/* ECOSYSTEM STATUS HEADER */}
      <div className="flex items-center justify-between text-xs px-1 select-none flex-wrap gap-2 pt-1">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-emerald-700 dark:text-emerald-400 uppercase tracking-wider text-[10px] font-bold flex items-center gap-1.5">
            <Database size={12} /> Supabase Central Repository • Shared Live for All Users
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchOpportunities(true)}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-slate-700 dark:text-neutral-200 text-[11px] font-semibold transition-all border border-slate-200/80 dark:border-neutral-700 disabled:opacity-50 cursor-pointer"
            title="Refresh database records"
          >
            <RefreshCw size={12} className={isRefreshing ? 'animate-spin text-amber-500' : ''} />
            <span>{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
          </button>
          <span className="text-slate-500 dark:text-neutral-400 font-semibold text-[11px] px-2 py-1 bg-slate-100 dark:bg-neutral-850 rounded-lg border border-slate-200 dark:border-neutral-800">
            {filteredOpportunities.length} Available
          </span>
        </div>
      </div>

      {/* FILTER & SEARCH CONTROLS */}
      <div className="space-y-2.5">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-neutral-500">
            <Search size={16} />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search opportunities by title, incubator, grant value, or scope..."
            className="w-full pl-10 pr-10 py-2.5 bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl text-sm placeholder-slate-400 dark:placeholder-neutral-500 text-slate-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all shadow-xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* CATEGORY PILLS */}
        <div className="flex flex-wrap gap-1.5 items-center">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            const count = cat === 'All' 
              ? opportunities.length 
              : opportunities.filter(o => o.category === cat).length;
            
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500 text-neutral-950 border-amber-500 shadow-xs font-bold'
                    : 'bg-white dark:bg-neutral-900 border-slate-200 dark:border-neutral-800 text-slate-600 dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-neutral-850'
                }`}
              >
                <span>{cat}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  isSelected ? 'bg-black/15 text-neutral-950 font-bold' : 'bg-slate-100 dark:bg-neutral-800 text-slate-500 dark:text-neutral-400'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ERROR PANEL */}
      {error && (
        <div className="p-3.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 rounded-2xl flex items-start gap-3 text-rose-800 dark:text-rose-300 text-xs">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <p className="leading-relaxed">{error}</p>
        </div>
      )}

      {/* LOADING STATE */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 rounded-full border-2 border-amber-500/20 border-t-amber-500 animate-spin mb-3" />
          <p className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-neutral-200">
            Connecting to Supabase Database...
          </p>
          <p className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1 max-w-xs leading-relaxed">
            Retrieving synchronized opportunities repository
          </p>
        </div>
      ) : filteredOpportunities.length === 0 ? (
        <div className="text-center py-16 bg-slate-50/50 dark:bg-neutral-900/40 rounded-2xl border border-dashed border-slate-200 dark:border-neutral-800">
          <Compass size={32} className="mx-auto text-amber-500/40 mb-2.5" />
          <p className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-neutral-300">
            No matching opportunities found
          </p>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
            Try adjusting your search terms or selecting 'All' categories.
          </p>
        </div>
      ) : (
        /* OPPORTUNITY CARDS LIST */
        <div className="space-y-3.5">
          {filteredOpportunities.map((opp) => {
            const isExpanded = activeDetailsId === opp.id;
            const catBadge = getCategoryBadge(opp.category);
            const src = getSourceDetails(opp.sourceType);
            const isRolling = opp.deadline ? isDeadlineRolling(opp.deadline) : false;

            return (
              <div
                key={opp.id}
                className={`group bg-white dark:bg-[#121212] border rounded-2xl transition-all duration-200 overflow-hidden ${
                  isExpanded
                    ? 'border-amber-500/50 shadow-md ring-1 ring-amber-500/20'
                    : 'border-slate-200/90 dark:border-neutral-800/90 hover:border-amber-500/30 hover:shadow-xs'
                }`}
              >
                {/* PRIMARY CARD CONTAINER */}
                <div className="p-4 sm:p-5 space-y-3.5">
                  {/* METADATA BAR */}
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {/* Category Badge */}
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[10px] font-bold uppercase tracking-wider ${catBadge.color}`}>
                        {catBadge.icon}
                        <span>{opp.category}</span>
                      </span>

                      {/* Source Badge */}
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[10px] font-bold ${src.badgeClass}`}>
                        {src.icon}
                        <span>{src.label}</span>
                      </span>

                      {/* Deadline Status Badge */}
                      {opp.deadline && (
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[10px] font-bold ${
                          isRolling
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                            : 'bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400 border-slate-200 dark:border-neutral-700'
                        }`}>
                          <Clock size={11} className={isRolling ? 'text-emerald-500' : 'text-slate-400'} />
                          <span>Deadline: {opp.deadline}</span>
                        </span>
                      )}
                    </div>

                    {/* Quick Share / Copy Action */}
                    <div className="flex items-center gap-1">
                      {opp.applyUri && (
                        <button
                          onClick={(e) => handleCopyLink(opp, e)}
                          className="px-2 py-1 rounded-lg text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-neutral-800 text-[11px] font-medium transition-colors flex items-center gap-1 cursor-pointer"
                          title="Copy official link"
                        >
                          {copiedId === opp.id ? (
                            <>
                              <Check size={12} className="text-emerald-500" />
                              <span className="text-emerald-600 dark:text-emerald-400 font-bold text-[10px]">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy size={12} />
                              <span className="text-[10px] hidden sm:inline">Share</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* TITLE & PROVIDER */}
                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight leading-snug group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                      {opp.title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 font-semibold tracking-wide uppercase">
                      <span>Organized by {opp.provider}</span>
                    </div>
                  </div>

                  {/* CAPITAL / GRANT VALUE HIGHLIGHT CALLOUT */}
                  {opp.grantAmount && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                        Grant / Investment Value:
                      </span>
                      <span className="text-xs font-black text-amber-700 dark:text-amber-300">
                        {opp.grantAmount}
                      </span>
                    </div>
                  )}

                  {/* SUMMARY PARAGRAPH */}
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-neutral-300 leading-relaxed font-normal">
                    {opp.description}
                  </p>

                  {/* EXPANDABLE SECTION */}
                  {isExpanded && (
                    <div className="pt-3 border-t border-slate-100 dark:border-neutral-850 space-y-3.5 animate-fade-in">
                      {/* CA CURATOR STRATEGY ADVISORY */}
                      {opp.curatorNotes && (
                        <div className="bg-slate-900 dark:bg-black border border-amber-500/30 rounded-xl p-3.5 space-y-1.5 shadow-xs">
                          <div className="flex items-center gap-2 text-amber-400">
                            <Lightbulb size={14} className="shrink-0 text-amber-400" />
                            <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                              Senior CA & VC Strategy Advisory Board
                            </span>
                          </div>
                          <p className="text-xs text-neutral-300 leading-relaxed font-medium">
                            {opp.curatorNotes}
                          </p>
                        </div>
                      )}

                      {/* STATUTORY PREPARATION CHECKLIST */}
                      <div className="bg-slate-50 dark:bg-neutral-900/80 border border-slate-200/80 dark:border-neutral-800 rounded-xl p-3.5 space-y-2.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400 block">
                          Statutory Prerequisites & Readiness
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div className="flex items-center gap-2 text-slate-700 dark:text-neutral-300">
                            <CheckCircle size={14} className="text-emerald-500 shrink-0" />
                            <span>Private Limited Incorporation</span>
                          </div>
                          <div className="flex items-center gap-2 text-slate-700 dark:text-neutral-300">
                            <CheckCircle size={14} className="text-amber-500 shrink-0" />
                            <span>DPIIT Recognition Certificate</span>
                          </div>
                          <div className="flex items-center gap-2 text-slate-700 dark:text-neutral-300">
                            <CheckCircle size={14} className="text-amber-500 shrink-0" />
                            <span>Statutory Compliance & Audit Ready</span>
                          </div>
                          <div className="flex items-center gap-2 text-slate-700 dark:text-neutral-300">
                            <CheckCircle size={14} className="text-amber-500 shrink-0" />
                            <span>Financial Pitch Model & Deck</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* BOTTOM ACTION BAR */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-neutral-850 gap-2 flex-wrap">
                    {/* Expand / Collapse Toggle */}
                    <button
                      type="button"
                      onClick={() => setActiveDetailsId(isExpanded ? null : opp.id)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-neutral-800 hover:bg-slate-200 dark:hover:bg-neutral-750 text-slate-700 dark:text-neutral-200 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>{isExpanded ? 'Hide Strategy Guide' : 'View Strategy Guide'}</span>
                      <span className="text-[10px] text-slate-400">
                        {isExpanded ? '▲' : '▼'}
                      </span>
                    </button>

                    {/* Outbound Official Link */}
                    {opp.applyUri && (
                      <a
                        href={opp.applyUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold tracking-wide transition-all shadow-xs flex items-center gap-1.5 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer ml-auto"
                      >
                        <span>{src.buttonText}</span>
                        <ArrowUpRight size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StartupOpportunities;
