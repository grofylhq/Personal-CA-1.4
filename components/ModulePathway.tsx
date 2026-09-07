import React, { useState } from 'react';
import { 
  BookOpen, Compass, CheckCircle2, ChevronRight, HelpCircle, 
  MessageSquare, Sparkles, Award, Shield, Library, ListTodo, AlertCircle, ArrowRight
} from 'lucide-react';

interface ModulePathwayProps {
  toolId: string;
  toolName: string;
  onConsult: (prompt: string) => void;
}

interface PathwayStep {
  title: string;
  description: string;
  statutoryRef?: string;
  keyTakeaway: string;
}

interface PathwayData {
  overview: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  timeEstimate: string;
  coreConcepts: string[];
  steps: PathwayStep[];
  faqs: { question: string; answer: string }[];
  consultationPrompt: string;
}

const MODULE_PATHWAYS: Record<string, PathwayData> = {
  gst_calculator: {
    overview: "Master the structure of Goods and Services Tax (GST) in India, including the distinction between CGST, SGST, and IGST, tax invoice mandates, and critical rules for Input Tax Credit (ITC) claiming.",
    difficulty: "Beginner",
    timeEstimate: "8 Mins",
    coreConcepts: ["Dual GST Structure", "Input Tax Credit (ITC)", "Destination-based Consumption Tax"],
    steps: [
      {
        title: "Intra-State vs Inter-State Supply",
        description: "For transactions within the same State, CGST (Central GST) and SGST (State GST) are levied in equal halves. For cross-border transactions between two States or Import/Export, IGST (Integrated GST) is charged fully to the Central Govt.",
        statutoryRef: "IGST Act Section 7 & 8",
        keyTakeaway: "Always check the supplier's location and place of supply before deciding which tax to charge."
      },
      {
        title: "Understanding GST Tax Slabs",
        description: "GST is structured into four primary tax slabs: 5% (essentials), 12% (standard utilities), 18% (most services and manufactured goods), and 28% (luxury/sin items + cess). Some essentials are zero-rated or exempt.",
        statutoryRef: "CGST Act Section 9",
        keyTakeaway: "Using the correct HSN / SAC code is legally mandatory to determine the appropriate rate."
      },
      {
        title: "Input Tax Credit (ITC) Eligibility",
        description: "ITC allows you to offset the GST you paid on business purchases (Inputs) against the GST you collect on sales (Outputs). However, under Section 17(5), certain items like motor vehicles or food/beverages are blocked from ITC claiming.",
        statutoryRef: "CGST Act Section 16 & 17(5)",
        keyTakeaway: "Ensure suppliers file GSTR-1 on time; otherwise, the credit won't reflect in your GSTR-2B and cannot be claimed."
      }
    ],
    faqs: [
      {
        question: "Is GST registration mandatory for all businesses?",
        answer: "No, it is mandatory if your annual aggregate turnover exceeds ₹40 Lakhs for goods (₹20 Lakhs for special category states) or ₹20 Lakhs for services (₹10 Lakhs for special category states)."
      },
      {
        question: "What is Reverse Charge Mechanism (RCM)?",
        answer: "Under RCM, the liability to pay tax is on the recipient of goods or services instead of the supplier, commonly applicable to imports or services from unregistered dealers."
      }
    ],
    consultationPrompt: "I am using the GST Calculator. I would like a deep-dive consultation on setting up my business GST workflow. Specifically, help me understand the compliance process for GSTR-1/3B filing, how to safely verify vendor compliance for GSTR-2B reconciliation, and whether I can claim input tax credit for my recent office lease and IT hardware purchases."
  },
  income_tax_estimator: {
    overview: "Gain comprehensive clarity on the historic paradigm shift between the Old Tax Regime with deductions vs the concessionary New Tax Regime updated by Finance Act 2025/2026.",
    difficulty: "Beginner",
    timeEstimate: "10 Mins",
    coreConcepts: ["Section 115BAC", "Deductions Sacrifice", "Marginal Tax Rebate"],
    steps: [
      {
        title: "The New Tax Regime (Default Option)",
        description: "Under Section 115BAC, the New Regime offers lower progressive slabs but completely sacrifices standard deductions like 80C, 80D, and HRA. However, standard deduction of ₹75,000 and Section 80CCD(2) (employer's NPS) remain allowed.",
        statutoryRef: "Income Tax Act Sec 115BAC",
        keyTakeaway: "It is now the auto-default regime. If you wish to claim deductions, you must explicitly opt-out into the Old Regime during filing."
      },
      {
        title: "The Old Tax Regime (Deductions Model)",
        description: "The Old Regime retains standard tax slabs (up to 30% above ₹10L) but permits major exemptions: Section 80C (up to ₹1.5L), 80D (up to ₹25k/₹50k), Section 24(b) Home Loan Interest (up to ₹2L), and HRA exemptions.",
        statutoryRef: "Income Tax Act Sec 80C, 80D, 24(b)",
        keyTakeaway: "Best suited for individuals with heavy investments, active home loans, or renting premium apartments in metro cities."
      },
      {
        title: "Section 87A Rebate Explained",
        description: "For taxable income below specified thresholds, Section 87A offers a full rebate, rendering taxes zero. Under the New Regime, if taxable income is within the rebate limit, the entire liability is zero, supplemented by marginal relief if you exceed the limit slightly.",
        statutoryRef: "Income Tax Act Sec 87A",
        keyTakeaway: "A small salary increase of ₹10,000 above the rebate limit can trigger high taxes, making 'Marginal Relief' calculation vital."
      }
    ],
    faqs: [
      {
        question: "Can I switch regimes every financial year?",
        answer: "Salaried individuals without business income can choose and switch between the Old and New regimes every year at the time of filing their return. Individuals with business/professional income get only one lifetime switch."
      },
      {
        question: "What is the standard deduction for FY 2025-26?",
        answer: "The Standard Deduction from salary income stands at ₹75,000 under the New Regime and ₹50,000 under the Old Regime."
      }
    ],
    consultationPrompt: "I want a personal income tax consultation. My current gross annual income is reflected in my estimator. Please analyze whether the New Regime under Section 115BAC or the Old Regime with Section 80C/80D/24(b) deductions is mathematically superior for my profile, and suggest specific tax-saving investments to narrow the gap."
  },
  tax_minimizer: {
    overview: "Step-by-step statutory strategy blueprint to safely and legally minimize your tax liability under Indian direct tax codes using fully validated deductions.",
    difficulty: "Intermediate",
    timeEstimate: "12 Mins",
    coreConcepts: ["Chapter VI-A Deductions", "Corporate NPS 80CCD(2)", "Tax Arbitrage"],
    steps: [
      {
        title: "Section 80C Optimization",
        description: "Maximize the ₹1.5 Lakh ceiling under Sec 80C. Key avenues include EPF (salary deduction), Public Provident Fund (PPF) for risk-free compounding, ELSS (mutual funds with a 3-year lock-in), and school fees.",
        statutoryRef: "Income Tax Act Sec 80C",
        keyTakeaway: "ELSS has the shortest lock-in period (3 years) among all tax-saving options and historical equity exposure benefits."
      },
      {
        title: "The Section 80D Health Buffer",
        description: "Secure deductions for health insurance premium paid for self, spouse, and dependent kids (up to ₹25,000), plus an additional deduction for dependent parents (up to ₹25,000, or ₹50,000 if they are senior citizens).",
        statutoryRef: "Income Tax Act Sec 80D",
        keyTakeaway: "Includes up to ₹5,000 for preventive health check-ups within the overall limits."
      },
      {
        title: "The Double NPS Benefit",
        description: "You can deduct an extra ₹50,000 voluntary contribution under Sec 80CCD(1B) in the Old Regime. Additionally, corporate employees can claim up to 10% of their basic salary under Sec 80CCD(2) for employer contributions, valid in BOTH regimes.",
        statutoryRef: "Sec 80CCD(1B) & 80CCD(2)",
        keyTakeaway: "Corporate NPS (80CCD(2)) is one of the most powerful 'hidden' statutory tax benefits available to salaried individuals."
      }
    ],
    faqs: [
      {
        question: "Are capital gains exempt from direct deductions?",
        answer: "Yes, standard deductions like Section 80C cannot be used to offset Short-Term or Long-Term Capital Gains. Capital gains have separate statutory exemptions (e.g., Section 54)."
      },
      {
        question: "Is there a limit on standard home loan principal repayment?",
        answer: "Principal repayment of home loans falls under the overall ₹1.5L limit of Section 80C, while interest is deducted separately under Section 24(b) up to ₹2 Lakhs."
      }
    ],
    consultationPrompt: "I am using the Tax Minimizer tool. Please act as my personal chartered accountant and draft a customized tax minimization blueprint. Specifically, guide me on restructuring my salary structure (adding HRA, corporate NPS, standard food coupons) and plan an investment schedule across ELSS, PPF, and Health Insurance to drop my effective tax rate as close to zero as legally possible."
  },
  capital_gains_calculator: {
    overview: "Understand the complex new rules for Short-Term (STCG) and Long-Term Capital Gains (LTCG) following the historical indexation changes by the Finance Act.",
    difficulty: "Advanced",
    timeEstimate: "11 Mins",
    coreConcepts: ["Indexation Abolishment", "12.5% LTCG Flat Rate", "Holding Period Thresholds"],
    steps: [
      {
        title: "Holding Periods Classifications",
        description: "To classify as Long-Term: Equity shares and equity mutual funds must be held for > 12 months. Real estate/immovable property and unlisted shares must be held for > 24 months. Debt mutual funds are now taxed at slab rates regardless of holding period.",
        statutoryRef: "Income Tax Act Sec 2(42A)",
        keyTakeaway: "Holding assets even 1 day short of the threshold changes tax rates from LTCG (12.5%) to STCG (slab rate or 20%)."
      },
      {
        title: "Abolition of Indexation on Real Estate",
        description: "Finance Act 2024/2025 abolished indexation benefits for property acquired after July 2024, lowering LTCG to a flat 12.5% (down from 20%). For properties acquired before July 2024, taxpayers can choose between 20% with indexation or 12.5% without indexation.",
        statutoryRef: "Section 112 Amendment",
        keyTakeaway: "Always compute both routes for grandfathered property to choose the legally optimal tax liability."
      },
      {
        title: "Section 54 series Reinvestment Exemptions",
        description: "You can fully avoid LTCG tax on property if you reinvest the gains/proceeds to purchase another residential house under Section 54 (or Sec 54F for non-residential assets) within 2 years, or buy National Highway Authority Bonds under Sec 54EC.",
        statutoryRef: "Income Tax Act Sec 54, 54EC, 54F",
        keyTakeaway: "The Section 54EC bond limit is strictly capped at ₹50 Lakhs per financial year, requiring safe timing of sale."
      }
    ],
    faqs: [
      {
        question: "Is there a basic exemption limit on equity LTCG?",
        answer: "Yes, LTCG on listed equity shares is exempt up to ₹1.25 Lakhs in a financial year (increased from ₹1 Lakh by Finance Act 2024)."
      },
      {
        question: "What are the STCG tax rates?",
        answer: "Listed equities face a flat 20% STCG. Real estate and unlisted shares face STCG according to your personal income tax slab rate."
      }
    ],
    consultationPrompt: "I am using the Capital Gains Calculator. I have realized major capital gains (or plan to sell an asset shortly). Please consult me on minimizing my capital gains tax liability, detailing how I can leverage Section 54/54F reinvestment options, how to register a Capital Gains Account Scheme (CGAS) to hold funds before purchasing a new property, and how tax-loss harvesting can offset my stock portfolio gains."
  },
  startup_runway: {
    overview: "Deepen your operational financial knowledge. Learn to manage burn rates, accurately compute cash runways, and structure legal and financial unit economics for early-stage startups.",
    difficulty: "Advanced",
    timeEstimate: "15 Mins",
    coreConcepts: ["Gross vs Net Burn Rate", "Cash Runway Months", "Operational Cash Efficiency"],
    steps: [
      {
        title: "Define Gross Burn vs Net Burn",
        description: "Gross Burn is the absolute total of cash leaving the company monthly (salary, server, rent, marketing). Net Burn is Gross Burn minus any cash inflows (revenue). Runway is calculated purely on Net Burn.",
        statutoryRef: "Accounting Standard (AS) 3 - Cash Flow Statements",
        keyTakeaway: "High revenue but astronomical gross burn can make a startup incredibly fragile if funding environments freeze."
      },
      {
        title: "The 18-Month Rule of Capitalization",
        description: "Early-stage startups should ideally target keeping a minimum of 18 months of cash runway. This accounts for 6 months of active product iteration, 6 months of customer growth, and a 6-month buffer to complete standard Series seed/A fundraising cycles.",
        statutoryRef: "Venture Financing Standards",
        keyTakeaway: "When runway drops below 9 months, fundraising or severe operational cost-cutting must be triggered immediately."
      },
      {
        title: "Statutory compliances for Startups",
        description: "Ensure that TDS on vendor payments (Sec 194C/J), GST filings (GSTR-1/3B), and Provident Fund (PF/ESI) obligations are met. Failure to pay statutory dues in time results in severe personal liability for directors.",
        statutoryRef: "Companies Act 2013 Section 166",
        keyTakeaway: "Keep a dedicated 'statutory cash reserve' that is never merged with daily operational cash."
      }
    ],
    faqs: [
      {
        question: "What is the Cash Efficiency Ratio?",
        answer: "It measures how much revenue is generated for every dollar of net burn. A ratio above 1.5 indicates excellent growth efficiency."
      },
      {
        question: "Are early-stage startups exempt from Income Tax?",
        answer: "DPIIT-recognized startups can claim a 100% tax holiday for 3 consecutive years out of their first 10 years under Section 80-IAC, provided their turnover doesn't exceed ₹100 Crore."
      }
    ],
    consultationPrompt: "I am modeling my startup's finances. Based on my runway data, please act as a virtual CFO. Review my operational burn, explain options to optimize unit economics, structure employee stock options (ESOP) pools efficiently from a tax standpoint for India, and provide a legal checklist to qualify for DPIIT Section 80-IAC tax exemption benefits."
  },
  compliance_calendar: {
    overview: "Master the regulatory grid of corporate law, indirect taxation, and direct taxation in India to prevent expensive delayed-filing penalties.",
    difficulty: "Intermediate",
    timeEstimate: "9 Mins",
    coreConcepts: ["ROC Filing Mandates", "TDS/TCS Deadlines", "Statutory Penalties"],
    steps: [
      {
        title: "Monthly GST Filing Ritual",
        description: "GSTR-1 (outward supplies declaration) is due by the 11th of the following month. GSTR-3B (summary return and tax payment) is due by the 20th. Missing these blocks your customers from claiming GSTR-2B Input Tax Credit.",
        statutoryRef: "GST Rules 59 & 61",
        keyTakeaway: "Late fees accumulate automatically at ₹50/day (₹20/day for NIL returns), and interest of 18% is levied on net cash tax liability."
      },
      {
        title: "Quarterly TDS Compliances",
        description: "TDS payments are due by the 7th of every subsequent month. Quarterly TDS returns (Form 24Q for salary, Form 26Q for non-salary) must be filed within 30 days of the end of each quarter.",
        statutoryRef: "Income Tax Act Section 200(3)",
        keyTakeaway: "Late filing of TDS returns attracts a non-negotiable statutory fine of ₹200/day under Section 234E."
      },
      {
        title: "ROC Annual Return Mandates",
        description: "Every registered private limited company must file its financial statements in Form AOC-4 (within 30 days of AGM) and its annual return in Form MGT-7 (within 60 days of AGM).",
        statutoryRef: "Companies Act Sec 92 & 137",
        keyTakeaway: "Delayed ROC filing incurs an astronomical penalty of ₹100 per day per form with zero cap, leading to potential director disqualification."
      }
    ],
    faqs: [
      {
        question: "What is Section 43B(h) of the Income Tax Act?",
        answer: "A highly critical clause requiring companies to pay Micro and Small Enterprises (MSMEs) within 15 days (or 45 days if written agreement exists). Failure to do so means the expense is disallowed as a deduction for that year."
      },
      {
        question: "When is Advance Tax due?",
        answer: "Due in four instalments: 15% by June 15, 45% by September 15, 75% by December 15, and 100% by March 15 of the financial year."
      }
    ],
    consultationPrompt: "I am reviewing my regulatory compliance schedule. Please audit my filing requirements, outline a detailed tax calendar for my specific business structure (LLP/Pvt Ltd/Sole Proprietor), and consult me on how to prevent audits under Section 44AB and handle compliance challenges under Section 43B(h) for vendors."
  }
};

