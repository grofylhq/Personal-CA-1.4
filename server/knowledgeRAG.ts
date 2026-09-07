/**
 * Structured 4-Tier Knowledge Base RAG Engine for Personal CA Backend
 * Provides hierarchical regulatory, statutory, compliance, client intelligence, and grounding facts.
 */

export interface KnowledgeNode {
  id: string;
  tier: 'Tier 1' | 'Tier 2' | 'Tier 3' | 'Tier 4';
  category: string;
  title: string;
  authority: string;
  updateFrequency: string;
  details: string;
  keyActsAndSections: string[];
  sampleQueries: string[];
  tags: string[];
}

export const STRUCTURED_KNOWLEDGE_BASE: KnowledgeNode[] = [
  // --- TIER 1: STATUTORY & REGULATORY FRAMEWORKS ---
  {
    id: 'rag-stat-direct-tax',
    tier: 'Tier 1',
    category: 'Statutory Frameworks',
    title: 'Direct Taxes (Income Tax Act 1961 & Finance Acts 2025/2026)',
    authority: 'Central Board of Direct Taxes (CBDT)',
    updateFrequency: 'Annual Finance Act & Real-Time Statutory Circulars',
    details: 'Primary legal governing statute for personal, HUF, firm, and corporate income tax. Includes Section 115BAC (New Tax Regime with standard deduction ₹75,000 & revised slabs: Up to ₹4L Nil, ₹4L-₹8L 5% with Section 87A rebate up to ₹12L net taxable income, ₹8L-₹12L 10%, ₹12L-₹16L 15%, ₹16L-₹20L 20%, ₹20L-₹24L 25%, >₹24L 30%), Section 80C/80D/80G deductions (Old Regime), Capital Gains (LTCG u/s 112A @12.5% flat with ₹1.25L exemption, STCG u/s 111A @20%), Section 44AB Tax Audit limits (₹1 Cr / ₹10 Cr if cash receipts <=5%), Section 44AD/44ADA Presumptive Taxation (6%/8% or 50% up to ₹75L), Section 43B(h) MSME payment 15/45 days rule, and TDS/TCS provisions u/s 194C/194Q/206C.',
    keyActsAndSections: ['IT Act 1961', 'Sec 115BAC', 'Sec 87A', 'Sec 80C', 'Sec 80D', 'Sec 112A', 'Sec 111A', 'Sec 44AB', 'Sec 44AD/ADA', 'Sec 43B(h)', 'Sec 194C/194Q'],
    sampleQueries: [
      'Calculate capital gains tax under new rules for ₹5L LTCG on equity mutual funds',
      'What are the Section 115BAC tax slab rates for FY 2025-26 / FY 2026-27?',
      'How does Section 43B(h) disallowance work for payments delayed to MSME vendors?'
    ],
    tags: ['Direct Tax', 'Income Tax', '115BAC', 'CBDT', 'LTCG', 'TDS', 'MSME 43Bh', 'Section 87A']
  },
  {
    id: 'rag-stat-indirect-tax',
    tier: 'Tier 1',
    category: 'Statutory Frameworks',
    title: 'Indirect Taxes (CGST / IGST / SGST Act 2017 & GST Rules)',
    authority: 'Central Board of Indirect Taxes and Customs (CBIC) & GST Council',
    updateFrequency: 'Monthly GST Council Circulars & Portal Notifications',
    details: 'Governs supply of goods and services across India. Includes Input Tax Credit (ITC) eligibility & conditions u/s 16, Section 17(5) blocked credit restrictions, Reverse Charge Mechanism (RCM) u/s 9(3) for legal/director/freight services, Composition Scheme u/s 10, E-Invoicing mandatory thresholds (₹5 Cr+), GSTR-1/3B/9/9C reconciliation rules against GSTR-2B, Section 73/74 show cause notice protocols, and GST Appellate Tribunal (GSTAT) procedures.',
    keyActsAndSections: ['CGST Act 2017', 'IGST Act 2017', 'Sec 16 ITC', 'Sec 17(5) Blocked Credit', 'Sec 9(3) RCM', 'Sec 10 Composition', 'GSTR-3B', 'GSTR-2B', 'E-Invoicing'],
    sampleQueries: [
      'Am I eligible for Input Tax Credit on office hardware and software subscriptions under GST?',
      'What are the mandatory conditions for claiming ITC u/s 16(2) matching GSTR-2B?',
      'How do I file GSTR-3B with RCM liabilities for director remuneration?'
    ],
    tags: ['Indirect Tax', 'GST', 'CBIC', 'ITC', 'GSTR-3B', 'RCM', 'GSTR-2B', 'Blocked Credit']
  },
  {
    id: 'rag-stat-corporate-law',
    tier: 'Tier 1',
    category: 'Statutory Frameworks',
    title: 'Corporate & Company Law (Companies Act 2013 & LLP Act 2008)',
    authority: 'Ministry of Corporate Affairs (MCA) & Registrar of Companies (ROC)',
    updateFrequency: 'Quarterly MCA21 System Updates & Rule Revisions',
    details: 'Governs corporate formation, Director Identification Numbers (DIN), Annual Return filings (Form AOC-4, Form MGT-7), Form MSME-1 biannual reporting, Board Resolutions u/s 179(3), Audit Trail enforcement in accounting software, Related Party Transactions u/s 188, and Limited Liability Partnership (LLP) Form 11 / Form 8 filings.',
    keyActsAndSections: ['Companies Act 2013', 'LLP Act 2008', 'Form AOC-4', 'Form MGT-7', 'Form MSME-1', 'Audit Trail', 'CARO 2020', 'Sec 188 RPT', 'Sec 179(3)'],
    sampleQueries: [
      'What are the compliance due dates and required ROC forms for annual filing of a Private Limited Company?',
      'Is audit trail mandatory in tally/zoho accounting software under MCA rules?',
      'How do I file LLP Form 11 and Form 8 for annual compliance?'
    ],
    tags: ['MCA', 'ROC', 'Companies Act', 'AOC-4', 'MGT-7', 'LLP', 'Audit Trail', 'MSME-1']
  },
  {
    id: 'rag-stat-rbi-fema',
    tier: 'Tier 1',
    category: 'Statutory Frameworks',
    title: 'Banking, Foreign Exchange & Forex (RBI & FEMA Regulations)',
    authority: 'Reserve Bank of India (RBI)',
    updateFrequency: 'Weekly RBI Bulletins & Master Directions',
    details: 'Governs cross-border remittances, Liberalised Remittance Scheme (LRS) $250,000 annual cap per financial year, TCS rates on foreign remittances u/s 206C(1G) (20% above ₹7L for foreign investments/travel, 5% for education/medical), Foreign Direct Investment (FDI) Form FC-GPR / FC-TRS reporting via FIRMS portal, and RBI Account Aggregator data sharing protocols.',
    keyActsAndSections: ['FEMA 1999', 'RBI Master Directions', 'LRS Scheme', 'Form FC-GPR', 'Form FC-TRS', 'TCS u/s 206C(1G)', 'FIRMS Portal'],
    sampleQueries: [
      'What is the TCS rate on overseas remittances under the LRS scheme for foreign stocks?',
      'How do I report foreign direct investment in my startup via RBI FIRMS FC-GPR portal?',
      'What are the FEMA rules for receiving foreign export payments via PayPal/Stripe?'
    ],
    tags: ['RBI', 'FEMA', 'LRS', 'Foreign Remittance', 'TCS 206C', 'FIRMS', 'FC-GPR']
  },

  // --- TIER 2: ENTERPRISE PRACTICE & COMPLIANCE CODE ---
  {
    id: 'rag-tax-planning-wealth',
    tier: 'Tier 2',
    category: 'Practice & Compliance Code',
    title: 'Tax Optimization & Wealth Structuring Framework',
    authority: 'Central Statutory Registry & Income Tax Guidelines',
    updateFrequency: 'Continuous Statutory Update',
    details: 'Structured tax-saving deductions and exemptions: Section 80C (ELSS, PPF, EPF ₹1.5L), Section 80D (Health Insurance ₹25k individual / ₹50k senior parents), Section 80CCD(1B) (NPS ₹50k additional), Section 80CCD(2) (Employer NPS contribution up to 14% of basic salary exempt in both regimes), Section 10(13A) HRA Exemption, Section 24(b) Home Loan Interest (up to ₹2L for self-occupied), Section 54/54F Capital Gains property reinvestment exemption, and Section 80G donations.',
    keyActsAndSections: ['Sec 80C', 'Sec 80D', 'Sec 80CCD(1B)', 'Sec 80CCD(2)', 'Sec 10(13A) HRA', 'Sec 24(b)', 'Sec 54/54F'],
    sampleQueries: [
      'How can I save tax legally under both Old and New Tax Regimes?',
      'What is the Section 80CCD(2) employer NPS deduction limit for salaried professionals?',
      'How do I claim Section 54F exemption on long-term capital gains from equity sales?'
    ],
    tags: ['Tax Saving', '80C', '80D', 'NPS 80CCD2', 'HRA Exemption', 'Section 54F', 'Capital Gains Tax Free']
  },
  {
    id: 'rag-comp-due-dates',
    tier: 'Tier 2',
    category: 'Practice & Compliance Code',
    title: 'Statutory Due Date Calendar (FY 2025-26 / FY 2026-27)',
    authority: 'Central Statutory Registry',
    updateFrequency: 'Automated Daily Compliance Tracker',
    details: 'Tracks critical deadlines: Advance Tax 1st Inst (15-Jun 15%), 2nd Inst (15-Sep 45%), 3rd Inst (15-Dec 75%), 4th Inst (15-Mar 100%); GSTR-1 (11th monthly), GSTR-3B (20th monthly), TDS Payment (7th of following month), TDS Quarterly Return Form 26Q/27Q (31st Jul/Oct/Jan/May), Tax Audit Filing u/s 44AB (30th Sept), Non-audit ITR filing (31st July).',
    keyActsAndSections: ['Advance Tax Sec 211', 'TDS Sec 200', 'GSTR-1/3B Due Dates', 'Tax Audit Sec 44AB', 'Sec 234B/234C'],
    sampleQueries: [
      'What are my upcoming tax and GST compliance deadlines for this month?',
      'What is the interest penalty u/s 234B and 234C for short payment of advance tax?'
    ],
    tags: ['Due Dates', 'Calendar', 'Advance Tax', 'GSTR-3B', 'TDS Return', 'Penalties']
  },
  {
    id: 'rag-comp-hsn-sac',
    tier: 'Tier 2',
    category: 'Practice & Compliance Code',
    title: 'HSN & SAC Code Master Index',
    authority: 'GST Council / CBIC',
    updateFrequency: 'Bi-annual Rate Harmonization Revisions',
    details: 'Index of 4, 6, and 8-digit HSN (Harmonized System of Nomenclature) and SAC (Service Accounting Code) classifications with GST rates (0%, 5%, 12%, 18%, 28%). E.g., SAC 998311 for IT Consulting & SaaS (18%), SAC 998222 for Legal/Accounting services (18% RCM/forward), HSN 8471 for Computer Hardware (18%).',
    keyActsAndSections: ['GST Tariff Act', 'HSN Codes', 'SAC Codes', 'GST Rates 18%'],
    sampleQueries: [
      'Find HSN/SAC code and GST tax rate for SaaS software consulting services',
      'What is the SAC code for accounting and legal advisory under GST?'
    ],
    tags: ['HSN', 'SAC', 'GST Rates', 'IT Services', 'Consulting']
  },
  {
    id: 'rag-comp-auditing-standards',
    tier: 'Tier 2',
    category: 'Practice & Compliance Code',
    title: 'Standards on Auditing (SA) & ICAI Guidance Notes',
    authority: 'Institute of Chartered Accountants of India (ICAI)',
    updateFrequency: 'Continuous Technical Guidance Advisories',
    details: 'Mandatory Auditing Standards SA 200 to SA 700 series, Guidance Notes on CARO 2020 21-point reporting, Related Party Audit procedures (SA 550), Going Concern assessment (SA 570), and Tax Audit Form 3CA/3CB/3CD disclosures.',
    keyActsAndSections: ['ICAI SA 200-700', 'CARO 2020', 'Form 3CD', 'Form 3CA/3CB'],
    sampleQueries: [
      'Explain CARO 2020 reporting requirements for fixed assets and inventory physical verification',
      'What disclosures are mandatory in Clause 22 of Form 3CD regarding MSME interest?'
    ],
    tags: ['ICAI', 'Auditing Standards', 'CARO 2020', 'Form 3CD', 'Audit']
  },

  // --- TIER 3: CLIENT BUSINESS INTELLIGENCE & LEDGER ---
  {
    id: 'rag-client-profile-ledger',
    tier: 'Tier 3',
    category: 'Client Intelligence',
    title: 'Client Financial Profile & Wealth Ledger',
    authority: 'Personal CA Client Ledger',
    updateFrequency: 'Real-Time Sync with Profile & Database',
    details: 'Active Client Context: Full financial profile, monthly income stream, expense categorization, assets (equity, debt, real estate, gold, cash), liabilities (home loans, car loans, business credit), net worth calculation, and tax regime preference.',
    keyActsAndSections: ['Net Worth Analysis', 'Debt-to-Equity Ratio', 'Cash Flow Analysis'],
    sampleQueries: [
      'Analyze my net worth and recommend tax-saving adjustments based on my profile',
      'What is my debt-to-equity ratio and how can I optimize my cash flow?'
    ],
    tags: ['Client Profile', 'Net Worth', 'Asset Allocation', 'Cash Flow']
  },

  // --- TIER 4: REAL-TIME GROUNDING & STATUTORY FEEDS ---
  {
    id: 'rag-live-search-grounding',
    tier: 'Tier 4',
    category: 'Real-Time Grounding',
    title: 'Google Search Statutory Live Grounding & Portal Stream',
    authority: 'Official Portals (incometaxindia.gov.in, cbic.gov.in, mca.gov.in, rbi.org.in)',
    updateFrequency: 'On-Demand Query Search Grounding',
    details: 'Live Google Search Tool integration retrieving the latest press releases, CBDT circulars, CBIC notifications, tribunal rulings (ITAT/CESTAT/NCLT), and Gazette notifications directly during query execution.',
    keyActsAndSections: ['Google Search Grounding', 'CBDT Circulars 2026', 'CBIC Bulletins 2026'],
    sampleQueries: [
      '#search latest income tax circulars issued by CBDT this month',
      'Check recent GST Council meeting decisions regarding online gaming or EV tax rates'
    ],
    tags: ['Live Grounding', 'Google Search', 'Recent Circulars', 'Gazette']
  }
];

