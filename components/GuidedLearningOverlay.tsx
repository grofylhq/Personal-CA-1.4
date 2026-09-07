import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Sparkles, ShieldCheck, TrendingUp, Landmark, Zap, ArrowRight, ChevronRight,
  Sliders, Search, BookOpen, Target, HelpCircle, ArrowLeft, CheckCircle2, ListTodo, MessageSquare,
  Compass, Award, Shield, Check, Clock, RefreshCw, User, Briefcase, Building2, Globe
} from 'lucide-react';
import { GUIDED_PATHS } from '../constants';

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
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 bg-slate-950/75 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Main Modal Shell */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 20 }}
          transition={{ type: "spring", duration: 0.45, bounce: 0.1 }}
          className="relative w-full max-w-6xl bg-slate-50 dark:bg-[#0b0c10] rounded-[2.5rem] shadow-3xl overflow-hidden flex flex-col max-h-[92vh] my-4 md:my-8 border border-slate-200/60 dark:border-slate-800/60"
        >
          {/* Floating Close Button */}
          <button 
            onClick={onClose}
            className="p-2.5 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all text-slate-500 hover:text-slate-900 dark:hover:text-white absolute top-4 right-4 md:top-5 md:right-5 z-30 shadow-sm"
            aria-label="Close Pathways Popup"
          >
            <X size={20} />
          </button>

          {/* Sub-Header Navigation & Search Bar (Visible in Grid View) */}
          {!selectedPathId && (
            <div className="px-6 py-4 md:px-10 pr-16 md:pr-20 bg-slate-100/70 dark:bg-[#08090d] border-b border-slate-200/60 dark:border-slate-800/60 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 shrink-0">
              {/* Category Filter Tabs */}
              <div className="flex overflow-x-auto scrollbar-none gap-1 bg-white/80 dark:bg-[#050608] p-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-800/60">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                      activeCategory === cat
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-black shadow-sm'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Search Bar */}
              <div className="relative w-full md:w-72 shrink-0">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search concepts, acts, sections..."
                  className="w-full pl-9 pr-8 py-2 bg-white dark:bg-[#050608] border border-slate-200/80 dark:border-slate-800/80 rounded-xl text-xs font-medium outline-none focus:border-brand-500 dark:focus:border-brand-400 transition-all text-slate-900 dark:text-white placeholder:text-slate-400"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Scrollable Modal Content */}
          <div className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar space-y-8 bg-slate-50/50 dark:bg-[#08090d]">
            <AnimatePresence mode="wait">
              {selectedPathId && activePathStatic && activePathDetail ? (
                /* DETAIL CURRICULUM VIEW */
                <motion.div
                  key="detail-view"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-8 max-w-5xl mx-auto"
                >
                  {/* Back Navigation Bar */}
                  <div className="flex items-center justify-between">
                    <button 
                      onClick={() => { setSelectedPathId(null); setSelectedFaq(null); }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-[#050608] border border-slate-200/80 dark:border-slate-800/80 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-brand-500/50 hover:text-brand-600 dark:hover:text-brand-400 transition-all shadow-sm"
                    >
                      <ArrowLeft size={16} />
                      Back to All Pathways
                    </button>

                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      <Clock size={14} className="text-brand-500" />
                      <span>{activePathDetail.timeEstimate} Study Time</span>
                    </div>
                  </div>

                  {/* Hero Course Overview Card */}
                  <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-white p-6 md:p-8 rounded-3xl border border-slate-800/80 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="relative z-10 space-y-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${activePathStatic.color} text-white flex items-center justify-center shadow-md`}>
                          {getPathIcon(activePathStatic.icon, "w-5 h-5 text-white")}
                        </div>
                        <div>
                          <span className="text-[10px] font-black tracking-widest uppercase text-brand-400 block">
                            {activePathDetail.category}
                          </span>
                          <h3 className="text-xl md:text-2xl font-display font-black tracking-tight text-white">
                            {activePathStatic.title}
                          </h3>
                        </div>
                        <span className="ml-auto text-xs font-bold bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 text-white">
                          Difficulty: {activePathDetail.difficulty}
                        </span>
                      </div>

                      <p className="text-sm text-slate-300 leading-relaxed font-medium">
                        {activePathDetail.overview}
                      </p>

                      {/* Core Concepts Chips */}
                      <div className="pt-2 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">Key Focus:</span>
                        {activePathDetail.coreConcepts.map((concept, idx) => (
                          <span 
                            key={idx}
                            className="text-xs font-bold bg-brand-500/15 text-brand-300 border border-brand-500/30 px-3 py-1 rounded-lg"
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
                      <div className="bg-white dark:bg-[#050608] p-5 md:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-3">
                        <div className="flex justify-between items-center text-xs md:text-sm font-bold">
                          <span className="text-slate-800 dark:text-slate-200 flex items-center gap-2">
                            <ListTodo size={16} className="text-brand-500" /> 
                            Curriculum Study Progress
                          </span>
                          <div className="flex items-center gap-3">
                            <span className="text-brand-600 dark:text-brand-400 font-black">
                              {completedCount} of {totalSteps} Completed ({progressPercent}%)
                            </span>
                            {completedCount > 0 && (
                              <button
                                onClick={() => handleResetProgress(selectedPathId)}
                                className="text-[10px] font-bold text-slate-400 hover:text-rose-500 transition-colors flex items-center gap-1"
                              >
                                <RefreshCw size={10} /> Reset
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="w-full h-2 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-brand-500 to-indigo-500 rounded-full transition-all duration-500"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })()}

                  {/* Curriculum Steps Checklist */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <Compass size={14} className="text-brand-500" /> 
                      Structured Curriculum Checkpoints
                    </h4>

                    <div className="space-y-4">
                      {activePathDetail.steps.map((step, idx) => {
                        const isDone = !!(completedSteps[selectedPathId] || {})[idx];
                        return (
                          <div 
                            key={idx}
                            className={`p-5 md:p-6 rounded-2xl border transition-all duration-300 space-y-3 ${
                              isDone 
                                ? 'bg-emerald-500/[0.03] dark:bg-emerald-950/10 border-emerald-500/30 dark:border-emerald-500/20 shadow-sm' 
                                : 'bg-white dark:bg-[#050608] border-slate-200/80 dark:border-slate-800/80 hover:border-brand-500/40 dark:hover:border-brand-500/40 shadow-sm'
                            }`}
                          >
                            <div className="flex items-start gap-3.5">
                              <button 
                                onClick={() => handleToggleStep(selectedPathId, idx)}
                                className="mt-0.5 shrink-0 transition-transform active:scale-90"
                                aria-label={`Toggle step ${idx + 1}`}
                              >
                                <CheckCircle2 
                                  size={22} 
                                  className={`transition-colors ${
                                    isDone 
                                      ? 'text-emerald-500 fill-emerald-500/10' 
                                      : 'text-slate-300 dark:text-slate-700 hover:text-brand-500'
                                  }`} 
                                />
                              </button>

                              <div className="flex-1 space-y-2">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-[10px] font-black bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-800/50 px-2 py-0.5 rounded-md uppercase tracking-wider">
                                    Step 0{idx + 1}
                                  </span>
                                  <h5 className="font-bold text-slate-900 dark:text-white text-base tracking-tight">
                                    {step.title}
                                  </h5>
                                  {step.statutoryRef && (
                                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800 px-2 py-0.5 rounded bg-slate-50 dark:bg-slate-900 font-mono">
                                      {step.statutoryRef}
                                    </span>
                                  )}
                                </div>

                                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                                  {step.description}
                                </p>

                                {/* CA Pro-Tip / Key Takeaway */}
                                <div className="mt-3 bg-slate-50 dark:bg-[#090a0e] p-3.5 rounded-xl border border-slate-200/60 dark:border-slate-800/60 text-xs flex items-start gap-2.5 font-medium text-slate-700 dark:text-slate-300">
                                  <Sparkles size={14} className="text-brand-500 mt-0.5 shrink-0" />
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
                    <div className="space-y-4 pt-2">
                      <h4 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <HelpCircle size={14} className="text-brand-500" /> Statutory Study Q&A
                      </h4>

                      <div className="bg-white dark:bg-[#050608] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-4 md:p-6 space-y-2 shadow-sm">
                        {activePathDetail.faqs.map((faq, idx) => (
                          <div 
                            key={idx}
                            className="border-b border-slate-100 dark:border-slate-800/60 last:border-b-0 py-3"
                          >
                            <button
                              onClick={() => setSelectedFaq(selectedFaq === idx ? null : idx)}
                              className="w-full flex items-center justify-between text-left py-1 font-semibold text-xs md:text-sm text-slate-900 dark:text-slate-100 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                            >
                              <span className="pr-4">{faq.question}</span>
                              <ChevronRight 
                                size={16} 
                                className={`text-slate-400 transition-transform duration-200 shrink-0 ${selectedFaq === idx ? 'rotate-90 text-brand-500' : ''}`} 
                              />
                            </button>
                            {selectedFaq === idx && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="pt-2 text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed"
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
                  <div className="p-6 md:p-8 bg-gradient-to-r from-brand-600 via-indigo-600 to-violet-600 text-white rounded-3xl shadow-xl border border-indigo-500/30 relative overflow-hidden">
                    <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                      <div className="space-y-2 max-w-xl">
                        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-black uppercase tracking-widest text-white">
                          <MessageSquare size={12} /> Instant Consultation Desk
                        </div>
                        <h4 className="text-xl font-display font-black text-white">
                          Ready to consult on {activePathStatic.title}?
                        </h4>
                        <p className="text-xs md:text-sm text-white/85 leading-relaxed font-medium">
                          Launch a 1-on-1 advisory session with our Personal CA AI assistant. Your profile details and progress in this curriculum will be analyzed for statutory guidance.
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          onSelectPath(activePathStatic.prompt);
                          onClose();
                        }}
                        className="shrink-0 px-6 py-3.5 bg-white hover:bg-slate-100 text-slate-950 font-black text-xs uppercase tracking-widest rounded-2xl transition-all shadow-lg active:scale-95 flex items-center gap-2"
                      >
                        Launch Advisory Chat
                        <ArrowRight size={16} />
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
                  className="space-y-10"
                >
                  {/* Grid of Pathways */}
                  {filteredPaths.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {filteredPaths.map((path, index) => {
                        const detail = PATH_DETAILS[path.id];
                        const pathSteps = completedSteps[path.id] || {};
                        const totalSteps = detail?.steps.length || 3;
                        const completedCount = Object.values(pathSteps).filter(Boolean).length;
                        const progressPercent = Math.round((completedCount / totalSteps) * 100);

                        return (
                          <motion.div
                            key={path.id}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            onClick={() => setSelectedPathId(path.id)}
                            className="group relative p-6 md:p-8 rounded-3xl bg-white dark:bg-[#050608] border border-slate-200/80 dark:border-slate-800/80 hover:border-brand-500/50 dark:hover:border-brand-500/40 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden"
                          >
                            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${path.color} opacity-[0.03] group-hover:opacity-[0.08] rounded-full -mr-12 -mt-12 transition-opacity duration-300`} />

                            <div className="space-y-4 relative z-10">
                              {/* Top Bar */}
                              <div className="flex items-center justify-between gap-3">
                                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${path.color} text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300`}>
                                  {getPathIcon(path.icon, "w-6 h-6 text-white")}
                                </div>

                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 px-2.5 py-1 rounded-full border border-slate-200/60 dark:border-slate-800 font-mono">
                                    {detail?.timeEstimate || '8 Mins'}
                                  </span>
                                  <span className="text-[10px] font-bold bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 px-2.5 py-1 rounded-full border border-brand-200 dark:border-brand-800/50 uppercase tracking-wider">
                                    {detail?.difficulty || 'Beginner'}
                                  </span>
                                </div>
                              </div>

                              {/* Title & Description */}
                              <div className="space-y-1.5">
                                <p className="text-[10px] font-black text-brand-600 dark:text-brand-400 uppercase tracking-widest">
                                  {detail?.category || 'Curriculum'}
                                </p>
                                <h3 className="font-display font-black text-xl text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                                  {path.title}
                                </h3>
                                <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 font-medium">
                                  {detail?.overview || path.subtitle}
                                </p>
                              </div>

                              {/* Core Concept Tags */}
                              {detail?.coreConcepts && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {detail.coreConcepts.slice(0, 3).map((concept, cIdx) => (
                                    <span 
                                      key={cIdx} 
                                      className="text-[10px] font-semibold bg-slate-50 dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-800 px-2.5 py-0.5 rounded-md"
                                    >
                                      {concept}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Footer Progress & CTA */}
                            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between relative z-10">
                              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                {completedCount > 0 ? (
                                  <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                                    <CheckCircle2 size={12} /> {completedCount}/{totalSteps} Steps Completed
                                  </span>
                                ) : (
                                  <span>{totalSteps} Guided Curriculum Steps</span>
                                )}
                              </div>

                              <div className="inline-flex items-center gap-1.5 text-xs font-black text-brand-600 dark:text-brand-400 group-hover:translate-x-1 transition-transform">
                                <span>{completedCount > 0 ? 'Resume Course' : 'View Curriculum'}</span>
                                <ArrowRight size={14} />
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-white dark:bg-[#050608] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 space-y-3">
                      <HelpCircle size={28} className="mx-auto text-slate-400" />
                      <h4 className="font-bold text-slate-900 dark:text-white text-base">No matching pathways found</h4>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        Try searching for keywords like "115BAC", "80C", "MSME", or "LTCG", or build a bespoke pathway below.
                      </p>
                    </div>
                  )}

                  {/* Bespoke Pathway Architect (Custom Pathway Generator) */}
                  <div className="bg-white dark:bg-[#050608] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 p-6 md:p-8 space-y-6 shadow-sm">
                    <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100 dark:border-slate-800/60">
                      <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-2xl shrink-0">
                        <Sliders size={20} />
                      </div>
                      <div>
                        <h4 className="font-display font-black text-slate-900 dark:text-white text-base md:text-lg">
                          Bespoke Pathway Architect
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                          Assemble a customized statutory learning and advisory roadmap tailored to your specific financial situation.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      {/* Select Role */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                          Income Profile
                        </label>
                        <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/60 dark:border-slate-800">
                          {(['salaried', 'freelancer', 'business', 'investor'] as const).map((role) => (
                            <button 
                              key={role}
                              type="button"
                              onClick={() => setCustomRole(role)}
                              className={`py-1.5 text-xs font-bold rounded-lg uppercase tracking-wider transition-all ${
                                customRole === role 
                                  ? 'bg-white dark:bg-slate-800 shadow-sm text-slate-900 dark:text-white' 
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
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                          Gross Annual Income (₹)
                        </label>
                        <input
                          type="number"
                          value={customIncomeInput}
                          onChange={(e) => setCustomIncomeInput(e.target.value)}
                          placeholder="e.g. 1500000"
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold outline-none focus:border-indigo-500 text-slate-900 dark:text-white"
                        />
                      </div>

                      {/* Primary Advisory Goal */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                          Primary Financial Mandate
                        </label>
                        <input
                          type="text"
                          value={customGoal}
                          onChange={(e) => setCustomGoal(e.target.value)}
                          placeholder="e.g. HRA exemption & 80C optimization"
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold outline-none focus:border-indigo-500 text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        onClick={handleLaunchCustomWizard}
                        className="w-full md:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20 active:scale-95"
                      >
                        Assemble Bespoke Pathway
                        <ArrowRight size={14} />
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
