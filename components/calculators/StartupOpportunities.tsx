import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sparkles, Search, ArrowUpRight, AlertCircle, 
  RefreshCw, Rocket, Compass, TrendingUp, CheckCircle, Landmark, Lightbulb, 
  Globe, Share2, Check, Clock, X, Copy, Bookmark, BookmarkCheck,
  ArrowRight, MessageSquare, SlidersHorizontal, ChevronDown, ChevronUp,
  FileCheck2, ShieldCheck, DollarSign, Award, Layers
} from 'lucide-react';
import { supabase } from '../../utils/supabase';

export interface Opportunity {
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
  isEquityFree?: boolean;
  stage?: string;
}

interface StartupOpportunitiesProps {
  onConsultCFO?: (prompt: string) => void;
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
    sourceType: "website",
    isEquityFree: false,
    stage: "Early Prototype to Seed"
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
    sourceType: "website",
    isEquityFree: true,
    stage: "PoC & Clinical Validation"
  },
  {
    id: "opp-samridh-2026",
    title: "MeitY SAMRIDH Scheme - Accelerator Cohort",
    category: "Cohorts & Funding",
    deadline: "Rolling Cohort Windows",
    provider: "Ministry of Electronics & IT (MeitY)",
    description: "Matches venture capital investment up to ₹40 Lakhs with hands-on acceleration for software, AI/ML, and SaaS startups with working prototypes and early customer revenue.",
    grantAmount: "Up to ₹40 Lakhs Matching Capital",
    applyUri: "https://msh.meity.gov.in/schemes/samridh",
    curatorNotes: "Targeted at tech startups with proven software products looking to scale commercial deployment across India and global markets.",
    sourceType: "website",
    isEquityFree: false,
    stage: "Early Commercial Traction"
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
    sourceType: "website",
    isEquityFree: false,
    stage: "Pre-Seed to Seed"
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
    sourceType: "website",
    isEquityFree: false,
    stage: "Seed to Series A"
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
    sourceType: "website",
    isEquityFree: true,
    stage: "Idea & Prototype"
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
    sourceType: "website",
    isEquityFree: false,
    stage: "Day Zero to Pre-Seed"
  },
  {
    id: "opp-karnataka-ssf-2026",
    title: "Karnataka Startup Seed Fund (Idea2PoC ELEVATE)",
    category: "Grants & Funding",
    deadline: "Annual Call & Rolling",
    provider: "Department of Electronics, IT & BT, Govt of Karnataka",
    description: "Up to ₹50 Lakhs grant + incubation support for Karnataka-registered startups in deep-tech, agriculture, defence, health, and clean technology.",
    grantAmount: "Up to ₹50 Lakhs (100% Equity-Free)",
    applyUri: "https://ksum.org/startup-india/",
    curatorNotes: "Register on Startup Karnataka portal first; requires entity registration in Karnataka with valid GSTIN.",
    sourceType: "website",
    isEquityFree: true,
    stage: "Proof of Concept"
  },
  {
    id: "opp-thub-lab32",
    title: "T-Hub Lab32 Market Acceleration Program",
    category: "Cohorts & Funding",
    deadline: "Bi-Annual Cohorts",
    provider: "T-Hub (Hyderabad)",
    description: "India's premier institutional innovation hub offering 100 days of intensive scale acceleration, corporate pilots with Fortune 500s, and direct investor demo days.",
    grantAmount: "Pilot Access + Up to ₹50L Co-invest",
    applyUri: "https://t-hub.co/lab32/",
    curatorNotes: "Focus on B2B SaaS, fintech, enterprise automation, and deep tech with existing minimum viable product.",
    sourceType: "website",
    isEquityFree: true,
    stage: "Product-Market Fit"
  }
];

const READINESS_CRITERIA = [
  { id: 'incorporation', label: 'Private Limited / LLP Incorporated (< 2 yrs)' },
  { id: 'dpiit', label: 'DPIIT Recognition Certificate (Form-1 Approved)' },
  { id: 'financials', label: 'CA Net Worth & Clean Statutory Filing Record' },
  { id: 'deck', label: 'Verified Pitch Deck & 3-Yr Financial Unit Model' }
];