/**
 * RAG Context Retrieval Function:
 * Searches knowledge nodes relevant to user prompt keywords and builds a rich, grounded system prompt context.
 */
export function getKnowledgeRAGContext(userPrompt: string, clientProfile?: any): string {
  const promptLower = userPrompt.toLowerCase();

  // Score nodes based on tag/keyword match
  const matchedNodes = STRUCTURED_KNOWLEDGE_BASE.filter(node => {
    if (node.tags.some(tag => promptLower.includes(tag.toLowerCase()))) return true;
    if (node.keyActsAndSections.some(sec => promptLower.includes(sec.toLowerCase()))) return true;
    if (promptLower.includes(node.category.toLowerCase())) return true;
    if (promptLower.includes(node.title.toLowerCase())) return true;
    return false;
  });

  // If no specific match, pick top Tier 1 & Tier 2 core nodes + Tier 3 client ledger context
  const nodesToInclude = matchedNodes.length > 0 
    ? matchedNodes 
    : STRUCTURED_KNOWLEDGE_BASE.slice(0, 6);

  let ragText = `=== PERSONAL CA HIERARCHICAL KNOWLEDGE BASE (RAG CONTEXT) ===\n`;
  ragText += `You are an elite Senior Chartered Accountant, Statutory Auditor, and Tax Advisory AI backed by a 4-Tier Knowledge Base:\n\n`;

  nodesToInclude.forEach(node => {
    ragText += `[${node.tier} | ${node.category}] ${node.title}\n`;
    ragText += `- Authority: ${node.authority} (${node.updateFrequency})\n`;
    ragText += `- Grounded Knowledge: ${node.details}\n`;
    ragText += `- Key Acts/Sections: ${node.keyActsAndSections.join(', ')}\n\n`;
  });

  if (clientProfile) {
    ragText += `--- CLIENT BUSINESS INTELLIGENCE (TIER 3 LEDGER) ---\n`;
    ragText += `- Name: ${clientProfile.name || 'Client'}\n`;
    ragText += `- Designation/Entity: ${clientProfile.designation || 'Strategic Assessee'} (${clientProfile.companyName || 'Individual'})\n`;
    ragText += `- Monthly Inflow: ₹${(clientProfile.monthlyIncome || 0).toLocaleString()}\n`;
    ragText += `- Monthly Outflow: ₹${(clientProfile.monthlyExpenses || 0).toLocaleString()}\n`;
    if (clientProfile.assets) {
      ragText += `- Assets: Equity ₹${(clientProfile.assets.equity||0).toLocaleString()}, Cash ₹${(clientProfile.assets.cash||0).toLocaleString()}, Real Estate ₹${(clientProfile.assets.realEstate||0).toLocaleString()}, Gold ₹${(clientProfile.assets.gold||0).toLocaleString()}, Mutual Funds ₹${(clientProfile.assets.mutualFunds||0).toLocaleString()}\n`;
    }
    if (clientProfile.liabilities) {
      ragText += `- Liabilities: Home Loan ₹${(clientProfile.liabilities.homeLoan||0).toLocaleString()}, Personal Loan ₹${(clientProfile.liabilities.personalLoan||0).toLocaleString()}, Business Loan ₹${(clientProfile.liabilities.businessLoan||0).toLocaleString()}\n`;
    }
    if (clientProfile.memoryBank && clientProfile.memoryBank.length > 0) {
      ragText += `- Stored Memory Facts:\n` + clientProfile.memoryBank.map((m: any) => `  * [${m.category}]: ${m.fact}`).join('\n') + `\n`;
    }
  }

  ragText += `\nINSTRUCTIONS: Use the above statutory acts, sections, HSN/SAC codes, and client context to provide accurate, authoritative, structured, and actionable Chartered Accountant advice.\n`;

  return ragText;
}