export const ModulePathway: React.FC<ModulePathwayProps> = ({ toolId, toolName, onConsult }) => {
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [selectedFaq, setSelectedFaq] = useState<number | null>(null);

  const pathway = MODULE_PATHWAYS[toolId] || {
    overview: `This study pathway provides a foundational guide to understanding the regulatory, accounting, and legal aspects of the ${toolName} module.`,
    difficulty: "Beginner" as const,
    timeEstimate: "5 Mins",
    coreConcepts: ["Regulatory Framework", "Financial Calculation", "Best Practices"],
    steps: [
      {
        title: "Understand the Core Concept",
        description: `Learn how the calculations in ${toolName} are structured. Check statutory guidelines, rates, or standard industry models that govern this module's calculations.`,
        keyTakeaway: "Ensure you have exact financial statements or parameter files before beginning calculations."
      },
      {
        title: "Input Precise Financial Parameters",
        description: "Input exact values into the calculator. Avoid guessing or round-off errors since minor parameter changes can dramatically affect statutory outcomes or projections.",
        keyTakeaway: "Double check all entries; verify if they are monthly, quarterly, or annual metrics."
      },
      {
        title: "Apply Optimization Strategies",
        description: "Leverage standard statutory deductions, restructure allocations, or perform scenarios to find the mathematically and legally optimal configurations.",
        keyTakeaway: "Compare multiple scenarios to optimize your corporate, taxation, or personal net worth outcomes."
      }
    ],
    faqs: [
      {
        question: `How accurate is this ${toolName} calculations tool?`,
        answer: "The calculations adhere to the latest statutory guidelines (including the Finance Acts). However, we recommend consulting our virtual CA or a licensed expert before making final tax filings or investment transfers."
      }
    ],
    consultationPrompt: `I am using the ${toolName} module and would like a professional advisory consultation. Please analyze my current parameters, explain the key regulatory implications of this module, and draft a step-by-step action plan to optimize my financial outcomes.`
  };

  const totalSteps = pathway.steps.length;
  const completedCount = Object.values(completedSteps).filter(Boolean).length;
  const progressPercent = Math.round((completedCount / totalSteps) * 100);

  const toggleStep = (index: number) => {
    setCompletedSteps(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-800 dark:text-slate-100 pb-16">
      
      {/* Intro Header */}
      <div className="bg-gradient-to-br from-brand-500/10 to-indigo-500/10 dark:from-brand-500/5 dark:to-indigo-500/5 p-4 rounded-2xl border border-brand-500/10 dark:border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-brand-500/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
        <div className="flex items-center gap-2 mb-2">
          <BookOpen className="text-brand-500 w-4 h-4" />
          <span className="text-[10px] font-black uppercase tracking-widest text-brand-600 dark:text-brand-400">Study & Learn Pathway</span>
          <span className="ml-auto text-[9px] font-bold bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/10 px-2 py-0.5 rounded-full text-slate-500">
            {pathway.timeEstimate}
          </span>
        </div>
        <h3 className="text-base font-bold font-display text-slate-900 dark:text-white leading-tight">
          Guided Learning: {toolName}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed font-medium">
          {pathway.overview}
        </p>

        {/* Info Stats */}
        <div className="flex items-center gap-4 mt-3.5 pt-3 border-t border-slate-200/50 dark:border-white/5 text-[10px]">
          <div>
            <span className="text-slate-400 font-bold uppercase tracking-wider block">Difficulty</span>
            <span className="text-slate-700 dark:text-slate-300 font-black">{pathway.difficulty}</span>
          </div>
          <div>
            <span className="text-slate-400 font-bold uppercase tracking-wider block">Core Concept focus</span>
            <span className="text-slate-700 dark:text-slate-300 font-black">{pathway.coreConcepts.join(" • ")}</span>
          </div>
        </div>
      </div>

      {/* Progress tracker */}
      <div className="bg-slate-50 dark:bg-white/[0.01] p-3.5 rounded-xl border border-slate-200/60 dark:border-white/5">
        <div className="flex justify-between items-center mb-1.5 text-[10px] font-bold uppercase tracking-wider">
          <span className="text-slate-500 flex items-center gap-1.5">
            <ListTodo size={12} className="text-brand-500" /> Pathway Progress
          </span>
          <span className="text-brand-500 font-black">{completedCount}/{totalSteps} Completed ({progressPercent}%)</span>
        </div>
        <div className="w-full h-1.5 bg-slate-200/50 dark:bg-white/5 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-brand-500 to-indigo-500 rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Steps checklist */}
      <div className="space-y-3.5">
        <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
          <Compass size={12} className="text-brand-500" /> Structured Curriculum Steps
        </h4>

        <div className="space-y-3">
          {pathway.steps.map((step, idx) => (
            <div 
              key={idx}
              className={`group flex items-start gap-3 p-3.5 rounded-xl border transition-all duration-300 ${
                completedSteps[idx] 
                  ? 'bg-emerald-500/[0.02] border-emerald-500/20 dark:border-emerald-500/10' 
                  : 'bg-white dark:bg-slate-900/40 border-slate-200/60 dark:border-white/5 hover:border-brand-500/30'
              }`}
            >
              <button 
                onClick={() => toggleStep(idx)}
                className="mt-0.5 shrink-0 transition-transform active:scale-90"
                aria-label={`Mark step ${idx + 1} completed`}
              >
                <CheckCircle2 
                  size={18} 
                  className={`transition-colors ${
                    completedSteps[idx] 
                      ? 'text-emerald-500 fill-emerald-500/10' 
                      : 'text-slate-300 dark:text-slate-700 group-hover:text-brand-500'
                  }`} 
                />
              </button>

              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[9px] font-black bg-brand-500/10 text-brand-600 dark:text-brand-400 px-1.5 py-0.5 rounded uppercase tracking-wider">
                    Step {idx + 1}
                  </span>
                  <h5 className="font-bold text-slate-900 dark:text-white text-xs tracking-tight">
                    {step.title}
                  </h5>
                  {step.statutoryRef && (
                    <span className="text-[8px] font-black text-slate-400 border border-slate-200 dark:border-white/5 px-1 py-0.5 rounded bg-slate-50 dark:bg-slate-950 font-mono">
                      {step.statutoryRef}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  {step.description}
                </p>

                {/* Key takeaway indicator */}
                <div className="mt-2 bg-slate-50 dark:bg-white/[0.02] p-2 rounded-lg border border-slate-100 dark:border-white/5 text-[10px] flex items-start gap-1.5 font-medium text-slate-600 dark:text-slate-400">
                  <Sparkles size={11} className="text-brand-500 mt-0.5 shrink-0" />
                  <span>
                    <strong className="text-slate-800 dark:text-slate-200 font-bold">CA Best Practice:</strong> {step.keyTakeaway}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Frequently Asked Questions */}
      {pathway.faqs && pathway.faqs.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
            <HelpCircle size={12} className="text-brand-500" /> Key Study Q&A
          </h4>
          <div className="space-y-2">
            {pathway.faqs.map((faq, idx) => (
              <div 
                key={idx}
                className="bg-white dark:bg-slate-900/30 border border-slate-200/50 dark:border-white/5 rounded-xl overflow-hidden transition-all"
              >
                <button
                  onClick={() => setSelectedFaq(selectedFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between p-3 text-left font-bold text-xs text-slate-800 dark:text-slate-100 hover:bg-slate-50/50 dark:hover:bg-white/[0.01]"
                >
                  <span className="pr-4">{faq.question}</span>
                  <ChevronRight 
                    size={14} 
                    className={`text-slate-400 transition-transform duration-200 ${selectedFaq === idx ? 'rotate-90 text-brand-500' : ''}`} 
                  />
                </button>
                {selectedFaq === idx && (
                  <div className="p-3 pt-0 border-t border-slate-100 dark:border-white/5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed bg-slate-50/30 dark:bg-white/[0.005]">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Consulting Call-To-Action (CTA) */}
      <div className="p-4 bg-gradient-to-br from-indigo-600 to-brand-600 text-white rounded-2xl shadow-lg border border-indigo-500 relative overflow-hidden">
        {/* Background graphic */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.15),transparent)]" />
        <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-white/5 rounded-full blur-xl" />

        <div className="relative z-10 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <MessageSquare size={12} className="text-white" />
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest text-white/90">Personal Advisory Desk</span>
          </div>

          <div className="space-y-1">
            <h4 className="font-bold text-sm tracking-tight">Ready to consult on this pathway?</h4>
            <p className="text-[11px] text-white/80 leading-relaxed font-medium">
              Launch an immediate advisory session with our CA assistant. Your calculator inputs and this pathway progress will be analyzed to generate statutory recommendations.
            </p>
          </div>

          <button
            onClick={() => onConsult(pathway.consultationPrompt)}
            className="w-full mt-1.5 py-2 px-4 rounded-xl bg-white text-indigo-950 font-black text-[10px] uppercase tracking-widest hover:bg-indigo-50 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 shadow-md shadow-indigo-950/20"
          >
            Consult CA Advisor on {toolName}
            <ArrowRight size={12} />
          </button>
        </div>
      </div>

    </div>
  );
};
