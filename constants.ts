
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
    id: 'startup_opportunities',
    name: 'Startup Opportunities',
    category: 'business',
    icon: 'Zap',
    description: 'Discover real-time DPIIT grants, elite accelerators, and VC programs.'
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
    id: '1',
    title: 'GST Council Proposes Threshold Adjustments',
    category: 'Indirect Tax',
    date: 'Recent',
    summary: 'New proposals aim to simplify compliance for small-scale exporters through enhanced digitisation.',
    impactLevel: 'High'
  },
  {
    id: '2',
    title: 'MCA V3 Portal Update',
    category: 'Corporate Law',
    date: 'Recent',
    summary: 'Key updates in filing procedures for annual returns and financial statements announced by the Ministry.',
    impactLevel: 'Medium'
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
    color: 'from-brand-500 to-emerald-500',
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
