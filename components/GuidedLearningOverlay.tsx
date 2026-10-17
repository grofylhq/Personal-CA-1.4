import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Sparkles, ShieldCheck, TrendingUp, Landmark, Zap, ArrowRight, ChevronRight,
  Sliders, Search, BookOpen, Target, HelpCircle, ArrowLeft, CheckCircle2, ListTodo, MessageSquare,
  Compass, Award, Shield, Check, Clock, RefreshCw, User, Briefcase, Building2, Globe
} from 'lucide-react';
import { GUIDED_PATHS } from '../constants';
import { formatIndianUnits, clampSafe, LIMITS } from '../utils/numberLimits';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelectPath: (prompt: string) => void;
}

interface PathwayStep {
  title: string;
  description: string;
  statutoryRef?: string;
  keyTakeaway: string;
}

interface PathwayDetailData {
  overview: string;
  category: 'Tax & Regimes' | 'Wealth & Growth' | 'Entity Compliance' | 'Startup Scale';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  timeEstimate: string;
  coreConcepts: string[];
  steps: PathwayStep[];
  faqs: { question: string; answer: string }[];
}

const PATH_DETAILS: Record<string, PathwayDetailData> = {
  tax_mastery: {
    overview: "Master the structure of Indian Income Tax under Finance Act 2025/2026. Compare Old vs New Regimes, standard deductions, Section 87A rebates, and tax-loss harvesting rules.",
    category: "Tax & Regimes",
    difficulty: "Beginner",
    timeEstimate: "10 Mins",
    coreConcepts: ["Section 115BAC", "Standard Deduction ₹75,000", "Section 87A Rebate", "Marginal Relief"],
    steps: [
      {
        title: "Understand Default New Regime Slabs (Sec 115BAC)",
        description: "Under Section 115BAC, the New Regime offers lower progressive slabs but sacrifices traditional deductions like 80C, 80D, and HRA. However, a standard deduction of ₹75,000 and Section 80CCD(2) employer NPS remain allowed.",
        statutoryRef: "Income Tax Act Sec 115BAC",
        keyTakeaway: "It is now the auto-default regime. If you want to claim traditional deductions, you must explicitly opt-out into the Old Regime during tax filing."
      },
      {
        title: "Assess Deductions & Exemptions Under Old Regime",
        description: "The Old Regime retains standard tax slabs (up to 30% above ₹10L) but permits major exemptions: Section 80C (up to ₹1.5L), Section 80D (up to ₹25k/₹50k), Section 24(b) Home Loan Interest (up to ₹2L), and metro-city HRA exemptions.",
        statutoryRef: "Income Tax Act Sec 80C, 80D, 24(b)",
        keyTakeaway: "Best suited for individuals with active home loans, high rent payments in Tier-1 cities, or existing long-term insurance/PPF commitments."
      },
      {
        title: "Examine Section 87A Rebate & Marginal Relief Rules",
        description: "Section 87A offers a full tax rebate for taxable income up to ₹7 Lakhs under the New Regime. If your taxable income slightly exceeds the threshold, Marginal Relief prevents steep tax jumps on small income increments.",
        statutoryRef: "Income Tax Act Sec 87A",
        keyTakeaway: "A small salary increase above the rebate threshold can trigger high tax liability without proper Marginal Relief calculation."
      }
    ],
    faqs: [
      {
        question: "Can I switch regimes every financial year?",
        answer: "Salaried individuals without business income can choose and switch between Old and New regimes every financial year during tax filing. Individuals with business/professional income get only one lifetime switch."
      },
      {
        question: "What is the standard deduction for salaried employees?",
        answer: "The Standard Deduction stands at ₹75,000 under the New Regime and ₹50,000 under the Old Regime for FY 2025-26."
      },
      {
        question: "Does employer NPS contribution qualify for deduction in New Regime?",
        answer: "Yes! Section 80CCD(2) permits deduction for employer contributions to NPS up to 14% of basic salary in PSU/Govt and 10% in private sector, over and above standard limits in both regimes."
      }
    ]
  },
  wealth_builder: {
    overview: "Formulate a tax-efficient multi-asset allocation framework that maximizes long-term compounding using high-yield statutory schemes and LTCG exemptions.",
    category: "Wealth & Growth",
    difficulty: "Intermediate",
    timeEstimate: "8 Mins",
    coreConcepts: ["ELSS Compounding", "Section 80CCD(1B) NPS", "LTCG Exemption ₹1.25L", "Inflation Parity"],
    steps: [
      {
        title: "Establish Your Multi-Asset Portfolio Core Base",
        description: "Construct a balanced portfolio containing Equity, Fixed Income, Sovereign Gold, and Liquid Cash. Allocate based on risk capacity to ensure steady real returns that consistently outpace retail inflation.",
        keyTakeaway: "An emergency liquid fund covering 6 months of mandatory living expenses is the non-negotiable bedrock of wealth strategy."
      },
      {
        title: "Deploy Section 80C ELSS Mutual Fund Tier",
        description: "Equity Linked Savings Schemes (ELSS) are diversified equity funds with a statutory 3-year lock-in period. They offer equity market upside while qualifying for Section 80C tax deductions up to ₹1.5 Lakhs.",
        statutoryRef: "Income Tax Act Sec 80C",
        keyTakeaway: "ELSS boasts the shortest lock-in period among all Section 80C instruments (compared to PPF's 15-year or NSC's 5-year lock-in)."
      },
      {
        title: "Maximize Section 80CCD(1B) NPS Contributions",
        description: "Contribute to the National Pension System (NPS) to claim an exclusive additional deduction of up to ₹50,000 under Section 80CCD(1B). This is over and above the standard ₹1.5 Lakh limit of Section 80C.",
        statutoryRef: "Income Tax Act Sec 80CCD(1B)",
        keyTakeaway: "NPS is a low-cost, PFRDA-regulated pension scheme that allows up to 75% active equity allocation for long-term retirement compounding."
      }
    ],
    faqs: [
      {
        question: "What is the tax rate on Long-Term Capital Gains (LTCG) in equity?",
        answer: "LTCG on equity shares and equity mutual funds is taxed at 12.5% flat on annual net capital gains exceeding the ₹1.25 Lakh exemption limit under Finance Act 2025/2026."
      },
      {
        question: "Are NPS lump-sum withdrawals tax-free at age 60?",
        answer: "Yes, at maturity (age 60), you can withdraw up to 60% of the accumulated corpus completely tax-free. The remaining 40% must be used to purchase an annuity, which yields taxable monthly pension."
      }
    ]
  },
  compliance_pro: {
    overview: "Avoid severe penal interest, director disqualifications, and disallowed business expenses by mastering ROC, GST, and MSME statutory compliance cycles.",
    category: "Entity Compliance",
    difficulty: "Advanced",
    timeEstimate: "12 Mins",
    coreConcepts: ["GST Monthly Cycle", "Section 43B(h) MSME Mandate", "ROC Forms AOC-4 & MGT-7", "Tax Audit Sec 44AB"],
    steps: [
      {
        title: "Master the Monthly GST Compliance Cycle",
        description: "File GSTR-1 (outward supplies) by the 11th and GSTR-3B (tax liability & payment) by the 20th of every month. Strict reconciliation between supplier GSTR-2B and your purchase register ensures 100% legal Input Tax Credit (ITC) claiming.",
        statutoryRef: "CGST Rules 59 & 61",
        keyTakeaway: "Failing to file GSTR-1 on time prevents your corporate buyers from claiming ITC, leading to commercial friction and vendor blacklisting."
      },
      {
        title: "Enforce Section 43B(h) MSME Payment Rules",
        description: "Under Section 43B(h), payments to registered micro and small enterprises must be settled within 15 days (or 45 days if supported by a written agreement). Unsettled dues are disallowed as expenses for that financial year.",
        statutoryRef: "Income Tax Act Sec 43B(h)",
        keyTakeaway: "Disallowed expenses are added back to net taxable business profit, triggering heavy corporate income tax liabilities."
      },
      {
        title: "Maintain ROC Annual Financial & Board Filings",
        description: "Ensure your Private Limited or LLP entity files annual financial statements in Form AOC-4 (within 30 days of AGM) and annual return in Form MGT-7 (within 60 days of AGM) with the Registrar of Companies.",
        statutoryRef: "Companies Act Sec 92 & 137",
        keyTakeaway: "ROC delay penalties accumulate at ₹100/day per form with no cap, and persistent default can cause director DIN strike-off."
      }
    ],
    faqs: [
      {
        question: "What is the interest rate for late TDS deposit?",
        answer: "Late deposit of deducted TDS attracts simple interest at 1.5% per month or part of a month from the date of deduction until actual payment into the government treasury."
      },
      {
        question: "When is statutory Tax Audit mandatory under Section 44AB?",
        answer: "Tax Audit is mandatory if business turnover exceeds ₹10 Crores (provided cash transactions are under 5%), or ₹2 Crores for standard business operations."
      }
    ]
  },
  startup_scale: {
    overview: "Deconstruct unit economics, gross contribution margins, cash burn rate, and runway metrics to build an institutional investment-grade business engine.",
    category: "Startup Scale",
    difficulty: "Intermediate",
    timeEstimate: "7 Mins",
    coreConcepts: ["LTV to CAC Ratio", "Net Cash Burn Rate", "Gross Margin Multiplier", "Cash Efficiency"],
    steps: [
      {
        title: "Deconstruct Unit Economics & LTV/CAC Benchmarks",
        description: "Calculate Customer Acquisition Cost (CAC) by dividing total sales/marketing spend by new customer volume. Pair this with Customer Lifetime Value (LTV) to achieve a healthy scale ratio (> 3:1).",
        keyTakeaway: "Scaling with negative or ultra-thin contribution margins accelerates cash drain and risks early insolvency."
      },
      {
        title: "Model Monthly Net Burn & Operating Runway",
        description: "Track total monthly operational cash outflows (fixed salaries, cloud infrastructure, office space) and subtract cash collections. Divide total cash bank balance by Net Monthly Burn to calculate runway in months.",
        keyTakeaway: "Maintain a minimum safety threshold of 18 months of runway to preserve operational continuity and fundraising leverage."
      },
      {
        title: "Optimize Gross Margins & Capital Efficiency",
        description: "Streamline direct COGS, cloud host fees, and payment gateway costs. Enhancing gross margin percent expands net revenue retention and fuels organic self-sustaining growth.",
        keyTakeaway: "A 10% improvement in gross contribution margins can extend startup runway by 4–6 months without equity dilution."
      }
    ],
    faqs: [
      {
        question: "What is the difference between Gross Burn and Net Burn?",
        answer: "Gross Burn is total operational cash spent in a month. Net Burn is the actual net cash depletion (Gross Burn minus Cash Collections)."
      },
      {
        question: "What constitutes a strong Cash Efficiency Ratio?",
        answer: "Net New ARR divided by Net Burn. A ratio of > 1.0x represents efficient growth; > 2.0x is elite tier across high-growth venture capital portfolios."
      }
    ]
  }
};

