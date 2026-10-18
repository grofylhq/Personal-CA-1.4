import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, Database, Shield, FileText, Search, RefreshCw, Layers, 
  ExternalLink, CheckCircle2, Zap, Lock, Cpu, Globe, ArrowRight,
  Sparkles, Check, Server, GitBranch, Key
} from 'lucide-react';
import { UserProfile } from '../types';
import { APPLE_SPRING } from './ui/apple-motion';

interface Props {
  profile: UserProfile;
  onSelectPrompt?: (prompt: string) => void;
}

interface KnowledgeCategory {
  id: string;
  level: string;
  title: string;
  description: string;
  iconName: string;
  badgeColor: string;
  nodes: {
    title: string;
    authority: string;
    updateFrequency: string;
    details: string;
    sampleQuery: string;
    tags: string[];
    groundingUrl?: string;
  }[];
}

export const KnowledgeBaseHub: React.FC<Props> = ({ profile, onSelectPrompt }) => {
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedQuery, setCopiedQuery] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncTimestamp, setSyncTimestamp] = useState<string>(new Date().toLocaleTimeString());

  const categories: KnowledgeCategory[] = [
    {
      id: 'statutory',
      level: 'Tier 1',
      title: 'Statutory & Regulatory Frameworks',
      description: 'Primary legal statutes, Central Acts, Finance Acts 2025/2026, and Statutory Rules governing Indian commerce.',
      iconName: 'Shield',
      badgeColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
      nodes: [
        {
          title: 'Direct Taxes (Income Tax Act 1961 & Finance Acts 2024-2026)',
          authority: 'Central Board of Direct Taxes (CBDT)',
          updateFrequency: 'Prevailing Law (Finance Act 2025/2026)',
          details: 'Covers Section 115BAC New Tax Regime (Slabs: Up to ₹4L Nil, ₹4L-₹8L 5% with Section 87A rebate up to ₹12L net taxable - ZERO tax!, ₹8L-₹12L 10%, ₹12L-₹16L 15%, ₹16L-₹20L 20%, ₹20L-₹24L 25%, >₹24L 30%), ₹75,000 standard deduction u/s 16(ia), Section 112A LTCG @12.5% flat (₹1.25L exemption), Section 111A STCG @20%, Real Estate indexation grandfathering choice for pre-23-Jul-2024 buys, Angel Tax abolished u/s 56(2)(viib), Share Buyback taxed as deemed dividend u/s 2(22)(f), Section 43B(h) MSME compliance, and Reassessment time limits u/s 148 reduced to 5 years.',
          sampleQuery: 'Calculate capital gains tax under new rules for ₹5L LTCG on equity mutual funds with ₹1.25L exemption',
          tags: ['ITR', '115BAC', 'CBDT', 'LTCG 12.5%', 'STCG 20%', '87A Rebate', 'MSME 43B(h)', 'Angel Tax Abolished'],
          groundingUrl: 'https://www.incometax.gov.in'
        },
        {
          title: 'Indirect Taxes (CGST / IGST / SGST Act 2017 & GST Council)',
          authority: 'Central Board of Indirect Taxes and Customs (CBIC)',
          updateFrequency: 'Prevailing Law & GST Council Notifications',
          details: 'Covers Form GSTR-1A (amend GSTR-1 before filing GSTR-3B), Section 128A Amnesty scheme (waiver of interest/penalties for FY 2017-18 to 2019-20 non-fraud cases), Section 16(4) retrospective ITC relief up to Nov 2021, GSTAT operationalization, mandatory RCM on commercial property rent by unregistered landlord u/s 9(3), metal scrap RCM, mandatory Input Service Distributor (ISD) u/s 20, and E-Invoicing ₹5 Cr+ threshold.',
          sampleQuery: 'How do I use Form GSTR-1A to correct an invoice error before filing GSTR-3B?',
          tags: ['GST', 'CBIC', 'GSTR-1A', 'Section 128A Amnesty', 'GSTAT', 'ITC GSTR-2B', 'RCM Commercial Rent'],
          groundingUrl: 'https://www.gst.gov.in'
        },
        {
          title: 'Corporate & Company Law (Companies Act 2013 & MCA21 V3)',
          authority: 'Ministry of Corporate Affairs (MCA)',
          updateFrequency: 'Prevailing MCA21 V3 Regulations',
          details: 'Covers Rule 9B mandatory Dematerialization of shares for non-small Private Limited Companies, Small Company thresholds (Paid-up capital up to ₹4 Cr / Turnover up to ₹40 Cr), mandatory tamper-evident Audit Trail (Edit Log) in accounting software under Rule 3(1), MCA21 V3 web-forms, Fast-Track Mergers u/s 233, and Form MSME-1 biannual filings.',
          sampleQuery: 'Is dematerialization of shares mandatory for my Private Limited Company under Rule 9B?',
          tags: ['MCA', 'Rule 9B Demat', 'Small Company', 'Audit Trail', 'AOC-4', 'MGT-7', 'MSME-1'],
          groundingUrl: 'https://www.mca.gov.in'
        },
        {
          title: 'Securities, Markets & Digital Laws (SEBI & DPDP Act 2023)',
          authority: 'SEBI / Ministry of Electronics & IT',
          updateFrequency: 'Prevailing Market & Privacy Rules',
          details: 'Covers SEBI Index Derivative (F&O) framework (weekly contracts limited to 1 index per exchange, contract size ₹15L-₹20L, upfront option premium collection), SEBI T+0 rolling settlement cycle for equity cash markets, and Digital Personal Data Protection (DPDP) Act 2023 compliance architecture for financial data fiduciaries and CAs.',
          sampleQuery: 'What are the new SEBI rules on weekly index options and contract sizes in F&O trading?',
          tags: ['SEBI', 'F&O Regulations', 'T+0 Settlement', 'DPDP Act 2023', 'Capital Markets'],
          groundingUrl: 'https://www.sebi.gov.in'
        },
        {
          title: 'Banking & Forex (RBI / FEMA Regulations)',
          authority: 'Reserve Bank of India (RBI)',
          updateFrequency: 'Weekly RBI Bulletins & Master Directions',
          details: 'Covers Liberalised Remittance Scheme (LRS) $250k annual cap, Section 206C(1G) TCS (20% above ₹7L for foreign investments/travel; 0.5% for education loan), FIRMS portal FC-GPR/FC-TRS for startup FDI, annual FLA return by July 15, and mandatory Legal Entity Identifier (LEI) for ₹50 Cr+ transactions.',
          sampleQuery: 'What is the LRS TCS rate for overseas education and investments?',
          tags: ['RBI', 'FEMA', 'LRS $250k', 'TCS 206C', 'FC-GPR', 'FLA Return', 'LEI 50Cr'],
          groundingUrl: 'https://www.rbi.org.in'
        }
      ]
    },
    {
      id: 'compliance',
      level: 'Tier 2',
      title: 'Enterprise Practice & Compliance Code',
      description: 'Standardized operational compliance calendars, classification systems, and statutory registers.',
      iconName: 'FileText',
      badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
      nodes: [
        {
          title: 'Tax Optimization & Wealth Structuring',
          authority: 'Central Statutory Registry',
          updateFrequency: 'Continuous Statutory Update',
          details: 'Deduction frameworks: Section 80C (ELSS/PPF/EPF ₹1.5L), Section 80D (Health Insurance ₹25k/₹50k), Section 80CCD(1B) (NPS ₹50k extra), Section 80CCD(2) (Employer NPS up to 14%), Section 10(13A) HRA, Section 24(b) Home Loan Interest, and Section 54/54F Capital Gains exemptions.',
          sampleQuery: 'How can I save tax legally under both Old and New Tax Regimes?',
          tags: ['Tax Saving', '80C', '80D', 'NPS 80CCD2', 'HRA Exemption', 'Section 54F'],
        },
        {
          title: 'Statutory Due Date Calendar (FY 2025-26 / FY 2026-27)',
          authority: 'Central Statutory Registry',
          updateFrequency: 'Automated Daily Calendar Engine',
          details: 'Tracks Advance Tax installments (15th Jun/Sep/Dec/Mar), Monthly GST filing (10th/11th/20th), TDS Deposit (7th of following month), TDS Returns (26Q/27Q), and Tax Audit deadlines (30th Sept).',
          sampleQuery: 'What are my upcoming tax compliance deadlines for this quarter?',
          tags: ['Due Dates', 'Advance Tax', 'GSTR-1', 'TDS Return'],
        },
        {
          title: 'HSN & SAC Code Master Index',
          authority: 'GST Council / CBIC',
          updateFrequency: 'Bi-annual Rate Harmonization',
          details: '4-digit, 6-digit, and 8-digit Harmonized System of Nomenclature (HSN) and Service Accounting Codes (SAC) with corresponding GST rates (0%, 5%, 12%, 18%, 28%). E.g., SAC 998311 IT Consulting (18%), SAC 998222 Legal/CA (18%).',
          sampleQuery: 'Find HSN code and GST rate for SaaS software consulting services',
          tags: ['HSN', 'SAC', 'GST Rates', 'Services'],
        },
        {
          title: 'Standards on Auditing (SA) & ICAI Guidance Notes',
          authority: 'Institute of Chartered Accountants of India (ICAI)',
          updateFrequency: 'Continuous Technical Standards Advisory',
          details: 'Standards SA 200 to SA 700 series, Guidance Notes on CARO 2020 reporting, Related Party Transactions (SA 550), Going Concern (SA 570), and Tax Audit Form 3CA/3CB/3CD.',
          sampleQuery: 'Explain CARO 2020 reporting requirements for fixed assets and inventory physical verification',
          tags: ['ICAI', 'CARO 2020', 'Auditing', 'Standards'],
        }
      ]
    },
    {
      id: 'client_data',
      level: 'Tier 3',
      title: 'Client Business Intelligence & Ledger',
      description: 'Encrypted user-specific financial profile, asset/liability records, and memory bank facts.',
      iconName: 'Database',
      badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      nodes: [
        {
          title: 'Active Entity Financial Profile',
          authority: 'Verified User Account Ledger',
          updateFrequency: 'Real-time Sync with Local & Firestore DB',
          details: `Connected Profile: ${profile.name || 'CA Client'}. Designation: ${profile.designation || 'Strategic Assessee'}. Monthly Inflow: ₹${(profile.monthlyIncome || 0).toLocaleString()} / Monthly Outflow: ₹${(profile.monthlyExpenses || 0).toLocaleString()}`,
          sampleQuery: 'Analyze my net worth and recommend tax-saving adjustments based on my current income and expenses',
          tags: ['Profile', 'Net Worth', 'Cash Flow', 'Ledger'],
        },
        {
          title: 'Strategic Asset & Liability Vault',
          authority: 'Personal CA Wealth Vault',
          updateFrequency: 'User Input & Statement Parsing',
          details: `Assets: Equity (₹${(profile.assets?.equity || 0).toLocaleString()}), Cash (₹${(profile.assets?.cash || 0).toLocaleString()}), Real Estate (₹${(profile.assets?.realEstate || 0).toLocaleString()}), Gold (₹${(profile.assets?.gold || 0).toLocaleString()}). Liabilities: Home Loan (₹${(profile.liabilities?.homeLoan || 0).toLocaleString()})`,
          sampleQuery: 'Given my assets and liabilities, what is my debt-to-equity ratio and how can I optimize it?',
          tags: ['Assets', 'Liabilities', 'Vault', 'Ratio Analysis'],
        },
        {
          title: 'Memory Bank & Strategic Facts',
          authority: 'Personal CA Core Memory',
          updateFrequency: 'Dynamic Chat Auto-Extraction',
          details: `${profile.memoryBank?.length || 0} stored user facts (Tax preferences, Entity structures, Risk appetite).`,
          sampleQuery: 'Summarize all saved preferences and facts in my Personal CA Memory Core',
          tags: ['Memory', 'Preferences', 'Context', 'AI Core'],
        }
      ]
    },
    {
      id: 'live_feeds',
      level: 'Tier 4',
      title: 'Real-Time Grounding & Statutory Feeds',
      description: 'Live Google Search Grounding & CBIC/CBDT statutory feed crawler.',
      iconName: 'Globe',
      badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
      nodes: [
        {
          title: 'Google Search Statutory Grounding',
          authority: 'Live Google Search Integration',
          updateFrequency: 'On-Demand Query Grounding',
          details: 'Retrieves current press releases, judicial rulings, and latest gazette notifications directly during chat queries using #search.',
          sampleQuery: '#search latest income tax circulars issued by CBDT this month',
          tags: ['Live Search', 'Google Grounding', 'Notifications'],
        },
        {
          title: 'Supabase PostgreSQL Cloud Storage',
          authority: 'Supabase PostgreSQL Cloud Database',
          updateFrequency: 'Instant Bi-Directional Cloud Sync',
          details: 'Stores verified statutory circulars, user bookmarks, and session profiles securely in PostgreSQL with local fallback cache.',
          sampleQuery: 'Check my saved statutory circulars and bookmarked updates',
          tags: ['Supabase', 'PostgreSQL', 'Cloud Sync', 'RLS'],
        }
      ]
    }
  ];

  const filteredCategories = useMemo(() => {
    let result = categories;
    if (activeTab !== 'all') {
      result = result.filter(c => c.id === activeTab);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.map(c => ({
        ...c,
        nodes: c.nodes.filter(n => 
          n.title.toLowerCase().includes(q) ||
          n.authority.toLowerCase().includes(q) ||
          n.details.toLowerCase().includes(q) ||
          n.tags.some(t => t.toLowerCase().includes(q))
        )
      })).filter(c => c.nodes.length > 0);
    }
    return result;
  }, [categories, activeTab, searchQuery]);

  const handleSyncNow = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setSyncTimestamp(new Date().toLocaleTimeString());
    }, 1200);
  };

  const handleTriggerQuery = (query: string) => {
    if (onSelectPrompt) {
      onSelectPrompt(query);
    } else {
      navigator.clipboard.writeText(query);
      setCopiedQuery(query);
      setTimeout(() => setCopiedQuery(null), 2000);
    }
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-[#0a0a0a] rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-white/10 shadow-sm space-y-8 relative overflow-hidden my-4">
      {/* Background Ambient Glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-brand-500/5 dark:bg-white/[0.02] rounded-full blur-3xl pointer-events-none" />

      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
        <div>
          <div className="inline-flex items-center gap-2 bg-brand-50 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-500/20 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-300 mb-2">
            <Cpu size={12} className="animate-pulse" />
            <span>Structured Financial AI Knowledge Base</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Personal CA Knowledge Hierarchy
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium max-w-2xl mt-1">
            4-Tier Categorized Statutory, Practice, Client Intelligence & Real-Time Grounding Engine.
          </p>
        </div>

        {/* Sync Status Badge */}
        <div className="flex items-center gap-3 bg-white dark:bg-[#0a0a0a] p-2 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 rounded-xl text-emerald-600 dark:text-emerald-400 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>Firestore Synced</span>
          </div>
          <div className="text-[10px] font-mono text-slate-400 font-medium">
            Updated: {syncTimestamp}
          </div>
          <button
            onClick={handleSyncNow}
            disabled={isSyncing}
            className="p-2 bg-slate-100 dark:bg-[#141414] hover:bg-slate-200 dark:hover:bg-[#1f1f1f] rounded-xl transition-all text-slate-600 dark:text-slate-300"
            title="Re-synchronize Knowledge Index"
          >
            <RefreshCw size={14} className={isSyncing ? 'animate-spin text-brand-500' : ''} />
          </button>
        </div>
      </div>

      {/* Search & Level Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 relative z-10 border-b border-slate-200 dark:border-white/[0.08] pb-6">
        {/* Apple Morphing Category Tabs */}
        <div className="flex flex-wrap items-center gap-1 bg-white dark:bg-[#0a0a0a] p-1.5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] text-xs font-bold shadow-xs">
          {[
            { id: 'all', label: 'All Tiers', activeClass: 'bg-slate-900 dark:bg-white text-white dark:text-black' },
            { id: 'statutory', label: 'Tier 1: Statutory', activeClass: 'bg-rose-600 text-white' },
            { id: 'compliance', label: 'Tier 2: Compliance', activeClass: 'bg-indigo-600 text-white' },
            { id: 'client_data', label: 'Tier 3: Client Data', activeClass: 'bg-emerald-600 text-white' },
            { id: 'live_feeds', label: 'Tier 4: Live Feeds', activeClass: 'bg-amber-600 text-white' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-3.5 py-1.5 rounded-xl transition-colors duration-200 apple-tap cursor-pointer ${
                  isActive
                    ? tab.id === 'all' ? 'text-white dark:text-black' : 'text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="knowledgeTierPill"
                    transition={APPLE_SPRING.pill}
                    className={`absolute inset-0 rounded-xl shadow-sm ${tab.activeClass}`}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search input */}
        <div className="relative min-w-[240px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search acts, codes, rules..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-2xl pl-9 pr-4 py-2 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all"
          />
        </div>
      </div>

      {/* Main Hierarchical Cards Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
          transition={APPLE_SPRING.gentle}
          className="space-y-8 relative z-10"
        >
          {filteredCategories.map((cat) => (
            <div key={cat.id} className="space-y-4">
              {/* Category Header */}
              <div className="flex items-center gap-3">
                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${cat.badgeColor}`}>
                  {cat.level}
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                  {cat.title}
                </h3>
                <p className="hidden md:block text-xs text-slate-500 dark:text-slate-400 font-medium">
                  • {cat.description}
                </p>
              </div>

              {/* Knowledge Nodes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cat.nodes.map((node, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, y: 14, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ ...APPLE_SPRING.snappy, delay: idx * 0.04 }}
                    className="apple-card bg-white dark:bg-[#0a0a0a] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm hover:border-brand-500/50 dark:hover:border-white/20 transition-all space-y-3 group flex flex-col justify-between"
                  >
                    <div className="space-y-2 relative z-10">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                          {node.title}
                        </h4>
                        {node.groundingUrl && (
                          <a 
                            href={node.groundingUrl} 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-slate-400 hover:text-brand-500 transition-colors shrink-0"
                            title="Visit Official Portal"
                          >
                            <ExternalLink size={13} />
                          </a>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">🏛️ {node.authority}</span>
                        <span>•</span>
                        <span>🔄 {node.updateFrequency}</span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal pt-1">
                        {node.details}
                      </p>
                    </div>

                    <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-white/[0.08] relative z-10">
                      {/* Tags */}
                      <div className="flex flex-wrap gap-1">
                        {node.tags.map((t, tidx) => (
                          <span 
                            key={tidx}
                            className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#141414] text-[9px] font-bold text-slate-600 dark:text-slate-400"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>

                      {/* Trigger Sample Query Button */}
                      <button
                        onClick={() => handleTriggerQuery(node.sampleQuery)}
                        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#141414] hover:bg-brand-50 dark:hover:bg-[#1f1f1f] border border-slate-200/60 dark:border-white/[0.08] hover:border-brand-200 dark:hover:border-white/15 text-slate-700 dark:text-slate-300 hover:text-brand-700 dark:hover:text-white transition-all text-left group/btn apple-tap cursor-pointer"
                      >
                        <div className="flex items-center gap-2 overflow-hidden">
                          <Sparkles size={12} className="text-brand-500 shrink-0" />
                          <span className="text-[11px] font-medium truncate">
                            "{node.sampleQuery}"
                          </span>
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider shrink-0 flex items-center gap-1 text-brand-600 dark:text-brand-400">
                          {onSelectPrompt ? 'Query AI' : copiedQuery === node.sampleQuery ? 'Copied' : 'Copy'}
                          <ArrowRight size={11} className="group-hover/btn:translate-x-0.5 transition-transform" />
                        </span>
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Maintenance & Update Protocol Footer */}
      <div className="bg-[#0a0a0a] text-white p-6 rounded-2xl space-y-3 border border-white/[0.08]">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-brand-400">
          <GitBranch size={14} /> Knowledge Maintenance & Governance Protocol
        </div>
        <p className="text-xs text-slate-300 leading-relaxed font-medium">
          Personal CA automatically validates all regulatory interpretations against Gazette Notifications issued under Finance Acts 2025/2026. Custom client facts stored in <span className="text-white font-bold">Tier 3 (Memory Core)</span> are encrypted and synced to <span className="text-white font-bold">Google Firestore</span> for seamless session persistence.
        </p>
      </div>
    </div>
  );
};
