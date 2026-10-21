
import { ToolConfig, NewsItem } from './types';

export const TOOLS: ToolConfig[] = [
  // Tax Tools
  {
    id: 'gst_calculator',
    name: 'GST Calculator',
    category: 'tax',
    icon: 'Calculator',
    description: 'Calculate GST inclusive/exclusive amounts and tax components.'
  },
  {
    id: 'income_tax_estimator',
    name: 'Tax Estimator',
    category: 'tax',
    icon: 'FileText',
    description: 'Estimate tax liability for FY 25-26 and FY 26-27 (Finance Act 2025/2026).'
  },
  {
    id: 'capital_gains_calculator',
    name: 'Capital Gains',
    category: 'tax',
    icon: 'TrendingUp',
    description: 'Assess STCG/LTCG as per Finance Act 2025/2026 (12.5% vs 20%).'
  },
  {
    id: 'hra_calculator',
    name: 'HRA Exemption',
    category: 'tax',
    icon: 'Home',
    description: 'Calculate taxable and exempt House Rent Allowance components.'
  },
  {
    id: 'elss_calculator',
    name: 'ELSS Tax Saver',
    category: 'tax',
    icon: 'ShieldCheck',
    description: 'Evaluate tax-saving mutual funds under Section 80C.'
  },
  {
    id: 'tax_minimizer',
    name: 'Tax Minimizer',
    category: 'tax',
    icon: 'Coins',
    description: 'Statutory 100% legal tax minimization and deduction optimizer.'
  },

  // Finance Tools
  {
    id: 'goal_wizard',
    name: 'Goal Architect',
    category: 'finance',
    icon: 'Target',
    description: 'Build a roadmap for major milestones like Retirement or Housing.'
  },
  {
    id: 'sip_planner',
    name: 'Compound Wealth Simulator',
    category: 'finance',
    icon: 'TrendingUp',
    description: 'Advanced SIP, Lumpsum & Hybrid compounding simulator with LTCG tax, inflation parity & milestone goal matching.'
  },
  {
    id: 'nps_calculator',
    name: 'NPS Planner',
    category: 'finance',
    icon: 'Lock',
    description: 'Strategic retirement planning with 80CCD tax benefits.'
  },
  {
    id: 'fd_calculator',
    name: 'FD Analytics',
    category: 'finance',
    icon: 'Landmark',
    description: 'Detailed interest computation for fixed deposits.'
  },
  {
    id: 'loan_emi',
    name: 'Loan Analytics',
    category: 'finance',
    icon: 'Percent',
    description: 'Analyze principal vs interest components of loan repayments.'
  },
  {
    id: 'gratuity_calculator',
    name: 'Gratuity Computation',
    category: 'finance',
    icon: 'Coins',
    description: 'Calculate gratuity payout as per statutory 15/26 rule.'
  },
  {
    id: 'cagr_calculator',
    name: 'CAGR Calculator',
    category: 'finance',
    icon: 'TrendingUp',
    description: 'Calculate Compound Annual Growth Rate for multi-year investments.'
  },
  {
    id: 'inflation_calculator',
    name: 'Inflation Impact',
    category: 'finance',
    icon: 'TrendingDown',
    description: 'Evaluate future purchasing power erosion and inflation parity.'
  },

  // Business Tools
  {
    id: 'startup_runway',
    name: 'Burn & Runway',
    category: 'business',
    icon: 'Activity',
    description: 'Calculate cash runway and operational burn rate metrics.'
  },
  {
    id: 'margin_calculator',
    name: 'Margin & Markup',
    category: 'business',
    icon: 'PieChart',
    description: 'Calculate gross profit margins and unit economics.'
  },
  {
    id: 'break_even',
    name: 'Break-Even Analysis',
    category: 'business',
    icon: 'Scale',
    description: 'Determine sales volume required for profitability.'
  },
  {
    id: 'depreciation_calculator',
    name: 'Depreciation & Asset Modeler',
    category: 'business',
    icon: 'TrendingDown',
    description: 'Companies Act vs Income Tax Act comparison (SLM vs WDV).'
  },
  {
    id: 'lease_vs_buy',
    name: 'Lease vs Buy Evaluator',
    category: 'business',
    icon: 'Scale',
    description: 'NPV & Tax Shield optimization for capital asset acquiring.'
  },
  
  // Compliance
  {
    id: 'compliance_calendar',
    name: 'Regulatory Grid',
    category: 'compliance',
    icon: 'Calendar',
    description: 'Track critical MCA, GST, and Income Tax statutory deadlines.'
  },
  {
    id: 'document_auditor',
    name: 'Forensic PDF Auditor',
    category: 'compliance',
    icon: 'ShieldCheck',
    description: 'Upload bank statements or tax PDFs to analyze discrepancies and statutory risk side-by-side.'
  }
];