const CATEGORIES = ['All Pathways', 'Tax & Regimes', 'Wealth & Growth', 'Entity Compliance', 'Startup Scale'] as const;

export const GuidedLearningOverlay: React.FC<Props> = ({ isOpen, onClose, onSelectPath }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All Pathways');
  
  // Custom Pathway Architect state
  const [customRole, setCustomRole] = useState<'salaried' | 'freelancer' | 'business' | 'investor'>('salaried');
  const [customIncomeInput, setCustomIncomeInput] = useState('1200000');
  const [customGoal, setCustomGoal] = useState('Tax minimization & wealth growth');

  // Interactive Pathway selection & progress state
  const [selectedPathId, setSelectedPathId] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, Record<number, boolean>>>({});
  const [selectedFaq, setSelectedFaq] = useState<number | null>(null);

  const getPathIcon = (iconName: string, className: string) => {
    switch (iconName) {
      case 'ShieldCheck': return <ShieldCheck className={className} />;
      case 'TrendingUp': return <TrendingUp className={className} />;
      case 'Landmark': return <Landmark className={className} />;
      case 'Zap': return <Zap className={className} />;
      default: return <Sparkles className={className} />;
    }
  };

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(num);
  };

  const filteredPaths = useMemo(() => {
    return GUIDED_PATHS.filter(p => {
      const details = PATH_DETAILS[p.id];
      const matchesCategory = activeCategory === 'All Pathways' || (details && details.category === activeCategory);
      
      const query = searchQuery.toLowerCase().trim();
      if (!query) return matchesCategory;

      const matchesQuery = 
        p.title.toLowerCase().includes(query) || 
        p.subtitle.toLowerCase().includes(query) ||
        p.prompt.toLowerCase().includes(query) ||
        (details && details.coreConcepts.some(c => c.toLowerCase().includes(query)));

      return matchesCategory && matchesQuery;
    });
  }, [searchQuery, activeCategory]);

  const handleLaunchCustomWizard = () => {
    const incomeFormatted = formatCurrency(Number(customIncomeInput) || 1200000);
    const promptText = `I need a bespoke CA financial learning and statutory advisory pathway tailored to my profile:
- My current profession/role: ${customRole.toUpperCase()}
- My gross annual income: ${incomeFormatted}
- My primary financial mandate: ${customGoal || "Tax minimization and compliance risk mitigation"}

Please analyze my profile, provide a personalized statutory tax-saving strategy, and draw up a structured timeline of compliance checkpoints and compounding goals.`;
    onSelectPath(promptText);
    onClose();
  };

  const activePathStatic = GUIDED_PATHS.find(p => p.id === selectedPathId);
  const activePathDetail = selectedPathId ? PATH_DETAILS[selectedPathId] : null;

  const handleToggleStep = (pathId: string, index: number) => {
    setCompletedSteps(prev => {
      const pathSteps = prev[pathId] || {};
      return {
        ...prev,
        [pathId]: {
          ...pathSteps,
          [index]: !pathSteps[index]
        }
      };
    });
  };

  const handleResetProgress = (pathId: string) => {
    setCompletedSteps(prev => ({
      ...prev,
      [pathId]: {}
    }));
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 md:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Main Modal Shell */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ type: "spring", duration: 0.4, bounce: 0.08 }}
          className="relative w-full max-w-5xl bg-white dark:bg-[#0c0d12] rounded-2xl md:rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[94vh] sm:max-h-[90vh] my-auto border border-slate-200/90 dark:border-white/10"
        >
          {/* Header & Category Controls (Grid View) */}
          {!selectedPathId && (
            <div className="px-3.5 py-2.5 sm:px-6 sm:py-3 md:px-8 md:py-3.5 bg-slate-50/90 dark:bg-[#0f1017]/95 border-b border-slate-200/80 dark:border-white/10 shrink-0 backdrop-blur-md">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-[9px] font-bold uppercase tracking-wider shrink-0">
                      <Sparkles size={10} className="text-blue-500 animate-pulse" />
                      <span>Pathways</span>
                    </div>
                    <h2 className="text-sm sm:text-base md:text-lg font-display font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
                      Statutory & Financial Pathways
                    </h2>
                  </div>
                  <p className="hidden md:block text-xs text-slate-500 dark:text-slate-400 font-medium leading-normal mt-0.5 line-clamp-1">
                    Step-by-step master tracks designed by CFOs & Chartered Accountants for tax optimization and statutory compliance.
                  </p>
                </div>

                {/* Close Button */}
                <button 
                  onClick={onClose}
                  className="p-1.5 rounded-lg bg-white dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-all cursor-pointer shadow-xs shrink-0"
                  aria-label="Close Pathways Popup"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Sub-Header Navigation & Search Bar */}
              <div className="mt-2 sm:mt-2.5 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-2">
                {/* Category Filter Tabs (Apple Segmented Control) */}
                <div className="flex overflow-x-auto scrollbar-none gap-1 bg-slate-200/60 dark:bg-white/5 p-1 rounded-xl border border-slate-200 dark:border-white/5 shrink-0">
                  {CATEGORIES.map((cat) => {
                    const isSelected = activeCategory === cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`relative z-10 shrink-0 px-3 py-1 rounded-lg text-[11px] font-bold transition-colors duration-200 whitespace-nowrap cursor-pointer apple-tap ${
                          isSelected
                            ? 'text-white'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {isSelected && (
                          <motion.div
                            layoutId="guidedPathCategoryPill"
                            className="absolute inset-0 bg-blue-600 rounded-lg shadow-xs"
                            transition={{ type: "spring", stiffness: 450, damping: 35 }}
                          />
                        )}
                        <span className="relative z-10">{cat}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Search Bar */}
                <div className="relative w-full sm:w-52 md:w-60 shrink-0">
                  <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search acts, topics..."
                    className="w-full pl-7 pr-6 py-1 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-xs font-medium outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-all text-slate-900 dark:text-white placeholder:text-slate-400"
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-white"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Scrollable Modal Content */}
          <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 md:p-7 custom-scrollbar space-y-4 md:space-y-6 bg-slate-50/50 dark:bg-[#090a0f]">
            <AnimatePresence mode="wait">
              {selectedPathId && activePathStatic && activePathDetail ? (
                /* DETAIL CURRICULUM VIEW */
                <motion.div
                  key="detail-view"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6 max-w-5xl mx-auto"
                >
                  {/* Back Navigation Bar */}
                  <div className="flex items-center justify-between">
                    <button 
                      onClick={() => { setSelectedPathId(null); setSelectedFaq(null); }}
                      className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#111218] border border-slate-200/90 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400 transition-all shadow-xs cursor-pointer"
                    >
                      <ArrowLeft size={15} />
                      Back to All Pathways
                    </button>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        <Clock size={13} className="text-blue-500" />
                        <span>{activePathDetail.timeEstimate} Study Time</span>
                      </div>
                      <button 
                        onClick={onClose}
                        className="p-1.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer"
                        aria-label="Close Modal"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Hero Course Overview Card */}
                  <div className="bg-gradient-to-br from-slate-900 via-[#0e1017] to-slate-950 text-white p-4 sm:p-6 md:p-7 rounded-xl sm:rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="relative z-10 space-y-3">
                      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                        <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br ${activePathStatic.color} text-white flex items-center justify-center shadow-md shrink-0`}>
                          {getPathIcon(activePathStatic.icon, "w-4 h-4 sm:w-5 sm:h-5 text-white")}
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-[9px] sm:text-[10px] font-black tracking-widest uppercase text-blue-400 block">
                            {activePathDetail.category}
                          </span>
                          <h3 className="text-base sm:text-lg md:text-xl font-display font-extrabold tracking-tight text-white truncate">
                            {activePathStatic.title}
                          </h3>
                        </div>
                        <span className="text-[10px] sm:text-xs font-bold bg-white/10 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-white/10 text-white shrink-0">
                          {activePathDetail.difficulty}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                        {activePathDetail.overview}
                      </p>

                      {/* Core Concepts Chips */}
                      <div className="pt-0.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">Focus Areas:</span>
                        {activePathDetail.coreConcepts.map((concept, idx) => (
                          <span 
                            key={idx}
                            className="text-[10px] sm:text-xs font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded-md"
                          >
                            {concept}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Progress Bar Card */}
                  {(() => {
                    const pathSteps = completedSteps[selectedPathId] || {};
                    const totalSteps = activePathDetail.steps.length;
                    const completedCount = Object.values(pathSteps).filter(Boolean).length;
                    const progressPercent = Math.round((completedCount / totalSteps) * 100);

                    return (
                      <div className="bg-white dark:bg-[#111218] p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-xs space-y-2">
                        <div className="flex justify-between items-center text-xs md:text-sm font-bold">
                          <span className="text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                            <ListTodo size={14} className="text-blue-500" /> 
                            Progress
                          </span>
                          <div className="flex items-center gap-2.5">
                            <span className="text-blue-600 dark:text-blue-400 font-extrabold text-[11px] sm:text-xs">
                              {completedCount} of {totalSteps} ({progressPercent}%)
                            </span>
                            {completedCount > 0 && (
                              <button
                                onClick={() => handleResetProgress(selectedPathId)}
                                className="text-[10px] font-bold text-slate-400 hover:text-rose-500 transition-colors flex items-center gap-0.5 cursor-pointer"
                              >
                                <RefreshCw size={9} /> Reset
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="w-full h-1.5 sm:h-2 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full transition-all duration-500"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })()}

                  {/* Curriculum Steps Checklist */}
                  <div className="space-y-3.5">
                    <h4 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <Compass size={13} className="text-blue-500" /> 
                      Structured Curriculum Checkpoints
                    </h4>

                    <div className="space-y-3.5">
                      {activePathDetail.steps.map((step, idx) => {
                        const isDone = !!(completedSteps[selectedPathId] || {})[idx];
                        return (
                          <div 
                            key={idx}
                            className={`p-5 rounded-2xl border transition-all duration-300 space-y-3 ${
                              isDone 
                                ? 'bg-blue-500/[0.04] dark:bg-blue-950/20 border-blue-500/30 dark:border-blue-500/25 shadow-xs' 
                                : 'bg-white dark:bg-[#111218] border-slate-200/90 dark:border-white/10 hover:border-blue-500/40 shadow-xs'
                            }`}
                          >
                            <div className="flex items-start gap-3.5">
                              <button 
                                onClick={() => handleToggleStep(selectedPathId, idx)}
                                className="mt-0.5 shrink-0 transition-transform active:scale-90 cursor-pointer"
                                aria-label={`Toggle step ${idx + 1}`}
                              >
                                <CheckCircle2 
                                  size={21} 
                                  className={`transition-colors ${
                                    isDone 
                                      ? 'text-blue-600 fill-blue-600/10' 
                                      : 'text-slate-300 dark:text-slate-600 hover:text-blue-500'
                                  }`} 
                                />
                              </button>

                              <div className="flex-1 space-y-2">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-[10px] font-black bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50 px-2 py-0.5 rounded-md uppercase tracking-wider">
                                    Step 0{idx + 1}
                                  </span>
                                  <h5 className="font-bold text-slate-900 dark:text-white text-base tracking-tight">
                                    {step.title}
                                  </h5>
                                  {step.statutoryRef && (
                                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10 px-2 py-0.5 rounded bg-slate-50 dark:bg-white/5 font-mono">
                                      {step.statutoryRef}
                                    </span>
                                  )}
                                </div>

                                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                                  {step.description}
                                </p>

                                {/* CA Pro-Tip / Key Takeaway */}
                                <div className="mt-2.5 bg-slate-50 dark:bg-[#0c0d12] p-3 rounded-xl border border-slate-200/60 dark:border-white/5 text-xs flex items-start gap-2.5 font-medium text-slate-700 dark:text-slate-300">
                                  <Sparkles size={13} className="text-blue-500 mt-0.5 shrink-0" />
                                  <span>
                                    <strong className="text-slate-900 dark:text-white font-bold">CA Best Practice:</strong> {step.keyTakeaway}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Frequently Asked Questions */}
                  {activePathDetail.faqs && activePathDetail.faqs.length > 0 && (
                    <div className="space-y-3.5 pt-1">
                      <h4 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <HelpCircle size={13} className="text-blue-500" /> Statutory Q&A
                      </h4>

                      <div className="bg-white dark:bg-[#111218] border border-slate-200/90 dark:border-white/10 rounded-2xl p-4 md:p-6 space-y-1 shadow-xs">
                        {activePathDetail.faqs.map((faq, idx) => (
                          <div 
                            key={idx}
                            className="border-b border-slate-100 dark:border-white/5 last:border-b-0 py-2.5"
                          >
                            <button
                              onClick={() => setSelectedFaq(selectedFaq === idx ? null : idx)}
                              className="w-full flex items-center justify-between text-left py-1 font-semibold text-xs md:text-sm text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                            >
                              <span className="pr-4">{faq.question}</span>
                              <ChevronRight 
                                size={15} 
                                className={`text-slate-400 transition-transform duration-200 shrink-0 ${selectedFaq === idx ? 'rotate-90 text-blue-500' : ''}`} 
                              />
                            </button>
                            {selectedFaq === idx && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="pt-2 text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium"
                              >
                                {faq.answer}
                              </motion.div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Advisory Chat CTA Banner */}
                  <div className="p-6 md:p-7 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white rounded-2xl shadow-xl border border-indigo-500/30 relative overflow-hidden">
                    <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                      <div className="space-y-1.5 max-w-xl">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider text-white">
                          <MessageSquare size={11} /> Consultation Desk
                        </div>
                        <h4 className="text-lg md:text-xl font-display font-extrabold text-white">
                          Ready to consult on {activePathStatic.title}?
                        </h4>
                        <p className="text-xs md:text-sm text-white/90 leading-relaxed font-medium">
                          Launch a 1-on-1 advisory session with our Personal CA engine. Your income profile and progress in this pathway will guide the statutory analysis.
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          onSelectPath(activePathStatic.prompt);
                          onClose();
                        }}
                        className="shrink-0 px-5 py-3 bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-2 cursor-pointer"
                      >
                        Launch Advisory
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                /* GRID VIEW OF PATHWAYS */
                <motion.div
                  key="grid-view"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-8"
                >
                  {/* Grid of Pathways */}
                  {filteredPaths.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                      {filteredPaths.map((path, index) => {
                        const detail = PATH_DETAILS[path.id];
                        const pathSteps = completedSteps[path.id] || {};
                        const totalSteps = detail?.steps.length || 3;
                        const completedCount = Object.values(pathSteps).filter(Boolean).length;

                        return (
                          <motion.div
                            key={path.id}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            whileHover={{ y: -4, scale: 1.012 }}
                            whileTap={{ scale: 0.985 }}
                            transition={{ type: "spring", stiffness: 360, damping: 26, delay: index * 0.03 }}
                            onClick={() => setSelectedPathId(path.id)}
                            className="group relative p-5 md:p-6 rounded-2xl bg-white dark:bg-[#111218] border border-slate-200/90 dark:border-white/10 hover:border-blue-500/50 dark:hover:border-blue-500/40 shadow-xs hover:shadow-xl dark:hover:shadow-blue-500/5 transition-colors duration-300 cursor-pointer flex flex-col justify-between overflow-hidden apple-sheen-sweep"
                          >
                            <div className={`absolute top-0 right-0 w-36 h-36 bg-gradient-to-br ${path.color} opacity-[0.04] group-hover:opacity-[0.10] rounded-full -mr-12 -mt-12 transition-opacity duration-300`} />

                            <div className="space-y-3.5 relative z-10">
                              {/* Top Bar */}
                              <div className="flex items-center justify-between gap-3">
                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${path.color} text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-300`}>
                                  {getPathIcon(path.icon, "w-5 h-5 text-white")}
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <span className="text-[10px] font-bold bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-white/10 font-mono">
                                    {detail?.timeEstimate || '8 Mins'}
                                  </span>
                                  <span className="text-[10px] font-bold bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 px-2.5 py-0.5 rounded-full border border-blue-200/70 dark:border-blue-500/20 uppercase tracking-wider">
                                    {detail?.difficulty || 'Beginner'}
                                  </span>
                                </div>
                              </div>

                              {/* Title & Description */}
                              <div className="space-y-1">
                                <p className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                                  {detail?.category || 'Curriculum'}
                                </p>
                                <h3 className="font-display font-bold text-base md:text-lg text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                  {path.title}
                                </h3>
                                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2 font-medium">
                                  {detail?.overview || path.subtitle}
                                </p>
                              </div>

                              {/* Core Concept Tags */}
                              {detail?.coreConcepts && (
                                <div className="flex flex-wrap gap-1.5 pt-0.5">
                                  {detail.coreConcepts.slice(0, 3).map((concept, cIdx) => (
                                    <span 
                                      key={cIdx} 
                                      className="text-[10px] font-medium bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-white/5 px-2 py-0.5 rounded-md"
                                    >
                                      {concept}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Footer Progress & CTA */}
                            <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-white/5 flex items-center justify-between relative z-10 text-xs">
                              <div className="text-slate-500 dark:text-slate-400 font-medium">
                                {completedCount > 0 ? (
                                  <span className="text-blue-600 dark:text-blue-400 font-semibold flex items-center gap-1">
                                    <CheckCircle2 size={13} /> {completedCount}/{totalSteps} Completed
                                  </span>
                                ) : (
                                  <span>{totalSteps} Curriculum Steps</span>
                                )}
                              </div>

                              <div className="inline-flex items-center gap-1 font-bold text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform">
                                <span>{completedCount > 0 ? 'Resume Track' : 'Start Track'}</span>
                                <ArrowRight size={13} />
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-white dark:bg-[#111218] rounded-2xl border border-slate-200/90 dark:border-white/10 space-y-2.5">
                      <HelpCircle size={26} className="mx-auto text-slate-400" />
                      <h4 className="font-bold text-slate-900 dark:text-white text-base">No matching pathways found</h4>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        Try searching for keywords like "115BAC", "80C", "MSME", or "LTCG", or build a bespoke pathway below.
                      </p>
                    </div>
                  )}

                  {/* Bespoke Pathway Architect (Custom Pathway Generator) */}
                  <div className="bg-white dark:bg-[#111218] rounded-2xl border border-slate-200/90 dark:border-white/10 p-5 md:p-7 space-y-5 shadow-xs">
                    <div className="flex items-center gap-3 pb-3.5 border-b border-slate-100 dark:border-white/5">
                      <div className="p-2.5 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl shrink-0">
                        <Sliders size={18} />
                      </div>
                      <div>
                        <h4 className="font-display font-bold text-slate-900 dark:text-white text-base">
                          Bespoke Pathway Architect
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                          Configure a custom statutory roadmap tailored to your exact income profile and financial goals.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Select Role */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                          Profile Type
                        </label>
                        <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-white/5 p-1 rounded-xl border border-slate-200 dark:border-white/5">
                          {(['salaried', 'freelancer', 'business', 'investor'] as const).map((role) => (
                            <button 
                              key={role}
                              type="button"
                              onClick={() => setCustomRole(role)}
                              className={`py-1 text-xs font-bold rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                                customRole === role 
                                  ? 'bg-white dark:bg-white/10 shadow-xs text-slate-900 dark:text-white' 
                                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                              }`}
                            >
                              {role}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Gross Income Input */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                          <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                            Annual Income (₹)
                          </label>
                          {Number(customIncomeInput) > 0 && (
                            <span className="text-[9.5px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                              {formatIndianUnits(Number(customIncomeInput))}
                            </span>
                          )}
                        </div>
                        <input
                          type="number"
                          max={LIMITS.SALARY_MAX}
                          maxLength={15}
                          value={customIncomeInput}
                          onChange={(e) => {
                            const raw = e.target.value.slice(0, 15);
                            const parsed = parseFloat(raw);
                            if (isNaN(parsed) || raw === '') {
                              setCustomIncomeInput('');
                            } else {
                              setCustomIncomeInput(String(clampSafe(parsed, 0, LIMITS.SALARY_MAX)));
                            }
                          }}
                          placeholder="e.g. 1500000"
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs font-semibold outline-none focus:border-blue-500 text-slate-900 dark:text-white"
                        />
                      </div>

                      {/* Primary Advisory Goal */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                          Primary Mandate
                        </label>
                        <input
                          type="text"
                          value={customGoal}
                          onChange={(e) => setCustomGoal(e.target.value)}
                          placeholder="e.g. 115BAC optimization & LTCG"
                          className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs font-semibold outline-none focus:border-blue-500 text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        onClick={handleLaunchCustomWizard}
                        className="w-full md:w-auto px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold tracking-wider transition-all flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 active:scale-95 cursor-pointer"
                      >
                        Launch Bespoke Pathway
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default GuidedLearningOverlay;