const StartupOpportunities: React.FC<StartupOpportunitiesProps> = ({ onConsultCFO }) => {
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
  const [sortBy, setSortBy] = useState<'recommended' | 'value' | 'deadline' | 'alpha'>('recommended');
  const [activeDetailsId, setActiveDetailsId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showSavedOnly, setShowSavedOnly] = useState<boolean>(false);
  const [lastSyncedTime, setLastSyncedTime] = useState<string>('Just now');

  // Bookmarks state (stored in localStorage)
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('startup_bookmarked_opps');
      return saved ? JSON.parse(saved) : [];
    } catch (_) {
      return [];
    }
  });

  // Statutory readiness checks state (stored per opportunity id)
  const [readinessChecks, setReadinessChecks] = useState<Record<string, Record<string, boolean>>>(() => {
    try {
      const checks = localStorage.getItem('startup_readiness_checks');
      return checks ? JSON.parse(checks) : {};
    } catch (_) {
      return {};
    }
  });

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedIds(prev => {
      const next = prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id];
      try {
        localStorage.setItem('startup_bookmarked_opps', JSON.stringify(next));
      } catch (_) {}
      return next;
    });
  };

  const toggleReadinessCheck = (oppId: string, criterionId: string) => {
    setReadinessChecks(prev => {
      const oppChecks = prev[oppId] || {};
      const updatedOpp = { ...oppChecks, [criterionId]: !oppChecks[criterionId] };
      const next = { ...prev, [oppId]: updatedOpp };
      try {
        localStorage.setItem('startup_readiness_checks', JSON.stringify(next));
      } catch (_) {}
      return next;
    });
  };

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
            sourceType: item.sourceType || item.source_type || 'website',
            isEquityFree: item.isEquityFree ?? item.is_equity_free ?? false,
            stage: item.stage || 'Seed / Early Stage'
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
      setLastSyncedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setError(null);
    } else if (opportunities.length === 0) {
      setError('Unable to reach opportunities database. Displaying verified offline statutory catalog.');
    }

    setIsLoading(false);
    setIsRefreshing(false);
  };

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const categories = useMemo(() => {
    const rawCategories = Array.from(new Set(opportunities.map(o => o.category))).filter(Boolean);
    return ['All', ...rawCategories];
  }, [opportunities]);

  // Filtered & sorted opportunities
  const filteredOpportunities = useMemo(() => {
    return opportunities
      .filter(opp => {
        // Saved filter
        if (showSavedOnly && !savedIds.includes(opp.id)) return false;

        // Category filter
        if (selectedCategory !== 'All' && opp.category !== selectedCategory) return false;

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const match = 
            opp.title.toLowerCase().includes(q) ||
            opp.provider.toLowerCase().includes(q) ||
            opp.description.toLowerCase().includes(q) ||
            (opp.grantAmount && opp.grantAmount.toLowerCase().includes(q)) ||
            (opp.curatorNotes && opp.curatorNotes.toLowerCase().includes(q));
          if (!match) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'value') {
          const parseVal = (str?: string) => {
            if (!str) return 0;
            if (str.includes('$')) return 250000000;
            if (str.includes('Cr') || str.includes('Crore')) return 10000000;
            if (str.includes('Lakh')) return 5000000;
            return 100000;
          };
          return parseVal(b.grantAmount) - parseVal(a.grantAmount);
        }
        if (sortBy === 'deadline') {
          return a.deadline.localeCompare(b.deadline);
        }
        if (sortBy === 'alpha') {
          return a.title.localeCompare(b.title);
        }
        return 0; // recommended order
      });
  }, [opportunities, searchQuery, selectedCategory, sortBy, showSavedOnly, savedIds]);

  // Ecosystem summary statistics
  const metrics = useMemo(() => {
    const total = opportunities.length;
    const grantsCount = opportunities.filter(o => o.category.includes('Grant') || o.isEquityFree).length;
    const vcCount = opportunities.filter(o => o.category.includes('Seed') || o.category.includes('Cohort')).length;
    return { total, grantsCount, vcCount };
  }, [opportunities]);

  const handleCopyLink = (opp: Opportunity, e: React.MouseEvent) => {
    e.stopPropagation();
    if (opp.applyUri) {
      navigator.clipboard.writeText(opp.applyUri);
      setCopiedId(opp.id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  const handleAskCFO = (opp: Opportunity, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onConsultCFO) {
      const prompt = `I would like to apply for the "${opp.title}" organized by ${opp.provider}.
Grant/Capital value: ${opp.grantAmount || 'Standard cohort funding'}.
Can you provide:
1. Complete statutory eligibility criteria (DPIIT status, incorporation age, shareholding caps).
2. Key compliance considerations (Section 56(2)(viib) angel tax safety, instrument structure like iSAFE/CCDs vs direct grant).
3. Strategic preparation roadmap for our executive pitch?`;
      onConsultCFO(prompt);
    }
  };

  const isDeadlineRolling = (deadline: string) => {
    const d = deadline.toLowerCase();
    return d.includes('rolling') || d.includes('ongoing') || d.includes('continuous');
  };

  return (
    <div id="startup-opportunities-panel" className="space-y-4 sm:space-y-6 max-w-5xl mx-auto pb-8">
      {/* 1. EXECUTIVE HERO & LIVE ECOSYSTEM BANNER */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-neutral-900 border border-neutral-800 text-white p-4 sm:p-6 shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full -mr-28 -mt-28 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-600/5 rounded-full -ml-24 -mb-24 blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          {/* Header Row: Title & Sync Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] sm:text-xs font-mono font-bold tracking-widest text-amber-400 uppercase">
                  DPIIT & Venture Capital Desk
                </span>
                <span className="text-neutral-600 dark:text-neutral-500">·</span>
                <span className="text-[10px] sm:text-xs text-neutral-400 font-mono">
                  India Portal 2026-27
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-display font-black tracking-tight text-white">
                Startup Opportunities Hub
              </h1>
              <p className="text-xs sm:text-sm text-neutral-300 max-w-2xl leading-relaxed">
                Autonomous tracking of Central & State government seed schemes, equity-free grants, and premier institutional venture cohorts.
              </p>
            </div>

            {/* Sync Status & Refresh */}
            <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
              <button
                onClick={() => fetchOpportunities(true)}
                disabled={isRefreshing}
                className="h-9 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-750 text-neutral-200 text-xs font-semibold transition-all border border-neutral-700 flex items-center gap-2 disabled:opacity-50 cursor-pointer active:scale-98"
                title="Sync live opportunities database"
              >
                <RefreshCw size={13} className={isRefreshing ? 'animate-spin text-amber-400' : 'text-neutral-400'} />
                <span className="hidden sm:inline">{isRefreshing ? 'Syncing...' : 'Sync Database'}</span>
                <span className="sm:hidden">{isRefreshing ? 'Syncing' : 'Sync'}</span>
              </button>

              <button
                onClick={() => setShowSavedOnly(!showSavedOnly)}
                className={`h-9 px-3 rounded-xl text-xs font-semibold transition-all border flex items-center gap-1.5 cursor-pointer active:scale-98 ${
                  showSavedOnly 
                    ? 'bg-amber-400 text-neutral-950 border-amber-300 font-bold shadow-xs' 
                    : 'bg-neutral-800 hover:bg-neutral-750 text-neutral-300 border-neutral-700'
                }`}
                title="View saved shortlisted opportunities"
              >
                <Bookmark size={13} className={showSavedOnly ? 'fill-neutral-950 text-neutral-950' : 'text-neutral-400'} />
                <span>Saved ({savedIds.length})</span>
              </button>
            </div>
          </div>

          {/* Metric Bento Cards (Responsive 2x2 on Mobile, 4 Columns on Desktop) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 pt-2">
            <div className="p-3 sm:p-3.5 rounded-xl bg-white/5 border border-white/10 flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase text-neutral-400 tracking-wider">
                Total Tracked
              </span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-lg sm:text-2xl font-black text-white">{metrics.total}</span>
                <span className="text-[10px] text-amber-400 font-medium">Active Programs</span>
              </div>
            </div>

            <div className="p-3 sm:p-3.5 rounded-xl bg-white/5 border border-white/10 flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase text-neutral-400 tracking-wider">
                Govt Grants
              </span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-lg sm:text-2xl font-black text-emerald-400">{metrics.grantsCount}</span>
                <span className="text-[10px] text-neutral-400 font-medium">Non-Dilutive</span>
              </div>
            </div>

            <div className="p-3 sm:p-3.5 rounded-xl bg-white/5 border border-white/10 flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase text-neutral-400 tracking-wider">
                VC Accelerators
              </span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-lg sm:text-2xl font-black text-sky-400">{metrics.vcCount}</span>
                <span className="text-[10px] text-neutral-400 font-medium">Top Tier</span>
              </div>
            </div>

            <div className="p-3 sm:p-3.5 rounded-xl bg-white/5 border border-white/10 flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase text-neutral-400 tracking-wider">
                Max Capital Size
              </span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-base sm:text-xl font-black text-amber-300">₹25 Cr+</span>
                <span className="text-[10px] text-neutral-400 font-medium">($3M USD)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. SEARCH & RESPONSIVE FILTER CONTROLS */}
      <div className="space-y-3 bg-white dark:bg-neutral-900/90 border border-slate-200 dark:border-neutral-800 rounded-2xl p-3 sm:p-4 shadow-xs">
        {/* Search Row & Sort Dropdown */}
        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-neutral-500">
              <Search size={16} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by grant name, incubator, ministry, or keyword..."
              className="w-full pl-10 pr-9 py-2.5 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-xs sm:text-sm placeholder-slate-400 dark:placeholder-neutral-500 text-slate-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-neutral-200 cursor-pointer"
                title="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Sort Select */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-500 dark:text-neutral-400 font-medium hidden md:inline">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full sm:w-auto px-3 py-2.5 bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-neutral-200 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="recommended">Featured / Recommended</option>
              <option value="value">Highest Capital Value</option>
              <option value="deadline">Application Deadline</option>
              <option value="alpha">Program Title (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Category Segmented Scrollable Control (Zero-Pill, Mobile Swipe Friendly) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 scrollbar-none scroll-smooth w-full min-w-0">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            const count = cat === 'All' 
              ? opportunities.length 
              : opportunities.filter(o => o.category === cat).length;

            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all border flex items-center gap-1.5 cursor-pointer shrink-0 max-w-full ${
                  isSelected
                    ? 'bg-amber-500 text-neutral-950 border-amber-500 font-bold shadow-xs'
                    : 'bg-white dark:bg-neutral-950 border-slate-200 dark:border-neutral-800 text-slate-600 dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-neutral-850'
                }`}
              >
                <span className="truncate max-w-[190px] sm:max-w-none">{cat}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-md shrink-0 ${
                  isSelected 
                    ? 'bg-black/15 text-neutral-950 font-bold' 
                    : 'bg-slate-100 dark:bg-neutral-800 text-slate-500 dark:text-neutral-400'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ERROR NOTICE */}
      {error && (
        <div className="p-3.5 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 rounded-2xl flex items-start gap-3 text-amber-800 dark:text-amber-300 text-xs">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <p className="leading-relaxed">{error}</p>
        </div>
      )}

      {/* 3. OPPORTUNITY CARDS STREAM */}
      {isLoading ? (
        <div className="py-24 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 rounded-full border-2 border-amber-500/20 border-t-amber-500 animate-spin mb-3" />
          <p className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-neutral-200">
            Synchronizing Opportunities Repository...
          </p>
          <p className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1 max-w-xs leading-relaxed">
            Querying live DPIIT registry & venture capital pipelines
          </p>
        </div>
      ) : filteredOpportunities.length === 0 ? (
        <div className="text-center py-16 px-4 bg-white dark:bg-neutral-900 rounded-2xl border border-dashed border-slate-200 dark:border-neutral-800 space-y-3">
          <Compass size={36} className="mx-auto text-amber-500/40" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              No Opportunities Found
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-sm mx-auto">
              {showSavedOnly 
                ? "You haven't bookmarked any opportunities yet. Click the bookmark icon on any opportunity card to save it."
                : "No matching opportunities match your current filters. Try searching for a different keyword or resetting filters."}
            </p>
          </div>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setShowSavedOnly(false);
            }}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-neutral-800 dark:hover:bg-neutral-750 text-slate-800 dark:text-neutral-200 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOpportunities.map((opp) => {
            const isExpanded = activeDetailsId === opp.id;
            const isSaved = savedIds.includes(opp.id);
            const isRolling = opp.deadline ? isDeadlineRolling(opp.deadline) : false;
            const oppChecks = readinessChecks[opp.id] || {};
            const completedChecksCount = READINESS_CRITERIA.filter(c => oppChecks[c.id]).length;

            return (
              <div
                key={opp.id}
                className={`bg-white dark:bg-neutral-900 border rounded-2xl sm:rounded-3xl transition-all duration-200 overflow-hidden shadow-xs ${
                  isExpanded
                    ? 'border-amber-500/50 ring-1 ring-amber-500/20 shadow-md'
                    : 'border-slate-200/90 dark:border-neutral-800 hover:border-amber-500/30'
                }`}
              >
                {/* CARD BODY */}
                <div className="p-4 sm:p-6 space-y-3.5 sm:space-y-4">
                  {/* Clean Unboxed Metadata Header (Zero-Pill Rule) */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex-1 min-w-0 flex items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 dark:text-neutral-400 flex-wrap leading-snug">
                      <span className="font-bold text-amber-600 dark:text-amber-400">
                        {opp.provider}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-neutral-700">·</span>
                      <span className="font-medium text-slate-700 dark:text-neutral-300">
                        {opp.category}
                      </span>
                      {opp.stage && (
                        <>
                          <span aria-hidden="true" className="text-slate-300 dark:text-neutral-700">·</span>
                          <span>{opp.stage}</span>
                        </>
                      )}
                      <span aria-hidden="true" className="text-slate-300 dark:text-neutral-700">·</span>
                      <span className="inline-flex items-center gap-1">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isRolling ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                        <span>{opp.deadline}</span>
                      </span>
                    </div>

                    {/* Bookmark & Share Actions pinned cleanly to top-right */}
                    <div className="flex items-center gap-0.5 shrink-0 -mt-1 -mr-1">
                      <button
                        onClick={(e) => toggleBookmark(opp.id, e)}
                        className={`p-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          isSaved 
                            ? 'text-amber-500 bg-amber-500/10 hover:bg-amber-500/20' 
                            : 'text-slate-400 dark:text-neutral-500 hover:text-slate-700 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-neutral-800'
                        }`}
                        title={isSaved ? "Remove from saved shortlist" : "Save to shortlist"}
                        aria-label="Bookmark opportunity"
                      >
                        <Bookmark size={16} className={isSaved ? "fill-amber-500 text-amber-500" : ""} />
                      </button>

                      {opp.applyUri && (
                        <button
                          onClick={(e) => handleCopyLink(opp, e)}
                          className="p-2 rounded-xl text-slate-400 dark:text-neutral-500 hover:text-slate-700 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                          title="Copy official application link"
                          aria-label="Copy link"
                        >
                          {copiedId === opp.id ? (
                            <Check size={16} className="text-emerald-500" />
                          ) : (
                            <Copy size={16} />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Title & Primary Description */}
                  <div className="space-y-1.5">
                    <h2 className="text-base sm:text-lg lg:text-xl font-display font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
                      {opp.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-neutral-300 leading-relaxed font-normal">
                      {opp.description}
                    </p>
                  </div>

                  {/* High-Contrast Capital / Grant Financial Block */}
                  {opp.grantAmount && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-3.5 rounded-xl bg-slate-50 dark:bg-neutral-950 border border-slate-200/80 dark:border-neutral-800 gap-2.5">
                      <div className="space-y-0.5 flex-1 min-w-0">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-neutral-400 block">
                          Grant / Capital Allocation
                        </span>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm sm:text-base font-black text-slate-900 dark:text-amber-300 font-display leading-snug">
                            {opp.grantAmount}
                          </span>
                          {opp.isEquityFree && (
                            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">
                              (100% Non-Dilutive)
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Readiness Progress Indicator */}
                      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/70 dark:border-neutral-800/80 shrink-0">
                        <span className="text-[10px] font-mono text-slate-400 dark:text-neutral-500 uppercase">
                          Prerequisites
                        </span>
                        <div className="text-xs font-semibold text-slate-700 dark:text-neutral-300">
                          {completedChecksCount} / {READINESS_CRITERIA.length} Ready
                        </div>
                      </div>
                    </div>
                  )}

                  {/* EXPANDABLE SECTION: STRATEGY & READINESS */}
                  {isExpanded && (
                    <div className="pt-4 border-t border-slate-200 dark:border-neutral-800 space-y-4 animate-fade-in">
                      {/* CFO & VC Strategic Advisory */}
                      {opp.curatorNotes && (
                        <div className="p-4 rounded-xl bg-neutral-950 border border-amber-500/30 text-white space-y-2">
                          <div className="flex items-center gap-2 text-amber-400">
                            <Lightbulb size={16} className="text-amber-400 shrink-0" />
                            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 font-display">
                              Executive CFO Advisory Insights
                            </h3>
                          </div>
                          <p className="text-xs text-neutral-300 leading-relaxed font-normal">
                            {opp.curatorNotes}
                          </p>
                        </div>
                      )}

                      {/* Interactive Statutory Readiness Checklist */}
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-display flex items-center gap-1.5">
                            <FileCheck2 size={15} className="text-amber-500" />
                            Statutory Prerequisites Tracker
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-neutral-400 font-mono">
                            {completedChecksCount === READINESS_CRITERIA.length ? 'All verified' : 'Click to verify items'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          {READINESS_CRITERIA.map(criterion => {
                            const isChecked = !!oppChecks[criterion.id];
                            return (
                              <button
                                key={criterion.id}
                                type="button"
                                onClick={() => toggleReadinessCheck(opp.id, criterion.id)}
                                className={`p-2.5 rounded-xl border text-left text-xs transition-all flex items-center gap-2.5 cursor-pointer ${
                                  isChecked
                                    ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 font-medium'
                                    : 'bg-white dark:bg-neutral-900 border-slate-200 dark:border-neutral-800 text-slate-600 dark:text-neutral-400 hover:border-slate-300'
                                }`}
                              >
                                <div className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 border ${
                                  isChecked 
                                    ? 'bg-emerald-600 border-emerald-600 text-white' 
                                    : 'border-slate-300 dark:border-neutral-700 bg-white dark:bg-neutral-850'
                                }`}>
                                  {isChecked && <Check size={12} strokeWidth={3} />}
                                </div>
                                <span className="leading-snug">{criterion.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* RESPONSIVE CARD ACTIONS (Mobile Friendly: minimum 44px touch targets) */}
                  <div className="pt-3 border-t border-slate-200/90 dark:border-neutral-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                    {/* Strategy Guide Toggle */}
                    <button
                      type="button"
                      onClick={() => setActiveDetailsId(isExpanded ? null : opp.id)}
                      className="h-11 sm:h-10 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-neutral-800 dark:hover:bg-neutral-750 text-slate-800 dark:text-neutral-200 text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                    >
                      <span>{isExpanded ? 'Hide Strategy Guide' : 'Strategy Guide & Prerequisites'}</span>
                      {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>

                    {/* Right Action Cluster */}
                    <div className="flex items-center gap-2 flex-1 sm:flex-initial">
                      {/* Consult CFO button */}
                      {onConsultCFO && (
                        <button
                          type="button"
                          onClick={(e) => handleAskCFO(opp, e)}
                          className="h-11 sm:h-10 px-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-neutral-800/80 dark:hover:bg-neutral-800 text-slate-700 dark:text-neutral-300 border border-slate-200 dark:border-neutral-700 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer flex-1 sm:flex-initial active:scale-98"
                          title="Ask Personal CA to evaluate statutory eligibility"
                        >
                          <MessageSquare size={14} className="text-amber-500" />
                          <span>Ask CFO</span>
                        </button>
                      )}

                      {/* Outbound Official Portal Link */}
                      {opp.applyUri && (
                        <a
                          href={opp.applyUri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-11 sm:h-10 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 active:bg-amber-500 text-neutral-950 text-xs font-bold tracking-wide transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer flex-1 sm:flex-initial"
                        >
                          <span>Apply on Official Portal</span>
                          <ArrowUpRight size={15} />
                        </a>
                      )}
                    </div>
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