export const MOCK_NEWS: NewsItem[] = [
  {
    id: 'fb-it-01',
    title: 'CBDT Circular No. 12/2026: Clarification on Section 87A Tax Rebate & Salaried Income Tax Calculations in New Tax Regime',
    category: 'Direct Tax',
    authority: 'CBDT',
    circularNumber: 'Circular No. 12/2026-IT',
    date: '15-Jul-2026',
    summary: 'CBDT issues operational guidelines for FY 2025-26 & FY 2026-27 confirming full Section 87A rebate for net taxable income up to ₹12 Lakhs under the New Tax Regime. Employers are instructed to adjust TDS on salary (Section 192) accordingly, factoring in the ₹75,000 standard deduction.',
    impactLevel: 'Critical',
    verificationStatus: 'VERIFIED_GOVT_SOURCE',
    verificationHash: 'sha256-cbdt-12-2026-verified',
    sources: [{ uri: 'https://incometaxindia.gov.in', title: 'Income Tax CBDT Portal' }],
    caTake: 'Salaried taxpayers earning up to ₹12.75 Lakhs gross salary can achieve net zero income tax liability.',
    complianceDeadline: '2026-07-31',
    actionRequired: true
  },
  {
    id: 'fb-it-02',
    title: 'Income Tax Notification No. 18/2026: Mandatory Capital Gains Schedule Disclosures for FY 2025-26 Filing',
    category: 'Direct Tax',
    authority: 'CBDT',
    circularNumber: 'Notification No. 18/2026/F.No. 370142',
    date: '02-Jul-2026',
    summary: 'CBDT updates Forms ITR-1, ITR-2, and ITR-3 to include detailed schedules for long-term capital gains on equities, mutual funds, and properties under the unified 12.5% flat-rate amendment.',
    impactLevel: 'High',
    verificationStatus: 'VERIFIED_GOVT_SOURCE',
    verificationHash: 'sha256-cbdt-18-2026-verified',
    sources: [{ uri: 'https://incometaxindia.gov.in', title: 'Income Tax CBDT Portal' }],
    caTake: 'Review capital gains computations to segregate transactions executed prior to 23 July 2024 from subsequent disposals.',
    complianceDeadline: '2026-07-31',
    actionRequired: true
  },
  {
    id: 'fb-gst-01',
    title: 'CBIC Circular No. 241/2026-GST: Operational Directives for Amnesty Scheme Under Section 128A',
    category: 'Indirect Tax',
    authority: 'CBIC',
    circularNumber: 'Circular No. 241/12/2026-GST',
    date: '05-Jul-2026',
    summary: 'CBIC outlines operational procedural mechanisms for availing full waiver of interest and penalty u/s 128A for tax demands pertaining to FY 2017-18, 2018-19, and 2019-20.',
    impactLevel: 'Critical',
    verificationStatus: 'VERIFIED_GOVT_SOURCE',
    verificationHash: 'sha256-cbic-241-2026-verified',
    sources: [{ uri: 'https://cbic-gst.gov.in', title: 'CBIC Official Portal' }],
    caTake: 'Audit all pending show-cause notices u/s 73. Taxpayers can eliminate 100% of penalties and accumulated interest by paying pure principal tax.',
    complianceDeadline: '2026-08-31',
    actionRequired: true
  },
  {
    id: 'fb-gst-02',
    title: 'GST Notification 12/2026-Central Tax: E-Invoicing Threshold Extended to ₹2 Crore Aggregate Turnover',
    category: 'Indirect Tax',
    authority: 'CBIC',
    circularNumber: 'Notification No. 12/2026-CT',
    date: '14-Jun-2026',
    summary: 'Central Board of Indirect Taxes and Customs lowers the mandatory e-invoicing threshold to ₹2 Crore aggregate annual turnover for B2B supplies.',
    impactLevel: 'High',
    verificationStatus: 'VERIFIED_GOVT_SOURCE',
    verificationHash: 'sha256-cbic-12-2026-verified',
    sources: [{ uri: 'https://einvoice1.gst.gov.in', title: 'NIC E-Invoice System' }],
    caTake: 'Businesses with turnover exceeding ₹2 Crores must immediately configure ERP APIs with IRP portals.',
    complianceDeadline: '2026-09-01',
    actionRequired: true
  },
  {
    id: 'fb-corp-01',
    title: 'MCA Circular No. 04/2026: E-Filing of Form CSR-2 and Demat Mandates for Non-Small Private Companies Under Rule 9B',
    category: 'Corporate Law',
    authority: 'MCA',
    circularNumber: 'General Circular 04/2026',
    date: '28-Jun-2026',
    summary: 'Ministry of Corporate Affairs enforces strict penalties for non-small private companies failing to dematerialize securities under Rule 9B of PAS Rules.',
    impactLevel: 'High',
    verificationStatus: 'VERIFIED_GOVT_SOURCE',
    verificationHash: 'sha256-mca-04-2026-verified',
    sources: [{ uri: 'https://www.mca.gov.in', title: 'Ministry of Corporate Affairs Portal' }],
    caTake: 'Ensure all director and promoter physical share certificates are converted into demat accounts via NSDL or CDSL depositories.',
    complianceDeadline: '2026-09-30',
    actionRequired: true
  },
  {
    id: 'fb-rbi-01',
    title: 'RBI Master Direction: Revised Key Fact Statement (KFS) Mandate for Commercial & MSME Loans',
    category: 'Banking & RBI',
    authority: 'RBI',
    circularNumber: 'RBI/2026-27/38 DOR.CRE.REC.19',
    date: '18-Jun-2026',
    summary: 'Reserve Bank of India mandates all Scheduled Commercial Banks and NBFCs to provide standardized Key Fact Statements disclosing all-in Annual Percentage Rates (APR).',
    impactLevel: 'Medium',
    verificationStatus: 'VERIFIED_GOVT_SOURCE',
    verificationHash: 'sha256-rbi-kfs-2026-verified',
    sources: [{ uri: 'https://rbi.org.in', title: 'Reserve Bank of India Portal' }],
    caTake: 'Audit all new loan sanctions to verify APR calculations and eliminate undisclosed processing fees.',
    complianceDeadline: '2026-10-01',
    actionRequired: false
  },
  {
    id: 'fb-sebi-01',
    title: 'SEBI Master Circular: Streamlined Disclosure Norms for High-Value Debt Listed Entities (HVDLE)',
    category: 'SEBI & Markets',
    authority: 'SEBI',
    circularNumber: 'SEBI/HO/DDHS/P/CIR/2026/89',
    date: '01-Jun-2026',
    summary: 'SEBI relaxes continuous corporate governance disclosures for unlisted private entities with listed debt securities under ₹500 Crores.',
    impactLevel: 'Medium',
    verificationStatus: 'VERIFIED_GOVT_SOURCE',
    verificationHash: 'sha256-sebi-hvdle-2026-verified',
    sources: [{ uri: 'https://sebi.gov.in', title: 'Securities and Exchange Board of India' }],
    caTake: 'Provides administrative compliance cost relief for private entities with privately placed debt securities.',
    complianceDeadline: '2026-08-31',
    actionRequired: false
  }
];

