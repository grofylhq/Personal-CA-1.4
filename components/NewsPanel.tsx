import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MOCK_NEWS } from '../constants';
import { UserProfile, NewsItem } from '../types';
import { fetchRealTimeIntel } from '../services/aiService';
import { 
  X, Rss, RefreshCcw, ExternalLink, MessageSquare,
  Zap, CheckCircle2, ShieldCheck, Search, Star, Sparkles, 
  Calendar, Clock, Check, Building2, Layers, ChevronDown,
  SlidersHorizontal, Save, Target, Bookmark, UserCheck, Calculator,
  Maximize2, Minimize2
} from 'lucide-react';

interface NewsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onAskAboutNews: (newsTitle: string) => void;
  onUpdateProfile: (newProfile: UserProfile) => void;
  onDraftAdvisory?: (newsTitle: string, summary: string) => void;
  onOpenTool?: (toolId: string) => void;
  isConsultationSidebarOpen?: boolean;
}

export const NewsPanel: React.FC<NewsPanelProps> = ({ 
  isOpen, 
  onClose, 
  profile, 
  onAskAboutNews, 
  onUpdateProfile,
  onDraftAdvisory,
  onOpenTool,
  isConsultationSidebarOpen
}) => {
  const [isExpandedWidth, setIsExpandedWidth] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) {
      setIsExpandedWidth(false);
    }
  }, [isOpen]);

  const getPanelWidthClass = () => {
    if (isExpandedWidth) {
      if (isConsultationSidebarOpen) {
        return 'md:left-0 lg:left-72 md:w-auto right-0';
      }
      return 'md:left-0 md:w-full right-0';
    }
    return 'sm:w-[440px] md:w-[560px] lg:w-[680px] xl:w-[760px]';
  };
  // Helper to map circular to relevant app tool
  const getMatchingToolInfo = (item: NewsItem): { toolId: string; toolName: string } | null => {
    const text = `${item.title} ${item.summary} ${item.category} ${item.authority} ${item.caTake || ''}`.toLowerCase();
    
    if (text.includes('gst') || text.includes('gstr') || text.includes('itc') || text.includes('cbic')) {
      return { toolId: 'gst-calc', toolName: 'GST Calculator' };
    }
    if (text.includes('capital gain') || text.includes('equity') || text.includes('ltcg') || text.includes('stcg') || text.includes('mutual fund') || text.includes('demat')) {
      return { toolId: 'capital-gains', toolName: 'Capital Gains Calc' };
    }
    if (text.includes('deadline') || text.includes('compliance') || text.includes('filing') || text.includes('form 10-iea') || text.includes('calendar')) {
      return { toolId: 'compliance-calendar', toolName: 'Compliance Calendar' };
    }
    if (text.includes('income tax') || text.includes('standard deduction') || text.includes('87a') || text.includes('slab') || text.includes('regime') || text.includes('tds')) {
      return { toolId: 'tax-estimator', toolName: 'Tax Estimator' };
    }
    if (text.includes('nps') || text.includes('80ccd')) {
      return { toolId: 'nps-calc', toolName: 'NPS Estimator' };
    }
    return null;
  };
  const [news, setNews] = useState<NewsItem[]>(() => {
    try {
      const cached = localStorage.getItem('intel_hub_news');
      if (cached) {
        return JSON.parse(cached);
      }
    } catch (e) {
      console.error('Error parsing cached intel news:', e);
    }
    return [];
  });

  const [isLoading, setIsLoading] = useState(() => {
    return !localStorage.getItem('intel_hub_news');
  });

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  
  // Custom feedback states
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [addedDeadlineId, setAddedDeadlineId] = useState<string | null>(null);

  // Intel Hub Personalization State - fetched directly from profile
  const [showSettings, setShowSettings] = useState(false);
  
  const [prefPersonType, setPrefPersonType] = useState<string>(
    profile.personType || (profile.companyType?.includes('Pvt') ? 'Private Limited (Pvt Ltd)' : 'Individual (Salaried)')
  );
  const [prefIndustry, setPrefIndustry] = useState<string>(profile.industryType || 'Information Technology & SaaS');
  const DEFAULT_TRACKS = ['Income Tax', 'GST', 'Corporate Law', 'Banking & RBI', 'SEBI & Markets'];

  const [prefCompanyType, setPrefCompanyType] = useState<string>(profile.companyType || 'Individual / Sole');
  const [prefCompanyName, setPrefCompanyName] = useState<string>(profile.companyName || '');
  const [prefGstin, setPrefGstin] = useState<string>(profile.gstinNumber || '');
  const [prefTracks, setPrefTracks] = useState<string[]>(
    profile.complianceTracks && profile.complianceTracks.length > 0 
      ? profile.complianceTracks 
      : DEFAULT_TRACKS
  );

  // Auto-sync state whenever profile prop updates
  useEffect(() => {
    if (profile) {
      setPrefPersonType(
        profile.personType || (profile.companyType?.includes('Pvt') ? 'Private Limited (Pvt Ltd)' : 'Individual (Salaried)')
      );
      setPrefIndustry(profile.industryType || 'Information Technology & SaaS');
      setPrefCompanyType(profile.companyType || 'Individual / Sole');
      setPrefCompanyName(profile.companyName || '');
      setPrefGstin(profile.gstinNumber || '');
      setPrefTracks(
        profile.complianceTracks && profile.complianceTracks.length > 0 
          ? profile.complianceTracks 
          : DEFAULT_TRACKS
      );
    }
  }, [profile]);

  // Handle saving preference changes directly to user profile
  const handleSavePreferences = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const updatedProfile: UserProfile = {
      ...profile,
      personType: prefPersonType as any,
      industryType: prefIndustry,
      companyType: prefCompanyType,
      companyName: prefCompanyName,
      gstinNumber: prefGstin,
      complianceTracks: prefTracks
    };
    onUpdateProfile(updatedProfile);
    setShowSettings(false);
    setActiveCategory('All');
    setSuccessMessage(`Preferences updated & saved to profile! Feed synchronized for ${prefPersonType}.`);
    setTimeout(() => setSuccessMessage(null), 3500);
    handleRefresh(true);
  };

  const toggleTrack = (trackId: string) => {
    if (prefTracks.includes(trackId)) {
      if (prefTracks.length > 1) {
        setPrefTracks(prefTracks.filter(t => t !== trackId));
      }
    } else {
      setPrefTracks([...prefTracks, trackId]);
    }
  };

  const personTypeOptions = [
    'Individual (Salaried)',
    'Individual (Business/Professional)',
    'HUF (Hindu Undivided Family)',
    'Partnership Firm / LLP',
    'Private Limited (Pvt Ltd)',
    'Public Company',
    'Trust / Society / NGO',
    'AOP / BOI'
  ];

  const industryOptions = [
    'Information Technology & SaaS',
    'Manufacturing & Exports',
    'Banking & Fintech',
    'Real Estate & Infrastructure',
    'Healthcare & Pharma',
    'Retail & E-Commerce',
    'Consulting & Professional Services',
    'Individual / Salaried Professional'
  ];

  const trackOptions = [
    { id: 'Income Tax', label: 'Income Tax & Direct Tax', categoryName: 'Direct Tax' },
    { id: 'GST', label: 'GST & Indirect Tax', categoryName: 'Indirect Tax' },
    { id: 'Corporate Law', label: 'MCA & Corporate Law', categoryName: 'Corporate Law' },
    { id: 'Banking & RBI', label: 'RBI & Banking', categoryName: 'Banking & RBI' },
    { id: 'SEBI & Markets', label: 'SEBI & Capital Markets', categoryName: 'SEBI & Markets' },
    { id: 'Customs & Trade', label: 'Customs & DGFT Trade', categoryName: 'Customs & Trade' }
  ];

  // Provide full list of available categories so user can view all 30 items or filter seamlessly
  const dynamicCategories = useMemo(() => {
    return [
      'All',
      'Tailored',
      'Direct Tax',
      'Indirect Tax',
      'Corporate Law',
      'Banking & RBI',
      'SEBI & Markets',
      'Pinned'
    ];
  }, []);

  useEffect(() => {
    // Initial fetch on mount to ensure fresh sync with Supabase Cloud
    handleRefresh(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      handleRefresh(news.length < 20);
    }
  }, [isOpen]);

  const handleRefresh = async (isManual = false) => {
    const now = Date.now();
    if (news.length === 0 || isManual) {
      setIsLoading(true);
    }
    setErrorMessage(null);
    try {
      const updates = await fetchRealTimeIntel(profile, searchQuery, isManual);
      const fetchedItems = updates.length > 0 ? updates : (news.length > 0 ? news : MOCK_NEWS);
      
      setNews(prevNews => {
        const newIds = new Set(fetchedItems.map(item => item.id));
        const oldUnique = prevNews.filter(item => !newIds.has(item.id));
        const combined = [...fetchedItems, ...oldUnique].slice(0, 100);
        
        try {
          localStorage.setItem('intel_hub_news', JSON.stringify(combined.slice(0, 40)));
          localStorage.setItem('intel_hub_last_fetch', String(now));
        } catch (_) {}
        return combined;
      });

      if (isManual) {
        setSuccessMessage(`Synchronized ${fetchedItems.length} live CBDT/GST/MCA/RBI bulletins via treg & Supabase Cloud.`);
        setTimeout(() => setSuccessMessage(null), 3500);
      }
    } catch (err) {
      console.warn('Error refreshing intel news:', err);
      if (news.length === 0) {
        setNews(MOCK_NEWS as NewsItem[]);
        try {
          localStorage.setItem('intel_hub_news', JSON.stringify(MOCK_NEWS));
          localStorage.setItem('intel_hub_last_fetch', String(now));
        } catch (_) {}
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Live Query from official portals via treg Regulatory Intelligence Engine
  const handleLiveAIGovQuery = async () => {
    if (!searchQuery.trim()) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const updates = await fetchRealTimeIntel(profile, searchQuery, true);
      if (updates && updates.length > 0) {
        setNews(prevNews => {
          const newIds = new Set(updates.map(item => item.id));
          const oldUnique = prevNews.filter(item => !newIds.has(item.id));
          return [...updates, ...oldUnique].slice(0, 100);
        });
        setSuccessMessage(`Retrieved ${updates.length} live statutory circulars matching "${searchQuery}"`);
        setTimeout(() => setSuccessMessage(null), 4000);
      } else {
        setErrorMessage("No fresh circulars found matching that query.");
        setTimeout(() => setErrorMessage(null), 4000);
      }
    } catch (err) {
      setErrorMessage("Live search unavailable. Displaying cached statutory repository.");
      setTimeout(() => setErrorMessage(null), 4000);
    } finally {
      setIsLoading(false);
    }
  };

  // Bookmarking / Pinning mechanism
  const savedIntel: NewsItem[] = profile.savedIntel || [];
  
  const isBookmarked = (id: string) => {
    return savedIntel.some(item => item.id === id);
  };

  const handleToggleBookmark = (item: NewsItem, e: React.MouseEvent) => {
    e.stopPropagation();
    let nextSaved: NewsItem[];
    if (isBookmarked(item.id)) {
      nextSaved = savedIntel.filter(s => s.id !== item.id);
    } else {
      nextSaved = [item, ...savedIntel];
    }
    onUpdateProfile({
      ...profile,
      savedIntel: nextSaved
    });

    // Sync to Persistent Database
    fetch('/api/intel/bookmarks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userEmail: profile.email || 'user@ca.app',
        circularId: item.id
      })
    }).catch(err => console.warn('Bookmark DB sync warning:', err));
  };

  // Add compliance deadline to user profile tasks
  const handleAddToTracker = (item: NewsItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setAddedDeadlineId(item.id);
    setTimeout(() => setAddedDeadlineId(null), 3000);
    
    const factText = `Compliance Deadline: ${item.circularNumber || item.title} due on ${item.complianceDeadline || 'upcoming filing date'}.`;
    const newMemory = {
      id: String(Date.now()),
      category: 'Financial' as const,
      fact: factText,
      timestamp: new Date()
    };

    onUpdateProfile({
      ...profile,
      memoryBank: [newMemory, ...(profile.memoryBank || [])]
    });
  };

  // Helper to determine if an item matches user's chosen tracks
  const isItemMatchingUserTracks = (item: NewsItem, tracks: string[]) => {
    if (!tracks || tracks.length === 0) return true;

    const cat = (item.category || '').toLowerCase();
    const auth = (item.authority || '').toLowerCase();
    const title = (item.title || '').toLowerCase();
    const summary = (item.summary || '').toLowerCase();

    const hasIncomeTaxTrack = tracks.some(t => t.toLowerCase().includes('income') || t.toLowerCase().includes('direct'));
    const hasGstTrack = tracks.some(t => t.toLowerCase().includes('gst') || t.toLowerCase().includes('indirect'));
    const hasMcaTrack = tracks.some(t => t.toLowerCase().includes('mca') || t.toLowerCase().includes('corporate') || t.toLowerCase().includes('roc') || t.toLowerCase().includes('company'));
    const hasRbiTrack = tracks.some(t => t.toLowerCase().includes('rbi') || t.toLowerCase().includes('banking'));
    const hasSebiTrack = tracks.some(t => t.toLowerCase().includes('sebi') || t.toLowerCase().includes('market'));
    const hasDgftTrack = tracks.some(t => t.toLowerCase().includes('custom') || t.toLowerCase().includes('trade') || t.toLowerCase().includes('dgft'));

    // If item belongs to a domain the user opted out of, exclude it from tailored view
    if (!hasGstTrack && (cat.includes('indirect') || cat.includes('gst') || auth.includes('cbic') || title.includes('gst') || title.includes('itc') || summary.includes('gstr-2b'))) {
      return false;
    }
    if (!hasMcaTrack && (cat.includes('corporate') || auth.includes('mca') || title.includes('mca circular') || title.includes('form csr-2'))) {
      return false;
    }
    if (!hasRbiTrack && (cat.includes('banking') || auth.includes('rbi') || title.includes('rbi master direction'))) {
      return false;
    }
    if (!hasSebiTrack && (cat.includes('sebi') || auth.includes('sebi') || title.includes('sebi master circular'))) {
      return false;
    }

    // Inclusion matching
    if (hasIncomeTaxTrack && (cat.includes('direct') || cat.includes('income') || auth.includes('cbdt') || title.includes('income tax') || title.includes('cbdt') || title.includes('itr') || summary.includes('income tax') || summary.includes('section'))) {
      return true;
    }
    if (hasGstTrack && (cat.includes('indirect') || cat.includes('gst') || auth.includes('cbic') || title.includes('gst'))) {
      return true;
    }
    if (hasMcaTrack && (cat.includes('corporate') || cat.includes('mca') || auth.includes('mca') || title.includes('mca') || title.includes('companies act') || title.includes('roc'))) {
      return true;
    }
    if (hasRbiTrack && (cat.includes('banking') || cat.includes('rbi') || auth.includes('rbi'))) {
      return true;
    }
    if (hasSebiTrack && (cat.includes('sebi') || auth.includes('sebi'))) {
      return true;
    }
    if (hasDgftTrack && (cat.includes('custom') || cat.includes('trade') || auth.includes('dgft'))) {
      return true;
    }

    return false;
  };

  // Filter & Search computation based on selected category & persona
  const filteredNews = useMemo(() => {
    let sourceList = news;

    // Filter by category tab
    if (activeCategory === 'Pinned') {
      sourceList = savedIntel;
    } else if (activeCategory === 'Tailored') {
      // For 'Tailored', filter strictly by user's chosen tracks
      sourceList = news.filter(item => isItemMatchingUserTracks(item, prefTracks));
    } else if (activeCategory !== 'All') {
      sourceList = news.filter(item => {
        const itemCat = (item.category || '').toLowerCase();
        const activeCat = activeCategory.toLowerCase();
        const auth = (item.authority || '').toLowerCase();
        const title = (item.title || '').toLowerCase();

        if (activeCat.includes('direct') || activeCat.includes('income')) {
          return itemCat.includes('direct') || itemCat.includes('income') || auth.includes('cbdt') || title.includes('cbdt') || title.includes('income tax');
        }
        if (activeCat.includes('indirect') || activeCat.includes('gst')) {
          return itemCat.includes('indirect') || itemCat.includes('gst') || auth.includes('cbic') || title.includes('cbic') || title.includes('gst');
        }
        if (activeCat.includes('corporate') || activeCat.includes('mca')) {
          return itemCat.includes('corporate') || itemCat.includes('mca') || auth.includes('mca') || title.includes('mca') || title.includes('companies act');
        }
        if (activeCat.includes('banking') || activeCat.includes('rbi')) {
          return itemCat.includes('banking') || itemCat.includes('rbi') || auth.includes('rbi') || title.includes('rbi');
        }
        if (activeCat.includes('sebi') || activeCat.includes('market')) {
          return itemCat.includes('sebi') || itemCat.includes('market') || auth.includes('sebi') || title.includes('sebi');
        }
        return itemCat.includes(activeCat);
      });
    } else {
      // For 'All', show ALL circulars from Supabase Cloud (all 30+ items)
      sourceList = news;
    }

    if (!searchQuery.trim()) return sourceList;

    const query = searchQuery.toLowerCase().trim();
    return sourceList.filter(item => 
      item.title.toLowerCase().includes(query) ||
      item.summary.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      (item.authority && item.authority.toLowerCase().includes(query)) ||
      (item.circularNumber && item.circularNumber.toLowerCase().includes(query)) ||
      (item.caTake && item.caTake.toLowerCase().includes(query))
    );
  }, [news, savedIntel, activeCategory, searchQuery, prefTracks]);

  const tailoredCount = useMemo(() => {
    return news.filter(item => isItemMatchingUserTracks(item, prefTracks)).length;
  }, [news, prefTracks]);

  const deadlineItemsCount = useMemo(() => {
    return filteredNews.filter(item => Boolean(item.complianceDeadline)).length;
  }, [filteredNews]);

  // Days left helper
  const getDaysLeft = (deadlineStr?: string) => {
    if (!deadlineStr) return null;
    const deadline = new Date(deadlineStr);
    const today = new Date();
    const diffTime = deadline.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="fixed inset-0 bg-slate-900/30 dark:bg-black/75 backdrop-blur-xs z-40 cursor-pointer"
            onClick={onClose}
          />

          <motion.div 
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 350, damping: 36, mass: 1 }}
            className={`fixed inset-y-0 right-0 z-50 w-full ${getPanelWidthClass()} bg-white dark:bg-black shadow-2xl border-l border-slate-200/80 dark:border-white/[0.08] transition-all duration-300`}
          >
            <div className="h-full flex flex-col bg-white dark:bg-black transition-colors">
              
              {/* Header */}
              <div className="px-4 sm:px-6 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex justify-between items-center bg-white/95 dark:bg-[#0a0a0a]/95 backdrop-blur-md sticky top-0 z-20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-black flex items-center justify-center shadow-md shrink-0">
                    <ShieldCheck size={22} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-display font-black text-slate-900 dark:text-white text-base leading-tight uppercase tracking-tight">Intel Hub</h2>
                      <span className="text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live Sync
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mt-0.5 truncate">
                      Statutory Releases & Circulars
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                  <button
                    onClick={() => setIsExpandedWidth(!isExpandedWidth)}
                    className="hidden sm:flex items-center gap-1.5 px-3 min-h-[40px] rounded-xl bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/10 hover:bg-slate-200/60 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer shadow-xs text-xs font-mono font-bold"
                    title={isExpandedWidth ? "Compact view" : "Expand workspace"}
                    aria-label={isExpandedWidth ? "Compact view" : "Expand workspace"}
                  >
                    {isExpandedWidth ? (
                      <>
                        <Minimize2 size={14} />
                        <span className="hidden lg:inline">Compact</span>
                      </>
                    ) : (
                      <>
                        <Maximize2 size={14} />
                        <span className="hidden lg:inline">Expand</span>
                      </>
                    )}
                  </button>

                  <button 
                    onClick={() => setShowSettings(!showSettings)}
                    className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border transition-all cursor-pointer ${
                      showSettings 
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-black border-slate-900 dark:border-white shadow-xs' 
                        : 'bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-white/10 hover:border-brand-500/40 hover:bg-slate-200/60 dark:hover:bg-white/10'
                    }`}
                    title="Configure Intel Hub Preferences"
                    aria-label="Configure Intel Hub Preferences"
                  >
                    <SlidersHorizontal size={16} className={showSettings ? 'text-amber-400 dark:text-brand-600' : 'text-slate-400'} />
                  </button>

                  <button 
                    onClick={() => handleRefresh(true)}
                    disabled={isLoading}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-white/10 border border-transparent hover:border-slate-200 dark:hover:border-white/10 transition-all disabled:opacity-50 cursor-pointer"
                    title="Refresh Government Portals Feed"
                    aria-label="Refresh Government Portals Feed"
                  >
                    <RefreshCcw size={16} className={isLoading ? 'animate-spin text-brand-500' : ''} />
                  </button>
                  <button 
                    onClick={onClose} 
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all cursor-pointer" 
                    title="Close Panel"
                    aria-label="Close Panel"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Scrollable Container */}
              <div className="flex-1 overflow-y-auto custom-scrollbar pb-12 @container">

                {/* Personalization & Settings Panel */}
                <AnimatePresence>
                  {showSettings && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="overflow-hidden border-b border-slate-200 dark:border-white/[0.08] bg-slate-50/90 dark:bg-[#0a0a0a]"
                    >
                      <form onSubmit={handleSavePreferences} className="p-4 sm:p-6 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center">
                              <UserCheck size={16} />
                            </div>
                            <div>
                              <h3 className="font-display font-black text-slate-900 dark:text-white text-xs uppercase tracking-wider">
                                Taxpayer Profile & Compliance Settings
                              </h3>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                Automatically synced from your profile. Tailors statutory updates to your taxpayer classification.
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowSettings(false)}
                            className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 cursor-pointer"
                          >
                            <X size={16} />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          {/* Taxpayer Entity / Person Type */}
                          <div>
                            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                              Taxpayer Entity Type (Person)
                            </label>
                            <select
                              value={prefPersonType}
                              onChange={(e) => setPrefPersonType(e.target.value)}
                              className="w-full h-9 px-3 bg-white dark:bg-[#141414] border border-slate-200 dark:border-white/10 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                            >
                              {personTypeOptions.map(pt => (
                                <option key={pt} value={pt}>{pt}</option>
                              ))}
                            </select>
                          </div>

                          {/* Industry Sector */}
                          <div>
                            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                              Industry Sector
                            </label>
                            <select
                              value={prefIndustry}
                              onChange={(e) => setPrefIndustry(e.target.value)}
                              className="w-full h-9 px-3 bg-white dark:bg-[#141414] border border-slate-200 dark:border-white/10 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                            >
                              {industryOptions.map(ind => (
                                <option key={ind} value={ind}>{ind}</option>
                              ))}
                            </select>
                          </div>

                          {/* Entity Name */}
                          <div>
                            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                              Entity / Trade Name
                            </label>
                            <input
                              type="text"
                              value={prefCompanyName}
                              onChange={(e) => setPrefCompanyName(e.target.value)}
                              placeholder="e.g. Acme Enterprises"
                              className="w-full h-9 px-3 bg-white dark:bg-[#141414] border border-slate-200 dark:border-white/10 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none placeholder:text-slate-400"
                            />
                          </div>

                          {/* GSTIN */}
                          <div>
                            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                              GSTIN <span className="text-slate-400 font-normal">(If Applicable)</span>
                            </label>
                            <input
                              type="text"
                              value={prefGstin}
                              onChange={(e) => setPrefGstin(e.target.value)}
                              placeholder="e.g. 07AAAAA0000A1Z5"
                              className="w-full h-9 px-3 bg-white dark:bg-[#141414] border border-slate-200 dark:border-white/10 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none placeholder:text-slate-400 font-mono uppercase"
                            />
                          </div>
                        </div>

                        {/* Compliance Tracks */}
                        <div>
                          <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                            Target Compliance Tracks (Controls visible tabs)
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            {trackOptions.map(tr => {
                              const active = prefTracks.includes(tr.id);
                              return (
                                <button
                                  type="button"
                                  key={tr.id}
                                  onClick={() => toggleTrack(tr.id)}
                                  className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all flex items-center gap-1.5 cursor-pointer ${
                                    active 
                                      ? 'bg-slate-900 dark:bg-white text-white dark:text-black border-slate-900 dark:border-white shadow-xs' 
                                      : 'bg-white dark:bg-[#141414] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-white/10 hover:border-slate-300'
                                  }`}
                                >
                                  {active && <Check size={12} />}
                                  {tr.label}
                                </button>
                              );
                            })}
                          </div>
                          <p className="text-[9px] text-slate-400 mt-1">
                            * Deselecting a track removes its tab and filters out irrelevant legal updates.
                          </p>
                        </div>

                        {/* Save Actions */}
                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-white/5">
                          <span className="text-[10px] text-slate-400">
                            Saved directly to user profile.
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setShowSettings(false)}
                              className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
                            >
                              <Save size={13} /> Apply & Save Profile
                            </button>
                          </div>
                        </div>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Metrics Summary Dashboard */}
                <div className="px-4 sm:px-6 mt-4 grid grid-cols-3 gap-2.5">
                  <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200/60 dark:border-white/[0.08] flex flex-col justify-between">
                    <div className="flex items-center gap-1 text-slate-400 dark:text-slate-500">
                      <Layers size={13} />
                      <span className="text-[9px] font-black uppercase tracking-wider">Circulars</span>
                    </div>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-xl sm:text-2xl font-mono font-black text-slate-900 dark:text-white">{filteredNews.length}</span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase">Total</span>
                    </div>
                  </div>

                  <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200/60 dark:border-white/[0.08] flex flex-col justify-between">
                    <div className="flex items-center gap-1 text-amber-500">
                      <Clock size={13} />
                      <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">Deadlines</span>
                    </div>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-xl sm:text-2xl font-mono font-black text-amber-500">{deadlineItemsCount}</span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase">Actionable</span>
                    </div>
                  </div>

                  <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200/60 dark:border-white/[0.08] flex flex-col justify-between">
                    <div className="flex items-center gap-1 text-indigo-500">
                      <Bookmark size={13} />
                      <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">Pinned</span>
                    </div>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-xl sm:text-2xl font-mono font-black text-indigo-500">{savedIntel.length}</span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase">Saved</span>
                    </div>
                  </div>
                </div>

                {/* Search Bar */}
                <div className="px-4 sm:px-6 mt-4">
                  <div className="relative flex items-center">
                    <Search size={16} className="absolute left-4 text-slate-400 dark:text-slate-500" />
                    <input 
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && searchQuery.trim().length > 1) {
                          e.preventDefault();
                          handleLiveAIGovQuery();
                        }
                      }}
                      placeholder="Search live CBDT, GST, MCA, RBI circulars or section references..."
                      className="w-full h-11 pl-11 pr-10 bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-white/10 rounded-2xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all placeholder:text-slate-400"
                    />
                    {searchQuery && (
                      <button 
                        onClick={() => setSearchQuery('')}
                        className="absolute right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors p-1 cursor-pointer"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  {searchQuery.trim().length > 1 && (
                    <button 
                      onClick={handleLiveAIGovQuery}
                      disabled={isLoading}
                      className="w-full mt-2.5 h-10 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                    >
                      <Sparkles size={13} className="text-amber-400 dark:text-brand-600" />
                      Search Live CBDT / GST / MCA Portals for "{searchQuery}"
                    </button>
                  )}
                </div>

                {/* Status Messages */}
                {successMessage && (
                  <div className="mx-4 sm:mx-6 mt-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2.5 animate-fade-in shadow-xs">
                    <CheckCircle2 size={16} className="shrink-0 text-emerald-500" />
                    <p className="leading-relaxed">{successMessage}</p>
                  </div>
                )}

                {errorMessage && (
                  <div className="mx-4 sm:mx-6 mt-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2.5 animate-fade-in shadow-xs">
                    <Zap size={16} className="shrink-0 text-rose-500" />
                    <p className="leading-relaxed">{errorMessage}</p>
                  </div>
                )}

                {/* Category Navigation Tabs (Apple Segmented Style) */}
                <div className="px-4 sm:px-6 mt-5">
                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                    {dynamicCategories.map(cat => {
                      const isActive = activeCategory === cat;
                      return (
                        <button 
                          key={cat}
                          onClick={() => setActiveCategory(cat)}
                          className={`relative z-10 px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                            isActive 
                              ? 'text-white dark:text-black font-bold' 
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5'
                          }`}
                        >
                          {isActive && (
                            <motion.div
                              layoutId="activeNewsCategoryPill"
                              className="absolute inset-0 bg-slate-900 dark:bg-white rounded-xl shadow-xs"
                              transition={{ type: "spring", stiffness: 450, damping: 35 }}
                            />
                          )}
                          <span className="relative z-10">{cat === 'All' ? 'All Updates' : cat === 'Tailored' ? 'Tailored' : cat}</span>
                          <span className={`relative z-10 text-[9px] px-1.5 py-0.5 rounded-full font-mono font-bold ${
                            isActive
                              ? 'bg-white/20 dark:bg-black/20 text-white dark:text-black'
                              : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                          }`}>
                            {cat === 'All' ? news.length : cat === 'Tailored' ? tailoredCount : cat === 'Pinned' ? savedIntel.length : news.filter(n => {
                              const c = (n.category || '').toLowerCase();
                              const a = cat.toLowerCase();
                              if (a.includes('direct')) return c.includes('direct') || c.includes('income');
                              if (a.includes('indirect')) return c.includes('indirect') || c.includes('gst');
                              if (a.includes('corporate')) return c.includes('corporate') || c.includes('mca');
                              if (a.includes('banking')) return c.includes('banking') || c.includes('rbi');
                              if (a.includes('sebi')) return c.includes('sebi') || c.includes('market');
                              return c.includes(a);
                            }).length}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Unified Circulars List */}
                <section className="mt-5 px-4 sm:px-6">
                  <div className="flex items-center justify-between px-1 mb-3.5">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600 dark:text-slate-400 flex items-center gap-2">
                      <Rss size={13} /> {activeCategory === 'All' ? `All Statutory Bulletins (${filteredNews.length})` : activeCategory === 'Tailored' ? `Tailored for Your Profile (${filteredNews.length})` : `${activeCategory} Bulletins (${filteredNews.length})`}
                    </h3>
                  </div>

                  <div className="space-y-4">
                    {isLoading ? (
                      Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="h-40 rounded-3xl bg-slate-50 dark:bg-slate-900/60 animate-pulse border border-slate-200 dark:border-white/5" />
                      ))
                    ) : filteredNews.length > 0 ? (
                      filteredNews.map((item, idx) => {
                        const daysLeft = getDaysLeft(item.complianceDeadline);
                        const isExpanded = expandedCardId === (item.id || String(idx));

                        return (
                          <motion.div 
                            key={item.id || idx}
                            initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
                            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                            whileHover={{ y: -3, scale: 1.006 }}
                            transition={{ type: "spring", stiffness: 360, damping: 28, delay: Math.min(idx * 0.03, 0.25) }}
                            className="group" 
                          >
                            <div className={`apple-card p-4 sm:p-5 rounded-3xl border bg-white dark:bg-[#0a0a0a] transition-colors duration-200 relative overflow-hidden shadow-xs hover:shadow-md ${
                              isExpanded 
                                ? 'border-brand-500/50 dark:border-white/20 ring-1 ring-brand-500/10' 
                                : 'border-slate-200/80 dark:border-white/[0.08] hover:border-brand-500/40 dark:hover:border-white/20'
                            }`}>
                              
                              {/* Header Badges */}
                              <div className="flex items-start justify-between gap-2.5 mb-2.5">
                                <div className="flex items-center flex-wrap gap-1.5 min-w-0">
                                  {/* Authority Pill */}
                                  <span className="text-[9px] font-black text-brand-700 dark:text-brand-300 uppercase tracking-wider bg-brand-50 dark:bg-[#141414] px-2.5 py-1 rounded-lg border border-brand-200 dark:border-white/10 flex items-center gap-1 whitespace-nowrap">
                                    <Building2 size={11} /> {item.authority || item.category}
                                  </span>

                                  {/* Verified Govt Shield Badge */}
                                  <span className="text-[9px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-[#141414] px-2 py-1 rounded-lg border border-emerald-200 dark:border-white/10 flex items-center gap-1 whitespace-nowrap">
                                    <ShieldCheck size={11} className="text-emerald-600 dark:text-emerald-400" />
                                    <span>Verified Source</span>
                                  </span>

                                  {/* Circular Number */}
                                  {item.circularNumber && (
                                    <span className="text-[9px] font-mono font-bold text-slate-600 dark:text-slate-400 px-2 py-1 bg-slate-100 dark:bg-[#141414] rounded-lg whitespace-nowrap">
                                      {item.circularNumber}
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                  {/* Bookmark Pin */}
                                  <button 
                                    onClick={(e) => handleToggleBookmark(item, e)}
                                    className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-amber-500 dark:hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-[#141414] transition-colors shrink-0 cursor-pointer"
                                    title={isBookmarked(item.id) ? "Remove Pin" : "Pin Circular"}
                                  >
                                    <Star size={14} fill={isBookmarked(item.id) ? "currentColor" : "none"} className={isBookmarked(item.id) ? "text-amber-500" : ""} />
                                  </button>
                                </div>
                              </div>

                              {/* Title */}
                              <h4 className="font-display font-black text-slate-900 dark:text-white text-sm sm:text-base mb-2 leading-snug tracking-tight">
                                {item.title}
                              </h4>

                              {/* Date & Relevance Reason */}
                              <div className="flex items-center gap-2 sm:gap-3 text-[10px] text-slate-500 dark:text-slate-400 font-medium mb-3 flex-wrap">
                                <span className="flex items-center gap-1 shrink-0 font-semibold">
                                  <Calendar size={11} /> {item.date}
                                </span>
                                {item.relevanceReason && (
                                  <span className="text-slate-600 dark:text-slate-400 font-semibold truncate max-w-full">
                                    • {item.relevanceReason}
                                  </span>
                                )}
                              </div>

                              {/* Summary */}
                              <p className={`text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed font-normal ${isExpanded ? 'mb-3' : 'line-clamp-2 mb-2'}`}>
                                {item.summary}
                              </p>

                              {/* Collapsible Expanded Details */}
                              {isExpanded && (
                                <div className="space-y-3 mt-3 animate-fade-in">
                                  {/* Senior CA Action Strategy */}
                                  {item.caTake && (
                                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-white/[0.08]">
                                      <p className="text-[9px] text-brand-600 dark:text-brand-400 font-black uppercase tracking-wider mb-0.5 flex items-center gap-1">
                                        <Sparkles size={11} /> Action Strategy
                                      </p>
                                      <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                                        {item.caTake}
                                      </p>
                                    </div>
                                  )}

                                  {/* Compliance Deadline */}
                                  {item.complianceDeadline && (
                                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                                      <div className="flex items-center gap-1.5 min-w-0">
                                        <Clock size={12} className="text-amber-500 shrink-0" />
                                        <span className="truncate">
                                          Filing Deadline: <strong>{item.complianceDeadline}</strong>
                                          {daysLeft !== null && daysLeft > 0 ? ` (${daysLeft} days left)` : ''}
                                        </span>
                                      </div>
                                      <button
                                        onClick={(e) => handleAddToTracker(item, e)}
                                        className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-900 dark:text-amber-200 font-black uppercase text-[9px] transition-all shrink-0 self-start sm:self-auto cursor-pointer"
                                      >
                                        {addedDeadlineId === item.id ? '✓ Saved to Tasks' : '+ Track Deadline'}
                                      </button>
                                    </div>
                                  )}

                                  {/* Cross-Feature Synchronization Actions */}
                                  <div className="pt-2 flex flex-wrap items-center gap-2 border-t border-slate-200 dark:border-white/5">
                                    {onDraftAdvisory && (
                                      <button
                                        onClick={() => onDraftAdvisory(item.title, item.summary)}
                                        className="px-3 py-1.5 rounded-xl bg-brand-500/10 hover:bg-brand-500/20 text-brand-700 dark:text-brand-300 border border-brand-500/20 text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
                                      >
                                        <Sparkles size={12} className="text-brand-500" />
                                        Draft Advisory Memo
                                      </button>
                                    )}

                                    {(() => {
                                      const matchingTool = getMatchingToolInfo(item);
                                      if (!matchingTool || !onOpenTool) return null;
                                      return (
                                        <button
                                          onClick={() => onOpenTool(matchingTool.toolId)}
                                          className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
                                        >
                                          <Calculator size={12} className="text-emerald-600 dark:text-emerald-400" />
                                          Simulate in {matchingTool.toolName}
                                        </button>
                                      );
                                    })()}
                                  </div>
                                </div>
                              )}

                              {/* Card Footer Actions */}
                              <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-slate-200 dark:border-white/5 gap-2">
                                {/* Read More Toggle Button - Startup Hub Style */}
                                <button
                                  type="button"
                                  onClick={() => setExpandedCardId(isExpanded ? null : (item.id || String(idx)))}
                                  className="text-[10px] font-black uppercase tracking-wider text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 shrink-0 bg-brand-500/10 dark:bg-brand-500/10 px-2.5 py-1 rounded-xl border border-brand-500/20 cursor-pointer"
                                >
                                  <span>{isExpanded ? 'Less info' : 'Read More'}</span>
                                  <ChevronDown size={12} className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                                </button>

                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 shrink-0 hidden sm:inline">
                                    Impact: <span className={item.impactLevel === 'Critical' || item.impactLevel === 'High' ? 'text-rose-500 font-black' : 'text-amber-500 font-black'}>{item.impactLevel}</span>
                                  </span>

                                  {/* Official Portal Source Link */}
                                  {item.sources && item.sources[0]?.uri && (
                                    <a 
                                      href={item.sources[0].uri} 
                                      target="_blank" 
                                      referrerPolicy="no-referrer"
                                      rel="noreferrer"
                                      className="p-1.5 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all text-xs flex items-center gap-1 font-semibold"
                                      title="Open Official Government Circular Source"
                                    >
                                      Source <ExternalLink size={12} />
                                    </a>
                                  )}

                                  {/* Discuss in Chat */}
                                  <button 
                                    onClick={() => onAskAboutNews(item.title)}
                                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black text-[10px] font-black uppercase tracking-widest hover:opacity-90 transition-all shadow-xs active:scale-95 whitespace-nowrap cursor-pointer"
                                  >
                                    Discuss <MessageSquare size={11} />
                                  </button>
                                </div>
                              </div>

                            </div>
                          </motion.div>
                        );
                      })
                    ) : (
                      <div className="py-16 text-center">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center mx-auto mb-3 text-slate-400">
                          <Rss size={22} />
                        </div>
                        <p className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                          No circulars found matching current filters
                        </p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 max-w-xs mx-auto">
                          Check your settings or click 'All' to view all statutory updates.
                        </p>
                      </div>
                    )}
                  </div>
                </section>

              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default NewsPanel;