export const SUGGESTIONS = [
  {
    title: 'Draft Notice Response',
    description: 'Draft reply to Section 143(1) Intimation.',
    icon: 'FileText',
    prompt: 'Draft a formal statutory response to the Income Tax Department u/s 143(1) contesting a mismatched TDS tax credit from Form 26AS.'
  },
  {
    title: 'Founders Agreement',
    description: 'Draft startup equity vesting agreement.',
    icon: 'ShieldCheck',
    prompt: 'Draft a comprehensive Founders Agreement u/s Indian Contract Act with a 4-year vesting schedule, 1-year cliff, and standard IP assignment clauses.'
  },
  {
    title: 'Model Rent Agreement',
    description: 'Draft 11-month Tenancy Agreement.',
    icon: 'Home',
    prompt: 'Draft a secure 11-month Rent Agreement compliant with the Model Tenancy Act, including a 5% escalation clause and security deposit parameters.'
  },
  {
    title: 'Board Resolution',
    description: 'Draft borrowings approval u/s 179(3)(d).',
    icon: 'Scale',
    prompt: 'Draft a corporate Board Resolution authorizing directors to borrow capital up to specified thresholds u/s 179(3)(d) of the Companies Act 2013.'
  },
  {
    title: 'Capital Gains Tax',
    description: 'Assess impact of 12.5% LTCG and 20% STCG.',
    icon: 'TrendingUp',
    prompt: 'Calculate the LTCG on a property sold for ₹1.2Cr which was bought for ₹45L in 2010. Use the latest Finance Act 2025/2026 rates.'
  },
  {
    title: 'Entity Selection',
    description: 'Compare LLP vs Private Limited.',
    icon: 'FileText',
    prompt: 'Compare LLP and Private Limited companies for a software startup in terms of taxation and compliance burden.'
  }
];

export const GUIDED_PATHS = [
  {
    id: 'tax_mastery',
    title: 'Tax Optimization',
    subtitle: 'Learn New vs Old Regime',
    icon: 'ShieldCheck',
    color: 'from-blue-600 to-indigo-600',
    prompt: 'I want to master my tax planning. Can you explain the detailed differences between the New and Old Tax Regimes for FY 2025-26 and FY 2026-27, specifically for someone with my income profile, and recommend which one offers better statutory benefits?'
  },
  {
    id: 'wealth_builder',
    title: 'Wealth Engineering',
    subtitle: 'Compound Growth Secrets',
    icon: 'TrendingUp',
    color: 'from-indigo-500 to-purple-500',
    prompt: 'Guide me on building long-term wealth. Based on my current assets and risk appetite, what should my ideal asset allocation look like to beat inflation by at least 3%? Also, explain the role of ELSS and NPS in this strategy.'
  },
  {
    id: 'compliance_pro',
    title: 'Entity Compliance',
    subtitle: 'ROC, GST & Audit Ready',
    icon: 'Landmark',
    color: 'from-amber-500 to-orange-500',
    prompt: 'I need a clear roadmap for my business compliance. What are the critical ROC, GST, and Income Tax filing deadlines for my entity type in the next 6 months? Help me understand the penalties for non-compliance under Section 43B(h).'
  },
  {
    id: 'startup_scale',
    title: 'Startup Dynamics',
    subtitle: 'Unit Economics & Burn',
    icon: 'Zap',
    color: 'from-rose-500 to-pink-500',
    prompt: 'Help me analyze my business health. Walk me through calculating my unit economics, gross margins, and current runway. What strategic steps should I take to improve my cash efficiency ratio?'
  }
];

export interface AIModelOption {
  key: string;
  name: string;
  badge?: string;
  description: string;
}

export const AVAILABLE_AI_MODELS: AIModelOption[] = [
  { 
    key: 'openrouter/free', 
    name: 'Personal CFO RAG', 
    badge: 'Default',
    description: 'Auto-routing statutory RAG cluster across top available foundation models.'
  },
  { 
    key: 'auto', 
    name: 'Auto-Select (Best at Moment)', 
    badge: 'Dynamic Auto',
    description: 'Intelligently analyzes query complexity and model health in real-time to auto-select the fastest working model.'
  },
  { 
    key: 'nvidia/nemotron-3.5-lightning:free', 
    name: 'Nvidia Nemotron 3.5 Lightning', 
    description: 'Optimized high-speed enterprise model for commercial contracts, tax computations, and analytical modeling.'
  },
  { 
    key: 'nvidia/nemotron-3-ultra-550b-a55b:free', 
    name: 'Nvidia Nemotron 3 Ultra 550B', 
    description: '550B ultra-scale frontier intelligence for statutory dispute strategy and intricate tax structuring.'
  },
  { 
    key: 'nvidia/nemotron-3.5-super-vl:free', 
    name: 'Nvidia Nemotron 3.5 Super VL', 
    description: '1M-context multimodal & statutory reasoning powerhouse for document analysis and corporate advisory.'
  },
  { 
    key: 'minimax/minimax-m3.1-flash:free', 
    name: 'MiniMax M3.1 Flash', 
    description: '1M-context high-speed reasoning model for Indian direct tax, GST regulations, and statutory drafting.'
  },
  { 
    key: 'poolside/laguna-s-2.1:free', 
    name: 'Poolside Laguna S 2.1', 
    description: 'Low-latency 262K-context engineering & financial synthesis model for instant structured advisory.'
  },
  { 
    key: 'dots-studio/dots-3-note-preview:free', 
    name: 'Dots 3 Note Preview', 
    description: '512K-context executive note & legal synthesis model for comprehensive CFO briefings and deeds.'
  },
  { 
    key: 'cohere/north-mini-code:free', 
    name: 'Cohere North Mini', 
    description: '256K-context enterprise analytical model for precise tax calculations and compliance checklists.'
  },
  { 
    key: 'liquid/lfm-2.5-2.6b:free', 
    name: 'LiquidAI LFM 2.5', 
    description: 'Fluid foundation model optimized for rapid statutory lookups and concise executive summaries.'
  }
];



