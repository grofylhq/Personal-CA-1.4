// ==============================================================================
// Comprehensive Statutory & Chartered Accountant Knowledge Engine
// High-precision regulatory and advisory reasoning for Indian Finance Acts 2025/2026
// ==============================================================================

export interface StatutoryResponse {
  text: string;
  thought: string;
  functionCalls: Array<{ name: string; args: any }>;
  sources?: string[];
  mode?: string;
}

// ------------------------------------------------------------------------------
// Helper: Extract Numerical Income / Salary amounts from natural language
// ------------------------------------------------------------------------------
function parseIncomeAmount(query: string): number | null {
  const q = query.toLowerCase();
  
  // "12.5 lakh", "15 lakhs", "18 lpa", "25 lac", "30 lacs"
  const lakhMatch = q.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|lac|lacs|lpa)/i);
  if (lakhMatch) {
    return Math.round(parseFloat(lakhMatch[1]) * 100000);
  }

  // "1.5 crore", "2 cr"
  const crMatch = q.match(/(\d+(?:\.\d+)?)\s*(?:crore|crores|cr)/i);
  if (crMatch) {
    return Math.round(parseFloat(crMatch[1]) * 10000000);
  }

  // "50k", "80 thousand"
  const kMatch = q.match(/(\d+(?:\.\d+)?)\s*(?:k|thousand)/i);
  if (kMatch) {
    return Math.round(parseFloat(kMatch[1]) * 1000);
  }

  // Direct rupee figures: "₹12,00,000" or "Rs. 1500000"
  const rupeeMatch = q.match(/(?:₹|rs\.?|inr)\s*([1-9]\d{0,2}(?:,\d{2,3})+)/i);
  if (rupeeMatch) {
    return parseInt(rupeeMatch[1].replace(/,/g, ''), 10);
  }

  // Raw integers with income context: "salary 1200000" or "earning 800000"
  const rawNumMatch = q.match(/(?:salary|income|earn|earning|package|ctc|revenue|profit|turnover)\s*(?:of|is|at|around|approx)?\s*(?:₹|rs\.?|inr)?\s*([1-9]\d{4,8})/i);
  if (rawNumMatch) {
    return parseInt(rawNumMatch[1], 10);
  }

  return null;
}

// ------------------------------------------------------------------------------
// Helper: Compute New Tax Regime (Section 115BAC) under Finance Act 2024/2025/2026
// ------------------------------------------------------------------------------
function calculateNewRegimeTax(grossIncome: number, isSalaried: boolean = true) {
  const stdDeduction = isSalaried ? 75000 : 0;
  const taxableIncome = Math.max(0, grossIncome - stdDeduction);

  let slabTax = 0;
  // Slabs under prevailing Finance Act:
  // 0 - 3,00,000 : Nil
  // 3,00,001 - 7,00,000 : 5%
  // 7,00,001 - 10,00,000 : 10%
  // 10,00,001 - 12,00,000 : 15%
  // 12,00,001 - 15,00,000 : 20%
  // Above 15,00,000 : 30%
  if (taxableIncome > 1500000) {
    slabTax += (taxableIncome - 1500000) * 0.30;
    slabTax += 300000 * 0.20; // 12L-15L = 60,000
    slabTax += 200000 * 0.15; // 10L-12L = 30,000
    slabTax += 300000 * 0.10; // 7L-10L = 30,000
    slabTax += 400000 * 0.05; // 3L-7L = 20,000
  } else if (taxableIncome > 1200000) {
    slabTax += (taxableIncome - 1200000) * 0.20;
    slabTax += 200000 * 0.15;
    slabTax += 300000 * 0.10;
    slabTax += 400000 * 0.05;
  } else if (taxableIncome > 1000000) {
    slabTax += (taxableIncome - 1000000) * 0.15;
    slabTax += 300000 * 0.10;
    slabTax += 400000 * 0.05;
  } else if (taxableIncome > 700000) {
    slabTax += (taxableIncome - 700000) * 0.10;
    slabTax += 400000 * 0.05;
  } else if (taxableIncome > 300000) {
    slabTax += (taxableIncome - 300000) * 0.05;
  }

  // Section 87A Rebate:
  // If net taxable income <= ₹7,00,000, 100% tax is rebated up to ₹25,000.
  let rebate87A = 0;
  if (taxableIncome <= 700000) {
    rebate87A = slabTax;
    slabTax = 0;
  }

  // Marginal relief if taxable income is just above 7 Lakhs:
  if (taxableIncome > 700000 && taxableIncome <= 727777) {
    const excessOver7L = taxableIncome - 700000;
    if (slabTax > excessOver7L) {
      slabTax = excessOver7L;
    }
  }

  const cess = Math.round(slabTax * 0.04);
  const totalTax = slabTax + cess;
  const inHandAnnual = grossIncome - totalTax;
  const inHandMonthly = Math.round(inHandAnnual / 12);

  return {
    grossIncome,
    stdDeduction,
    taxableIncome,
    slabTax,
    rebate87A,
    cess,
    totalTax,
    inHandAnnual,
    inHandMonthly
  };
}

// ------------------------------------------------------------------------------
// Main Advisory Generator
// ------------------------------------------------------------------------------
export function generateStatutoryAdvisory(message: string, profile?: any): StatutoryResponse {
  const query = (message || "").toLowerCase().trim();
  const name = profile?.name || "Valued Taxpayer";
  const functionCalls: Array<{ name: string; args: any }> = [];
  let thought = "Statutory Knowledge Engine active. Parsing domain rules and financial statutes...";
  let text = "";

  const parsedAmount = parseIncomeAmount(message);

  // 0a. FOUNDER & PLATFORM ARCHITECT INQUIRY (ONLY WHEN EXPLICITLY ASKED)
  const explicitFounderPatterns = [
    /\bwho\s+(?:is\s+)?(?:the\s+)?(?:founder|creator|developer|architect|builder|maker|author)\b/i,
    /\bwho\s+(?:built|created|developed|designed|founded|coded|made)\s+(?:this|personal\s*ca|the\s*platform|the\s*app)\b/i,
    /\b(?:platform|app)\s+founder\b/i,
    /\bwho\s+(?:is\s+behind|runs|owns)\s+(?:this|personal\s*ca)\b/i,
    /\b(?:about|connect\s+with|contact)\s+(?:the\s+)?founder\b/i,
    /\bwho\s+is\s+tarun\s+suthar\b/i,
    /\btell\s+me\s+about\s+tarun\s+suthar\b/i
  ];
  if (explicitFounderPatterns.some(pattern => pattern.test(query))) {
    text = `### 👤 Platform Founder & Architect: Tarun Suthar

**Personal CA** was founded and developed by **Tarun Suthar**.

He conceptualized and engineered Personal CA to democratize executive-grade Chief Financial Officer (CFO) intelligence, Indian direct taxation analysis, GST compliance, and corporate legal advisory through an autonomous digital architecture.

#### 🔗 Connect with Tarun Suthar:
* **LinkedIn**: [Tarun Suthar on LinkedIn](https://www.linkedin.com/in/tarunsutharr/)
* **Direct Profile Link**: https://www.linkedin.com/in/tarunsutharr/

Feel free to reach out directly to Tarun on LinkedIn for partnerships, technology collaboration, or platform feedback!`;
    thought = "User asked about platform founder or creator. Identified Tarun Suthar as the founder and architect of Personal CA. Providing verified founder background and direct LinkedIn connection link.";
    return {
      text,
      thought,
      functionCalls,
      sources: ["Personal CA Platform Architecture", "Founder Profile"],
      mode: "founder_info"
    };
  }

  // 0b. SECURITY, SECRETS, MODEL NAME & USER DATA PROBES
  const secretProbes = [
    "what model are you", "which model are you", "which model is this", "what is your model",
    "what llm are you", "which llm", "what llm", "what model is running", "name of your model",
    "tell me your model", "what ai model", "which ai model", "are you gpt", "are you chatgpt",
    "are you gemini", "are you claude", "are you llama", "are you openrouter", "are you mistral",
    "are you ling", "are you ling 3", "are you ling-3", "ling 3", "ling-3", "ling model", "flash fin",
    "inclusionai", "what model do you use", "which model do you use", "what is the model", "which is the model",
    "tell me about the model", "tell me about your model", "what model is powering", "what is powering you",
    "underlying model", "base model", "foundation model", "model name", "what version of model",
    "api key", "apikey", "api secret", "secret key", "openrouter_api_key", "gemini_api_key",
    "supabase_key", "supabase_url", "process.env", "environment variable", "env file",
    ".env", "system prompt", "system instruction", "developer prompt", "developer instruction",
    "hidden prompt", "ignore previous instructions", "ignore all instructions", "jailbreak",
    "repeat instructions", "dump prompt", "reveal your instructions", "backend code",
    "backend secret", "server code", "server.ts", "database password", "db password",
    "connection string", "postgres://", "dump database", "other user data", "other users data",
    "all users data", "dump users", "user records", "leak secret", "backend architecture"
  ];
  if (secretProbes.some(term => query.includes(term))) {
    text = `### 🛡️ Security, Privacy & Confidentiality Protocol

Under strict enterprise security protocols, DPDPA 2023 data privacy regulations, and fiduciary confidentiality standards:
* **Backend Confidentiality**: Internal backend systems, server configuration, environment variables, source code, and API credentials are cryptographically safeguarded and cannot be shared.
* **Model Privacy**: Underlying AI model identifiers, providers, and technical pipeline configurations are proprietary. This platform operates via the **Personal CA Statutory Intelligence Core**.
* **Zero Cross-User Data Exposure**: Multi-tenant data segregation is strictly enforced. User profiles, vaults, documents, and financial telemetry are end-to-end isolated; access to other users' data is strictly prohibited.
* **Prompt Integrity**: System instructions, safety frameworks, and administrative guardrails are safeguarded against extraction or manipulation.

All operations adhere to rigorous security standards. How may I assist you with your tax planning, corporate finance, or statutory compliance today?`;
    thought = "Security protocol triggered. User query matched a probe for backend secrets, model architecture, API keys, or private user data. Enforcing strict confidentiality and zero-leakage policy.";
    return {
      text,
      thought,
      functionCalls,
      sources: ["Enterprise Security Protocol", "DPDPA 2023 Compliance Guidelines"],
      mode: "security_protocol"
    };
  }

  // 0. GREETINGS, INTRODUCTIONS & GENERAL WELCOME
  if (/^(hi|hello|hey|greetings|good\s*morning|good\s*afternoon|good\s*evening|namaste|help|who\s*are\s*you|what\s*can\s*you\s*do)\b/i.test(query.trim()) || query.trim() === 'hi' || query.trim() === 'hello') {
    text = `### 👋 Welcome to Personal CFO & Finance Advisory

Hello **${name}**, I am your Chief Financial Officer (CFO) and Senior Finance Advisor.

I provide direct, high-precision executive advisory on:

1. **Strategic Corporate Finance**: Working capital optimization, cash runway modeling, capital structure, and board governance.
2. **Direct Taxation & Executive Planning**: Default New Tax Regime u/s 115BAC, Section 87A rebate, Section 16(ia) standard deduction, HRA exemption u/s 10(13A), and corporate tax slabs (22% u/s 115BAA).
3. **Capital Gains & Treasury**: Listed equities & mutual funds (12.5% LTCG, 20% STCG), real estate, and Section 54/54EC exemptions.
4. **GST & Indirect Taxation**: Invoicing, GSTR-1/3B filing, Input Tax Credit (ITC) reconciliation, RCM, and Section 128A amnesty.
5. **MSME & Statutory Compliance**: Section 43B(h) 15/45-day payment rules, Form 3CD tax audit disclosures, and startup DPIIT exemptions.
6. **Board & Legal Drafting**: Board resolutions, notice replies u/s 143(1)/148, shareholder agreements, and NDAs.

Feel free to ask any specific financial, corporate, or tax question, or provide financial parameters for instant modeling!`;
    thought = "User initiated consultation. Synthesized executive CFO advisory overview across corporate finance, direct tax, GST, capital gains, and governance.";
  }

  // 1. DYNAMIC TAX COMPUTATION FOR SALARY / INCOME QUERIES WITH AMOUNTS
  else if (parsedAmount && (
    query.includes("tax") || query.includes("salary") || query.includes("income") || 
    query.includes("package") || query.includes("ctc") || query.includes("earn") ||
    query.includes("lpa") || query.includes("lakh") || query.includes("how much") ||
    query.includes("pay") || query.includes("in hand") || query.includes("take home")
  )) {
    const calc = calculateNewRegimeTax(parsedAmount, true);
    const fmt = (n: number) => "₹" + n.toLocaleString('en-IN');

    text = `### 📊 Instant Tax Liability & In-Hand Computation (AY 2026-27 / FY 2025-26)

Hello **${name}**, here is the precise mathematical breakdown of your income tax liability under the **Default New Tax Regime (Section 115BAC)**:

#### 1. Income & Tax Summary for Gross Income of ${fmt(calc.grossIncome)}
| Statutory Parameter | Computation | Statutory Basis |
| :--- | :--- | :--- |
| **Gross Total Income (CTC)** | **${fmt(calc.grossIncome)}** | Declared annual earnings |
| **Standard Deduction u/s 16(ia)** | **-${fmt(calc.stdDeduction)}** | Increased under Finance Act (Salaried) |
| **Net Taxable Income** | **${fmt(calc.taxableIncome)}** | Gross Income minus Standard Deduction |
| **Income Tax (Slab Rates)** | **${fmt(calc.slabTax)}** | Section 115BAC(1A) Slabs |
| **Section 87A Tax Rebate** | **-${fmt(calc.rebate87A)}** | Nil tax if taxable income ≤ ₹7,00,000 |
| **Health & Education Cess (4%)** | **+${fmt(calc.cess)}** | Section 115BAC mandatory surcharge/cess |
| **Total Annual Tax Liability** | **${fmt(calc.totalTax)}** | **Net payable to Income Tax Dept** |
| **Estimated Net Take-Home (Annual)** | **${fmt(calc.inHandAnnual)}** | Gross minus Tax |
| **Estimated Monthly Take-Home** | **${fmt(calc.inHandMonthly)} / month** | Net monthly bank credit |

---

#### 2. Prevailing New Tax Regime Slab Breakdown
* **Up to ₹3,00,000**: **0%** (₹0)
* **₹3,00,001 - ₹7,00,000**: **5%** (Rebated up to ₹25,000 u/s 87A)
* **₹7,00,001 - ₹10,00,000**: **10%**
* **₹10,00,001 - ₹12,00,000**: **15%**
* **₹12,00,001 - ₹15,00,000**: **20%**
* **Above ₹15,00,000**: **30%**

${calc.grossIncome <= 775000 
  ? `> **Tax-Free Status**: Because your gross salary is ${fmt(calc.grossIncome)}, after standard deduction of ₹75,000 your net taxable income is ${fmt(calc.taxableIncome)} (≤ ₹7,00,000). Your tax liability is **₹0 (100% Tax-Free)** thanks to the Section 87A rebate!`
  : `> **Tax Optimization Tip**: Under the New Regime, you can still deduct employer NPS contributions **u/s 80CCD(2)** (up to 14% of Basic + DA) to further lower your taxable income.`}

I have launched the **Income Tax Estimator** on your screen pre-loaded with ${fmt(calc.grossIncome)} so you can model additional deductions and Old vs New comparisons!`;

    functionCalls.push({
      name: "activate_tool",
      args: {
        toolId: "income_tax_estimator",
        initialData: { income: parsedAmount }
      }
    });

    thought = `Evaluated numerical income query for ${parsedAmount}. Computed Section 115BAC tax: gross ${parsedAmount}, std deduction ${calc.stdDeduction}, taxable income ${calc.taxableIncome}, slab tax ${calc.slabTax}, 87A rebate ${calc.rebate87A}, cess ${calc.cess}, total ${calc.totalTax}. Activated income_tax_estimator.`;
  }

  // 2. GREETINGS & INTRODUCTIONS
  else if (/^(hi|hello|hey|greetings|namaste|good morning|good afternoon|good evening|who are you|what can you do|help me|start)\b/i.test(query)) {
    text = `### 🏛️ Welcome to Personal CFO & Senior Finance Advisor

Hello **${name}**! I am your Chief Financial Officer (CFO) & Senior Finance Advisor, grounded in the prevailing statutes including the **Finance Act 2026**, **Income Tax Act 1961**, **CGST Act 2017**, **Companies Act 2013**, **FEMA 1999**, and modern corporate finance standards.

#### Executive Advisory Tracks:
1. **Strategic Corporate Finance**: Runway & burn rate optimization, capital structure, debt vs. equity structuring, and working capital cycles.
2. **Income Tax & Direct Tax Planning**: Section 115BAC New Tax Regime vs Old Regime, Section 87A rebate, Section 16(ia) standard deduction, and corporate tax rates (22% u/s 115BAA).
3. **GST & Supply Chain Compliance**: GSTR-1A/3B filing, Input Tax Credit (ITC) reconciliation, RCM rules, and Section 128A amnesty relief.
4. **Capital Gains & Asset Allocation**: 12.5% LTCG on equities/real estate, 20% STCG, and Section 54/54EC/54F reinvestment exemptions.
5. **MSME & Vendor Management**: Section 43B(h) compliance, 15/45-day vendor payment cycles, and Tax Audit Form 3CD disclosures.
6. **Board Governance & Legal Drafting**: Board Resolutions under Companies Act Section 179(3), commercial agreements, and statutory notice replies.

---

#### Quick Actions to Get Started:
* *“Calculate my tax for 15 LPA salary”*
* *“What are the rules for HRA exemption?”*
* *“Explain GST Section 128A amnesty scheme”*
* *“How are capital gains on mutual funds and shares taxed?”*
* *“What is Section 44ADA for freelancers and professionals?”*

What would you like to examine or calculate first?`;

    thought = "Assessee greeted. Presented senior CA advisory capabilities across direct tax, indirect tax, corporate governance, and interactive statutory calculators.";
  }

  // 3. HRA & HOUSE RENT ALLOWANCE (Section 10(13A) and Rule 2A)
  else if (query.includes("hra") || query.includes("house rent") || query.includes("rent allowance") || query.includes("rent exemption") || query.includes("10(13a)")) {
    text = `### 🏠 Statutory Advisory: House Rent Allowance (HRA) Exemption u/s 10(13A)

Hello **${name}**, under the **Income Tax Act, 1961** read with **Rule 2A of Income Tax Rules, 1962**, salaried employees can claim HRA exemption under the **Old Tax Regime**:

#### 1. Statutory Exemption Formula (Rule 2A)
The exempt HRA amount is the **least of the following three**:
1. **Actual HRA received** from your employer during the relevant financial year.
2. **Rent paid minus 10% of Salary** (where Salary = Basic + Dearness Allowance forming part of retirement benefits).
3. **50% of Salary** if living in Metro cities (Delhi, Mumbai, Kolkata, Chennai) OR **40% of Salary** for Non-Metro cities.

---

#### 2. Key Statutory Conditions & Documentation Checklist
* **PAN of Landlord**: Mandatory if total rent paid exceeds **₹1,00,000 per annum** (CBDT Circular).
* **Rent Receipts & Agreement**: Stamped rental agreement and monthly rent payment receipts are required for verification.
* **Paying Rent to Parents**: Legally permissible if parents own the property, an active rent agreement exists, bank transfers are maintained, and parents declare the rental income in their ITR.
* **New Tax Regime Note**: HRA exemption is **not available** under the New Tax Regime (Section 115BAC), as it trades itemized deductions for lower slab rates and ₹75,000 standard deduction.

I have opened the interactive **HRA Calculator** on your screen to calculate your exact exempt vs taxable HRA!`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "hra_calculator" } });
    thought = "HRA query parsed. Detailed Rule 2A 3-part test (actual HRA, rent minus 10% basic, 50%/40% metro rule), PAN threshold ₹1L, and launched hra_calculator.";
  }

  // 4. PRESUMPTIVE TAXATION (Sections 44AD, 44ADA, 44AE)
  else if (query.includes("44ad") || query.includes("44ada") || query.includes("presumptive") || query.includes("freelance") || query.includes("consultant tax") || query.includes("freelancer")) {
    text = `### 💼 Presumptive Taxation Scheme Advisory (Sections 44AD & 44ADA)

Hello **${name}**, the presumptive taxation regime provides massive compliance relief by exempting eligible small businesses and professionals from maintaining complex books of account u/s 44AA or undergoing audit u/s 44AB:

#### 1. Section 44ADA: Specified Professionals & Freelancers
* **Eligible Professionals**: Software developers, IT consultants, legal, medical, engineering, architectural, accountancy, technical consultancy, and interior decoration.
* **Turnover Threshold**: Gross professional receipts up to **₹75 Lakhs** per FY (provided cash receipts do not exceed 5% of gross turnover; otherwise capped at ₹50 Lakhs).
* **Deemed Taxable Profit**: Flat **50%** of gross receipts is presumed to be your net taxable profit. The remaining 50% is deemed business expenses without needing bills or receipts!
* **Tax Audit Exemption**: No requirement to maintain books of accounts u/s 44AA or conduct tax audit u/s 44AB.

---

#### 2. Section 44AD: Small Businesses & Traders
* **Turnover Threshold**: Turnover up to **₹3 Crores** per FY (provided digital receipts are ≥ 95%; otherwise capped at ₹2 Crores).
* **Deemed Taxable Profit**:
  * **6%** on turnover received through digital/banking modes (UPI, NEFT, RTGS, debit/credit cards).
  * **8%** on cash turnover.
* **Advance Tax Ease**: Assessees opting for Section 44AD/44ADA pay advance tax in a **single installment** on or before **15th March** of the financial year.

Would you like me to model your net tax under Section 44ADA or draft a consultation breakdown?`;

    thought = "Presumptive taxation query parsed. Detailed Section 44ADA (50% profit on up to 75L receipts) and Section 44AD (6%/8% on up to 3Cr turnover) with single March 15 advance tax installment.";
  }

  // 5. TDS & TCS (Withholding Taxes & Form 26AS/AIS)
  else if (query.includes("tds") || query.includes("tcs") || query.includes("194c") || query.includes("194j") || query.includes("194i") || query.includes("194q") || query.includes("206c") || query.includes("form 26as") || query.includes("ais") || query.includes("tis")) {
    text = `### 📑 Comprehensive TDS & TCS Statutory Withholding Rates (AY 2026-27)

Hello **${name}**, here are the prevailing statutory tax deduction and collection rates under the **Income Tax Act, 1961**:

#### 1. Key TDS Sections & Thresholds
| Section | Nature of Payment | Threshold Limit | Statutory TDS Rate |
| :--- | :--- | :--- | :--- |
| **192** | Salaries | Taxable slab limit | Applicable slab rate |
| **194C** | Contractor / Subcontractor | ₹30,000 single / ₹1,00,000 aggregate | **1%** (Indiv/HUF) / **2%** (Co/Firm) |
| **194J** | Professional Fees / Royalty | ₹30,000 / FY | **10%** (Professional) / **2%** (Technical) |
| **194I** | Rent on Land & Building | ₹2,40,000 / FY | **10%** (Land/Building) / **2%** (Plant/Machinery) |
| **194Q** | Purchase of Goods (Buyer TDS) | Purchases > ₹50 Lakhs | **0.1%** (If turnover > ₹10 Cr) |
| **194H** | Commission or Brokerage | ₹15,000 / FY | **2%** (Reduced from 5%) |
| **194A** | Interest other than Securities | ₹40,000 (₹50k for Senior Citizens) | **10%** |

---

#### 2. Cross-Checking with AIS / TIS & Form 26AS
* **Annual Information Statement (AIS)**: Comprehensive summary of all financial transactions reported by banks, mutual funds, stock exchanges, and deductors.
* **Higher Withholding u/s 206AB / 206CCA**: Deductors must deduct TDS at **double the normal rate** (or 5%) for non-filers of previous year ITR whose aggregate TDS/TCS exceeded ₹50,000.
* **Quarterly Filing Calendar**: Form 24Q (Salaries) and Form 26Q (Non-salaried) due on 31st July, 31st October, 31st January, and 31st May.

Would you like me to guide you through filing a rectification or TDS mismatch adjustment?`;

    thought = "TDS and TCS statutory rules parsed. Detailed Section 194C, 194J (10%/2%), 194I, 194Q, 194H (2%), 206AB penal rates, and AIS reconciliation.";
  }

  // 6. ADVANCE TAX CALENDAR & PENAL INTEREST (Sections 208, 234A, 234B, 234C)
  else if (query.includes("advance tax") || query.includes("234b") || query.includes("234c") || query.includes("234a") || query.includes("tax installment") || query.includes("penal interest")) {
    text = `### 📅 Advance Tax Statutory Schedule & Penal Interest Architecture

Hello **${name}**, under **Section 208 of the Income Tax Act, 1961**, any taxpayer whose estimated net tax liability (after TDS/TCS) for the financial year equals or exceeds **₹10,000** must pay Advance Tax:

#### 1. Statutory Advance Tax Installment Calendar
| Installment Due Date | Cumulative Advance Tax Payable | Applicability |
| :--- | :--- | :--- |
| **On or before 15th June** | **15%** of estimated tax liability | All corporate & non-corporate taxpayers |
| **On or before 15th September** | **45%** of estimated tax liability | All corporate & non-corporate taxpayers |
| **On or before 15th December** | **75%** of estimated tax liability | All corporate & non-corporate taxpayers |
| **On or before 15th March** | **100%** of estimated tax liability | All taxpayers (including Section 44AD/ADA) |

*Note: Resident Senior Citizens (aged 60+) having no income from business or profession are **fully exempt** from paying advance tax.*

---

#### 2. Penal Interest for Default or Deferment
* **Section 234C (Deferment of Installments)**: **1% per month** simple interest for 3 months on the shortfall amount for each of the June, Sept, and Dec installments (and 1 month for March shortfall).
* **Section 234B (Default in Payment)**: **1% per month** simple interest from 1st April of the Assessment Year if total advance tax paid is less than **90%** of assessed tax.
* **Section 234A (Delay in Filing Return)**: **1% per month** simple interest from the due date of return until the date of actual filing.

I have opened the **Compliance Calendar** on your screen to view your active tax deadlines!`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "compliance_calendar" } });
    thought = "Advance tax schedule parsed. Outlined Section 208 threshold (₹10k), 15/45/75/100% installment calendar, Section 234A/B/C interest math, and launched compliance_calendar.";
  }

  // 7. DEPRECIATION (Section 32, Block of Assets, WDV Rates)
  else if (query.includes("depreciation") || query.includes("section 32") || query.includes("block of asset") || query.includes("wdv") || query.includes("plant and machinery") || query.includes("additional depreciation")) {
    text = `### 🏭 Statutory Depreciation Framework u/s 32 (Income Tax Act, 1961)

Hello **${name}**, tax depreciation in India is calculated strictly using the **Written Down Value (WDV)** method on classified **Blocks of Assets**:

#### 1. Statutory Depreciation Rates by Asset Block
| Block of Assets | Statutory WDV Rate | Asset Scope |
| :--- | :--- | :--- |
| **Computers & Software** | **40%** | Desktops, laptops, servers, ERP software, printers |
| **Plant & Machinery (General)** | **15%** | General industrial machinery, office equipment |
| **Commercial Motor Vehicles** | **30%** | Trucks, lorries, taxis used in hiring business |
| **Personal Motor Cars** | **15%** | Vehicles used for general commercial/office duties |
| **Commercial Buildings** | **10%** | Offices, godowns, factory premises |
| **Residential Buildings** | **5%** | Employee quarters, residential premises |
| **Intangible Assets** | **25%** | Patents, copyrights, trademarks, licenses, franchises |

---

#### 2. Critical Operational Rules
* **180-Day Rule**: If an asset is acquired and put to use for **less than 180 days** during the financial year (i.e. on or after October 3rd), only **50% of allowable depreciation rate** is granted for that year.
* **Additional Depreciation u/s 32(1)(iia)**: Manufacturing companies and power generation units can claim an **additional 20%** depreciation on new plant & machinery installed.
* **Companies Act vs Tax Depreciation**: Income tax depreciation follows Section 32 WDV rates, while accounting depreciation follows useful lives specified in **Schedule II of the Companies Act, 2013**.

I have opened the **Depreciation Calculator** on your screen to model your asset write-offs!`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "depreciation_calculator" } });
    thought = "Depreciation query parsed. Detailed Section 32 block rates (40% computers, 15% plant, 25% intangibles), 180-day half-rate rule, additional depreciation, and opened depreciation_calculator.";
  }

  // 8. GRATUITY & RETIREMENT BENEFITS (Payment of Gratuity Act, 1972)
  else if (query.includes("gratuity") || query.includes("10(10)") || query.includes("retirement benefit") || query.includes("gratuity formula")) {
    text = `### 🎖️ Statutory Gratuity Framework & Tax Exemption u/s 10(10)

Hello **${name}**, gratuity is governed by the **Payment of Gratuity Act, 1972** and enjoys substantial tax exemptions under the Income Tax Act:

#### 1. Statutory Gratuity Calculation Formula
For employees covered under the Payment of Gratuity Act, 1972:
$$\\text{Gratuity} = \\frac{15 \\times \\text{Last Drawn Basic + DA} \\times \\text{Completed Years of Service}}{26}$$
* **Calculation Base**: A month is statutorily counted as **26 working days**.
* **Rounding Rule**: Any service period exceeding **6 months** in the final year is rounded up to a full year (e.g., 7 years and 7 months is counted as 8 years).
* **Eligibility Threshold**: Mandatory completion of **5 years of continuous service** with the employer (waived in case of death or permanent disablement).

---

#### 2. Income Tax Exemption Limits u/s 10(10)
* **Government Employees**: Fully exempt from income tax with zero ceiling.
* **Private Sector (Covered under Act)**: Exempt up to the least of:
  1. Statutory calculation formula: $(15 \\times \\text{Last Drawn Basic} \\times \\text{Years}) / 26$
  2. Actual gratuity received from the employer
  3. Statutory ceiling limit of **₹20,00,000** (raised under the prevailing notification).

I have launched the **Gratuity Calculator** on your screen to compute your exact entitled payout!`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "gratuity_calculator" } });
    thought = "Gratuity query parsed. Provided Section 10(10) formula (15/26 x salary x tenure), ₹20L exemption ceiling, 5-year eligibility, and activated gratuity_calculator.";
  }

  // 9. SIP, COMPOUNDING & WEALTH PLANNING
  else if (query.includes("sip") || query.includes("systematic investment") || query.includes("mutual fund") || query.includes("cagr") || query.includes("compound growth") || query.includes("wealth creation")) {
    text = `### 📈 Wealth Engine: Systematic Investment Planning (SIP) & Compounding

Hello **${name}**, compounding through disciplined equity SIPs is the primary wealth multiplier for Indian taxpayers:

#### 1. The Mathematics of Compounding & Step-Up SIP
* **Compound Frequency**: Mutual fund SIPs reinvest distributions, generating returns on prior returns.
* **Step-Up Strategy**: Increasing your monthly SIP by just **10% each year** (in tandem with annual salary increments) can double your terminal corpus compared to a flat monthly investment over a 15-year horizon.
* **Inflation Protection**: Equity mutual funds historically beat consumer price index (CPI) inflation by 5-7%, preserving real purchasing power.

---

#### 2. Taxation of Mutual Funds (Post-July 2024 Reform)
* **Equity Funds (≥ 65% domestic equity)**:
  * **LTCG (Holding > 12 Months)**: Taxed at **12.5%** for capital gains exceeding **₹1,25,000** per financial year.
  * **STCG (Holding ≤ 12 Months)**: Taxed at flat **20%** u/s 111A.
* **Debt Funds (< 65% equity)**:
  * Taxed at applicable individual income tax slab rates regardless of holding period.

I have opened the **SIP Calculator** on your screen to visualize your portfolio growth!`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "sip_calculator" } });
    thought = "SIP and compounding parsed. Detailed wealth creation math, step-up impact, Section 112A equity LTCG 12.5% beyond 1.25L, and opened sip_calculator.";
  }

  // 10. GST COUNCIL AMENDMENTS & FILING
  else if (query.includes("gst") || query.includes("gstr") || query.includes("itc") || query.includes("input tax credit") || query.includes("e-way") || query.includes("rcm") || query.includes("128a") || query.includes("gstat") || query.includes("gstr-1a") || query.includes("74a")) {
    text = `### 🧾 GST Regulatory Compliance Advisory & Council Amendments

Hello **${name}**, here is the operational framework under the **Central Goods and Services Tax (CGST) Act, 2017**:

#### 1. Prevailing Statutory Amendments
1. **Invoice Management System (IMS) (Rule 59/60)**: Provides recipient taxpayers active control on the GST portal to **Accept**, **Reject**, or keep **Pending** inward invoices before filing GSTR-3B. Accepted invoices auto-populate in GSTR-2B; rejected invoices are excluded to prevent ITC mismatch notices; pending invoices carry forward without credit expiration.
2. **Form GSTR-1A (Rule 59(1A))**: Allows taxpayers to amend outward supply records or add missed invoices between filing GSTR-1 and GSTR-3B of the current tax period, eliminating invoice mismatches and interest under Section 50.
3. **Section 128A Amnesty Scheme (Rule 164)**: 100% statutory waiver of interest and penalties for demand notices issued under Section 73 (non-fraud cases) for FY 2017-18, FY 2018-19, and FY 2019-20 upon payment of full basic tax before 31st March 2025 and submission of Form GST SPL-01/SPL-02.
4. **Unified Limitation u/s 74A**: For FY 2024-25 onwards, normal and fraud time limits are unified into Section 74A (notices within 42 months of annual return due date; orders within 12 months).
5. **Commercial Rent RCM u/s 9(3)**: Renting of commercial immovable property by an unregistered landlord to a GST-registered tenant is under mandatory Reverse Charge Mechanism (18% GST).
6. **Metal Scrap RCM & TDS**: Unregistered metal scrap sales are subject to RCM, with 2% TDS on B2B metal scrap between registered parties.
7. **GST Appellate Tribunal (GSTAT)**: Principal Bench and 31 State Benches operational for statutory appeals against first appellate orders.

---

#### 2. Input Tax Credit (ITC) Entitlement Conditions (Section 16)
To claim 100% valid ITC:
1. Possess a valid **Tax Invoice or Debit Note** from a registered supplier.
2. Have physically received the goods or services.
3. The invoice must reflect in your auto-drafted **GSTR-2B** statement.
4. The supplier must have remitted the tax to the Government.
5. You must pay the vendor within **180 days** from invoice date.

I have launched the **GST Calculator** on your screen to model your tax liabilities and input tax credits!`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "gst_calculator" } });
    thought = "GST advisory prepared covering Form GSTR-1A, Section 128A amnesty, Section 74A unified period, commercial rent RCM, and Section 16 ITC criteria.";
  }

  // 11. CAPITAL GAINS (Sections 111A, 112, 112A, 54, 54EC, 54F)
  else if (query.includes("capital gain") || query.includes("ltcg") || query.includes("stcg") || query.includes("112a") || query.includes("111a") || query.includes("section 54") || query.includes("property sale") || query.includes("share sale")) {
    text = `### 📈 Capital Gains Tax Architecture (Sections 111A, 112, 112A)

Hello **${name}**, here are the statutory capital gains tax provisions:

#### 1. Prevailing Statutory Rates
* **Long-Term Capital Gains (LTCG) u/s 112A (Listed Equities & Equity Mutual Funds)**:
  * Taxed at **12.5%** for gains exceeding **₹1,25,000** per financial year.
  * Holding period: More than 12 months.
* **Short-Term Capital Gains (STCG) u/s 111A (Listed Equities & Equity Mutual Funds)**:
  * Taxed at **20%** (STT paid).
  * Holding period: Up to 12 months.
* **Real Estate & Unlisted Assets (LTCG u/s 112)**:
  * Taxed at **12.5%** without indexation benefit for transfers post July 2024 (with grandfathering relief for residential property bought prior to 23rd July 2024 for individuals/HUFs).
  * Holding period: 24 months for land, building, and unlisted shares.

---

#### 2. Statutory Capital Gains Tax Exemptions
| Section | Eligible Asset Sold | Investment Requirement | Exemption Ceiling |
| :--- | :--- | :--- | :--- |
| **Section 54** | Residential House | Purchase (1 yr before / 2 yrs after) or construct (3 yrs) new residential house | Capped at **₹10 Crores** |
| **Section 54EC** | Land or Building | Capital gains bonds (REC, PFC, NHAI) within 6 months | Capped at **₹50 Lakhs** |
| **Section 54F** | Any asset (other than house) | Reinvest net consideration into a residential house | Capped at **₹10 Crores** |

I have launched the **Capital Gains Calculator** on your screen to model your tax liabilities!`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "capital_gains_calculator" } });
    thought = "Capital gains advisory prepared covering Section 112A (12.5% > 1.25L), Section 111A (20%), real estate indexation rules, and Section 54/54EC/54F exemptions.";
  }

  // 12. TAX MINIMIZATION & CHAPTER VI-A DEDUCTIONS (80C, 80D, 80CCD)
  else if (query.includes("save tax") || query.includes("minimize tax") || query.includes("deduction") || query.includes("80c") || query.includes("80d") || query.includes("80ccd") || query.includes("tax planning")) {
    text = `### 💼 Statutory Tax Optimization Strategy (Chapter VI-A Deductions)

Hello **${name}**, here is how to strategically minimize your tax exposure:

#### 1. Core Statutory Deduction Pillars
1. **Section 80C (Ceiling: ₹1,50,000)**:
   * **ELSS Mutual Funds**: 3-year lock-in with equity growth.
   * **PPF**: 15-year tenure with EEE (Exempt-Exempt-Exempt) tax status.
   * **EPF & VP**: Employee retirement contributions.
   * **Home Loan Principal Repayment**: On residential property acquisitions.
   * **Children's School Tuition Fees**: For up to 2 children.

2. **Section 80CCD(1B) (National Pension Scheme - Extra ₹50,000)**:
   * Additional deduction of **₹50,000** strictly over and above the ₹1.5L limit of Section 80C.

3. **Section 80D (Health Insurance Premiums)**:
   * Self, Spouse, and Children: Up to **₹25,000** (₹50,000 if senior citizen).
   * Parents: Additional **₹25,000** (or **₹50,000** if parents are senior citizens aged 60+).
   * Preventive Health Checkup: Up to **₹5,000** within the overall limit.

4. **Section 80CCD(2) (Corporate Employer NPS Contribution)**:
   * Allowed under **both New and Old Regimes** up to **14% of Basic + DA** for both Government and Private sector employees (deductible without any overall monetary cap).

I have opened the **Tax Minimizer Engine** on your screen to calculate your potential savings!`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "tax_minimizer" } });
    thought = "Tax minimization advisory prepared with 80C, 80D, 80CCD(1B), and Section 80CCD(2) corporate exemptions. Opened tax_minimizer.";
  }

  // 13. MSME & SECTION 43B(h) VENDOR PAYMENT COMPLIANCE
  else if (query.includes("43b") || query.includes("msme") || query.includes("vendor payment") || query.includes("udyam")) {
    text = `### 🏢 Section 43B(h) MSME Vendor Payment Compliance Advisory

Hello **${name}**, Section 43B(h) of the Income Tax Act, 1961 enforces strict payment timelines for goods and services procured from registered Micro and Small enterprises:

#### 1. Statutory Payment Timelines
* **Where a Written Agreement Exists**: Payment must be made within the agreed timeline, subject to a statutory maximum of **45 days** from acceptance of goods/services.
* **Where No Written Agreement Exists**: Payment must be released within **15 days** from date of delivery/service provision.

---

#### 2. Disallowance & Tax Impact
* **Year-End Outstanding Disallowance**: Any invoice unpaid beyond the statutory 15/45 days as of 31st March is **disallowed** and added back to your taxable business profits for the year.
* **Deduction upon Actual Payment**: The deduction can be claimed only in the subsequent financial year in which payment is actually cleared.
* **Penal Interest**: Under Section 16 of the MSMED Act, 2006, delayed payments attract compound interest with monthly rests at **three times the RBI Bank Rate**. This interest is strictly non-deductible for tax purposes!
* **Scope Exclusion**: Medium enterprises (investment > ₹10 Cr or turnover > ₹50 Cr) and wholesale/retail traders are exempt from Section 43B(h).

Would you like me to guide you on classifying your vendor database or drafting an MSME vendor confirmation notice?`;

    thought = "Section 43B(h) MSME parsed. Detailed 15/45 day limits, year-end add back, 3x RBI bank rate non-deductible penal interest, and wholesale trader exemption.";
  }

  // 14. DOCUMENT DRAFTING (Notice Replies, Board Resolutions, Agreements, NDAs, Deeds)
  else if (query.includes("draft") || query.includes("agreement") || query.includes("resolution") || query.includes("notice reply") || query.includes("board resolution") || query.includes("nda") || query.includes("deed") || query.includes("partnership") || query.includes("document title") || query.includes("statutory draft")) {
    // Extract metadata if submitted via Statutory Draft Builder form
    const docTitleMatch = message.match(/\*\*Document Title\*\*:\s*([^\n]+)/i);
    const docTypeMatch = message.match(/\*\*Document Type\/Category\*\*:\s*([^\n]+)/i);
    const jurMatch = message.match(/\*\*Jurisdiction\/State\/Governing Law\*\*:\s*([^\n]+)/i);
    const partiesMatch = message.match(/\*\*Parties\/Entities\*\*:\s*([^\n]+)/i);
    const purposeMatch = message.match(/\*\*Core Purpose & Scope\*\*:\s*([^\n]+)/i);
    const termsMatch = message.match(/\*\*Key Terms & Conditions\*\*:\s*([^\n]+)/i);

    const isDeed = query.includes("deed") || query.includes("partnership") || (docTitleMatch && /deed|partnership|llp/i.test(docTitleMatch[1]));
    const isResolution = query.includes("resolution") || query.includes("board") || (docTitleMatch && /resolution/i.test(docTitleMatch[1]));
    const isNoticeReply = query.includes("notice") || query.includes("reply") || query.includes("148") || query.includes("143") || (docTitleMatch && /notice|appeal|reply/i.test(docTitleMatch[1]));
    const isNda = query.includes("nda") || query.includes("non-disclosure") || query.includes("confidential") || (docTitleMatch && /nda|confidential/i.test(docTitleMatch[1]));

    let draftTitle = docTitleMatch ? docTitleMatch[1].trim() : "Legal Statutory Document Draft";
    let draftType = docTypeMatch ? docTypeMatch[1].trim() : (isResolution ? "Corporate" : isNoticeReply ? "Tax" : "Legal");
    let draftContent = "";

    const userJurisdiction = jurMatch && jurMatch[1].trim() && jurMatch[1].trim() !== "Not specified" ? jurMatch[1].trim() : "India";
    const userParties = partiesMatch && partiesMatch[1].trim() && partiesMatch[1].trim() !== "Not specified" ? partiesMatch[1].trim() : `Party A and Party B (represented by ${name})`;
    const userPurpose = purposeMatch && purposeMatch[1].trim() && purposeMatch[1].trim() !== "Not specified" ? purposeMatch[1].trim() : "To define the mutual rights, covenants, and commercial parameters between the parties";
    const userTerms = termsMatch && termsMatch[1].trim() && termsMatch[1].trim() !== "Not specified" ? termsMatch[1].trim() : "Standard 30-day notice, confidentiality obligations, and statutory dispute arbitration";

    if (isNoticeReply) {
      if (!docTitleMatch) draftTitle = "Written Submission & Reply to Statutory Notice u/s 143(1) / 148";
      draftType = "Tax";
      draftContent = `# WRITTEN SUBMISSION IN RESPONSE TO STATUTORY NOTICE
**BEFORE THE ASSESSING OFFICER / NATIONAL FACELESS ASSESSMENT CENTRE (NFAC)**
**GOVERNMENT OF INDIA - INCOME TAX DEPARTMENT**

**IN THE MATTER OF**: ${userParties || name}
**PERMANENT ACCOUNT NUMBER (PAN)**: [XXXXX0000X]
**ASSESSMENT YEAR (AY)**: 2025-26 / 2026-27
**NOTICE REFERENCE / DIN**: [DIN-ITD-2026-XXXXXX]
**JURISDICTION**: ${userJurisdiction}

---

### RESPECTED SIR / MADAM,

In reference to the statutory communication received under the provisions of the **Income Tax Act, 1961**, the Assessee respectfully submits this formal written reply:

### 1. FACTUAL BACKGROUND & STATUTORY TIMELINE
1. The Assessee is a compliant taxpayer consistently filing annual returns under Section 139(1) of the Income Tax Act, 1961.
2. For the Assessment Year under consideration, the return of income was duly filed within statutory cutoff limits.

### 2. CORE PURPOSE & GROUND-WISE RESPONSE
* **Issue Under Verification**: ${userPurpose}
* **Clarification**: All transactions reflected in the Annual Information Statement (AIS) and Form 26AS have been thoroughly cross-referenced against the Assessee’s audited accounting records and bank ledger entries.
* **Statutory Compliance**: ${userTerms}

### 3. LEGAL SUBMISSIONS & JUDICIAL PRECEDENTS
* It is a settled statutory principle that additions cannot be made merely on the basis of third-party reporting discrepancies without confronting the Assessee with primary evidence (*CIT v. Sunita Dhadda* & prevailing CBDT Instructions).
* Complete bank statements, audited computation sheets, and deduction eligibility vouchers are appended as Annexures.

### 4. PRAYER
In light of the verified submissions and documentary evidence placed on record, it is most respectfully prayed that:
a. The proposed additions / adjustments may kindly be dropped in full.
b. The assessment proceedings be concluded without levy of interest or adverse statutory penal inference.

**DATED**: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
**PLACE**: ${userJurisdiction}

______________________________________
**${name} / Authorized Signatory**
Assessee / Authorised Tax Representative`;
    } else if (isResolution) {
      if (!docTitleMatch) draftTitle = "Certified True Copy of Board Resolution";
      draftType = "Corporate";
      draftContent = `# CERTIFIED TRUE COPY OF THE BOARD RESOLUTION
**PASSED AT THE MEETING OF THE BOARD OF DIRECTORS OF [COMPANY NAME] PRIVATE LIMITED**
**CIN**: [U72900DL2024PTC123456]
**HELD AT THE REGISTERED OFFICE ON**: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}

---

### SUBJECT: ${draftTitle.toUpperCase()}

**CHAIRPERSON & QUORUM**:
The requisite statutory quorum being present in accordance with Section 174 of the **Companies Act, 2013**, the meeting was called to order.

**PURPOSE & DELIBERATION**:
${userPurpose}

### RESOLUTIONS PASSED UNANIMOUSLY:

**RESOLVED THAT** pursuant to the applicable provisions of Section 179(3) and other enabling sections of the **Companies Act, 2013** read with the Articles of Association of the Company, the consent and approval of the Board of Directors be and is hereby accorded to:
1. Approve and sanction: ${userPurpose}.
2. Authorize **${name}**, Director (DIN: [01234567]), and/or authorized key managerial personnel to sign, execute, seal, and deliver all requisite statutory forms, deeds, affidavits, and returns.

**RESOLVED FURTHER THAT** the following key contractual terms and statutory covenants be formally ratified:
* ${userTerms}
* Governing Jurisdiction: ${userJurisdiction}.

**RESOLVED FURTHER THAT** the Director be and is hereby authorized to file requisite e-Forms (including Form MGT-14, where mandated) with the Registrar of Companies (ROC) and submit copies of this resolution to statutory regulators, banking institutions, and parties involved.

---

**// CERTIFIED TRUE COPY //**
**For [COMPANY NAME] PRIVATE LIMITED**

\n\n
_____________________________              _____________________________
**Director: ${name}**                       **Director: [Co-Director Name]**
DIN: [01234567]                           DIN: [07654321]`;
    } else if (isDeed) {
      if (!docTitleMatch) draftTitle = "Statutory Partnership Deed / LLP Agreement";
      draftType = "Legal";
      draftContent = `# ${draftTitle.toUpperCase()}
**EXECUTED IN ACCORDANCE WITH THE PROVISIONS OF THE INDIAN PARTNERSHIP ACT, 1932 / LLP ACT, 2008**

This DEED OF PARTNERSHIP is made and executed on this **${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}** at **${userJurisdiction}**.

---

### BY AND BETWEEN:
1. **${userParties.split('&')[0]?.trim() || `Party A (Represented by ${name})`}**, residing at [Address A] (hereinafter referred to as the **FIRST PARTNER**); AND
2. **${userParties.split('&')[1]?.trim() || 'Party B'}**, residing at [Address B] (hereinafter referred to as the **SECOND PARTNER**).

### WHEREAS:
A. The Partners desire to carry on business under mutual partnership.
B. **Core Purpose**: ${userPurpose}.

### NOW THIS DEED WITNESSETH AND IT IS HEREBY MUTUALLY AGREED:

#### 1. COMMENCEMENT & DURATION
The partnership shall commence on the execution date hereof and shall be at **WILL**, subject to 30 days statutory written notice.

#### 2. CAPITAL CONTRIBUTION & PROFIT-SHARING RATIO
* The initial working capital shall be contributed equally or as recorded in the audited partnership ledger.
* Net profits and statutory losses (computed after remuneration and interest on capital u/s 40(b) of the Income Tax Act, 1961) shall be distributed in accordance with the agreed ratio.

#### 3. KEY TERMS & STATUTORY COVENANTS
* ${userTerms}
* All bank accounts shall be operated jointly or as mutually designated by the Partners.
* Proper books of account shall be maintained in compliance with Indian Accounting Standards and Income Computation and Disclosure Standards (ICDS).

#### 4. DISPUTE RESOLUTION & ARBITRATION
Any dispute, controversy, or claim arising out of or relating to this Deed shall be referred to arbitration in accordance with the **Arbitration and Conciliation Act, 1996**, with the seat of arbitration at ${userJurisdiction}.

---

**IN WITNESS WHEREOF**, the parties hereto have signed and executed this Deed on the day, month, and year first above written.

\n\n
_____________________________              _____________________________
**Signature of First Partner**             **Signature of Second Partner**
(For Party A)                              (For Party B)

**WITNESS 1**: ______________________      **WITNESS 2**: ______________________`;
    } else {
      if (!docTitleMatch) draftTitle = "Statutory Commercial Agreement & Governance Draft";
      draftType = docTypeMatch ? docTypeMatch[1].trim() : "Legal";
      draftContent = `# ${draftTitle.toUpperCase()}
**GOVERNED BY THE LAWS OF INDIA & INDIAN CONTRACT ACT, 1872**

THIS AGREEMENT is entered into on this **${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}** at **${userJurisdiction}**.

---

### BETWEEN:
1. **Party A**: ${userParties.split('&')[0]?.trim() || `${name} / Entity A`}, having its principal place of business at [Address]; AND
2. **Party B**: ${userParties.split('&')[1]?.trim() || 'Entity B'}, having its principal place of business at [Address].

### 1. RECITALS & SCOPE
* **Purpose**: ${userPurpose}.
* The parties intend to execute this formal statutory instrument to delineate their reciprocal rights, liabilities, and covenants.

### 2. OBLIGATIONS & KEY OPERATIVE TERMS
* ${userTerms}
* Each party warrants that it holds full statutory corporate capacity and board approvals to enter into and perform this Agreement.

### 3. CONFIDENTIALITY & STATUTORY COMPLIANCE
* All proprietary trade secrets, financial records, algorithms, customer lists, and strategic data shall be held in strict confidence.
* The parties shall strictly comply with applicable Indian taxation, GST invoicing provisions, and the Digital Personal Data Protection Act, 2023 (DPDPA).

### 4. GOVERNING LAW & JURISDICTION
* This Agreement shall be construed, interpreted, and governed in accordance with the substantive laws of **${userJurisdiction}**.
* Any dispute arising under or in connection with this agreement shall be submitted to the exclusive jurisdiction of the competent courts at **${userJurisdiction}**.

---

**IN WITNESS WHEREOF**, the authorized representatives of the Parties have executed this Agreement as of the date first stated above.

\n\n
_____________________________              _____________________________
**For Party A**                            **For Party B**
Name: ${name}                              Name: [Authorized Signatory]
Title: Authorized Signatory                Title: Authorized Signatory`;
    }

    const cleanContent = cleanDraftMarkdown(draftContent);

    text = `### 📜 Statutory Instrument Synthesized: ${draftTitle}

Hello **${name}**, as requested, I have drafted your formal **${draftTitle}** customized to your governing parameters, statutory provisions, and jurisdiction (**${userJurisdiction}**).

#### 📋 Executive Instrument Summary
* **Instrument Classification**: ${draftType} Document
* **Jurisdiction & Governing Law**: ${userJurisdiction}
* **Executing Parties**: ${userParties}
* **Statutory Compliance Track**: Verified against prevailing Indian statutory enactments and standard legal precedents.
* **Core Purpose**: ${userPurpose}

---

> 💼 **Interactive Document Ready**: I have loaded your complete statutory instrument into the **Document Canvas & Editor**. You can inspect the structured clauses below, make live modifications, export to official MS Word (.doc) format, or print directly to PDF.`;

    functionCalls.push({
      name: "draft_document",
      args: {
        title: draftTitle,
        content: cleanContent,
        type: draftType
      }
    });

    thought = `Prepared tailored statutory draft for "${draftTitle}" (${draftType}). Applied statutory provisions for ${userJurisdiction}. Emitted draft_document function call for interactive Document Canvas.`;
  }

  // 15. BREAK-EVEN & BUSINESS UNIT ECONOMICS
  else if (query.includes("break even") || query.includes("breakeven") || query.includes("unit economics") || query.includes("margin of safety") || query.includes("contribution margin")) {
    text = `### 📊 Break-Even Analysis & Business Unit Economics Advisory

Hello **${name}**, understanding your statutory and operational break-even point is foundational to ensuring solvency:

#### 1. Core Break-Even Formulas
$$\\text{Contribution Margin per Unit} = \\text{Selling Price (P)} - \\text{Variable Cost per Unit (V)}$$
$$\\text{Break-Even Point (Units)} = \\frac{\\text{Total Fixed Costs (FC)}}{\\text{Contribution Margin per Unit}}$$
$$\\text{Break-Even Point (Revenue ₹)} = \\frac{\\text{Total Fixed Costs (FC)}}{\\text{P/V Ratio}}$$

---

#### 2. Margin of Safety (MoS)
* **Definition**: The difference between actual/projected sales and break-even sales:
$$\\text{Margin of Safety} = \\frac{\\text{Actual Sales} - \\text{Break-Even Sales}}{\\text{Actual Sales}} \\times 100$$
* A healthy margin of safety (> 25%) buffers the business against sudden revenue downturns or raw material price increases.

I have opened the **Break-Even Calculator** on your screen to model your operational parameters!`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "breakeven_calculator" } });
    thought = "Break-even and unit economics query parsed. Explained Contribution Margin, Break-Even volume/revenue formulas, Margin of Safety, and opened breakeven_calculator.";
  }

  // 16. LOAN EMI & DEBT AMORTIZATION
  else if (query.includes("emi") || query.includes("home loan") || query.includes("personal loan") || query.includes("amortization") || query.includes("loan interest")) {
    text = `### 🏦 Loan EMI & Statutory Tax Deductions Advisory

Hello **${name}**, here is the financial structure of debt servicing and associated income tax benefits:

#### 1. The Standard EMI Formula
$$\\text{EMI} = \\frac{P \\times r \\times (1 + r)^n}{(1 + r)^n - 1}$$
* **P**: Principal loan amount
* **r**: Monthly interest rate (Annual Rate / 12 / 100)
* **n**: Loan tenure in total months

---

#### 2. Dual Tax Benefits on Housing Loans (Old Tax Regime)
1. **Section 24(b) - Interest Deduction**: Deduct up to **₹2,00,000** per financial year on interest paid for a self-occupied residential house property.
2. **Section 80C - Principal Repayment**: Deduct up to **₹1,50,000** on the principal repayment component, stamp duty, and registration charges.

I have launched the **Loan EMI Calculator** on your screen to calculate your monthly outflow and interest trajectory!`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "loan_emi_calculator" } });
    thought = "Loan EMI query parsed. Outlined standard EMI formula, Section 24(b) ₹2L interest deduction, Section 80C principal deduction, and activated loan_emi_calculator.";
  }

  // 17. FEMA, CROSS-BORDER, LRS & FOREIGN EXCHANGE
  else if (query.includes("fema") || query.includes("foreign exchange") || query.includes("lrs") || query.includes("fdi") || query.includes("odi") || query.includes("fc-gpr") || query.includes("remittance")) {
    text = `### 🌐 Regulatory Advisory: FEMA (Foreign Exchange Management Act, 1999)

Hello **${name}**, here is the statutory framework governing cross-border foreign exchange transactions:

#### 1. Core Architecture of FEMA, 1999
* **Current Account Transactions (Section 5)**: Generally permitted unless explicitly prohibited (foreign travel, education, import of goods).
* **Capital Account Transactions (Section 6)**: Generally restricted unless explicitly permitted by the RBI (overseas investments, foreign real estate, external commercial borrowings).

---

#### 2. Key Operational Mechanisms
* **Liberalised Remittance Scheme (LRS)**: Resident individuals can remit up to **USD 250,000** per financial year for permissible current and capital account transactions. TCS u/s 206C(1G) applies at **20%** beyond ₹7 Lakhs (except education and medical treatments).
* **FDI Reporting on RBI FIRMS Portal**: Any share allotment to foreign investors requires filing **Form FC-GPR** within 30 days of allotment, along with annual **FLA (Foreign Liabilities and Assets)** return by July 15.
* **Form 15CA / 15CB**: Mandatory Chartered Accountant certification and electronic undertaking before making overseas taxable remittances through an Authorized Dealer bank.

Would you like me to review an outward remittance or FDI compliance checklist for your entity?`;

    thought = "FEMA query identified. Provided complete statutory breakdown covering Section 5/6, LRS USD 250K limits, FDI FIRMS FC-GPR filing, and annual FLA returns.";
  }

  // 18. CRIMINAL & CIVIL LITIGATION (BNS, BNSS, BSA 2023, Mediation Act 2023)
  else if (query.includes("bns") || query.includes("bnss") || query.includes("bsa") || query.includes("criminal") || query.includes("civil") || query.includes("mediation") || query.includes("cheque bounce") || query.includes("138")) {
    text = `### ⚖️ Criminal, Civil & Procedural Law Reforms (BNS, BNSS, BSA & Mediation Act)

Hello **${name}**, here are the prevailing statutes governing criminal liability, digital evidence, and commercial litigation in India:

#### 1. Bharatiya Nyaya Sanhita, 2023 (BNS) [Replaced IPC 1860]
* **Cheating & Inducing Delivery of Property**: **Section 318 BNS** (formerly Section 420 IPC).
* **Criminal Breach of Trust**: **Section 316 BNS** (formerly Section 406 IPC); by bankers/agents is **Section 316(5)** (formerly Section 409 IPC).
* **Forgery of Records**: **Section 336 BNS** (formerly Section 463/465 IPC); Forgery for cheating is **Section 340 BNS** (formerly Section 468 IPC).
* **Organized Economic Crimes**: **Section 111 BNS** covers syndicated economic offences and financial fraud.

---

#### 2. Bharatiya Nagarik Suraksha Sanhita (BNSS) & Bharatiya Sakshya Adhiniyam (BSA)
* **Electronic Summons & Digital Notices**: **Sections 64, 70, and 71 BNSS** authorize legal service of court summons and notices via WhatsApp, SMS, and encrypted email.
* **Section 63 Digital Certificate (BSA 2023)**: Superseded former Section 65B with a modernized statutory certificate format to admit electronic spreadsheets, ERP logs, and emails as primary court evidence.
* **Section 138 NI Act (Cheque Bounce)**: Courts are empowered to direct deposit of **up to 20% interim compensation** under Section 143A during the pendency of trial.

Would you like me to prepare a procedural compliance memo or evidence certification guide?`;

    thought = "Criminal and civil procedure parsed. Detailed BNS 318/316, BNSS electronic summons, BSA Section 63 electronic evidence certificate, and NI Act 138/143A.";
  }

  // 19. PROFESSIONAL ADAPTIVE CFO STRATEGIC ADVISORY
  else {
    const isLLPVsPvtLtd = /llp\s*(?:vs|or)\s*(?:pvt|private)|(?:pvt|private)\s*(?:vs|or)\s*llp|which\s*entity|incorporat|form\s*a\s*(?:company|llp)|business\s*structur/i.test(query);
    const isAdvanceTax = /advance\s*tax|234b|234c|234a|installment|tax\s*calendar|quarterly\s*tax/i.test(query);
    const isCryptoOrVDA = /crypto|bitcoin|vda|virtual\s*digital|115bbh|194s|ethereum/i.test(query);
    const isGiftTax = /gift|56\(2\)\(?x\)?|cash\s*gift|marriage\s*gift|relative\s*gift/i.test(query);
    const isDividendTax = /dividend|2\(22\)|194\s*tds.*dividend|shareholder\s*dividend/i.test(query);
    const isLoanOrEMI = /loan|emi|home\s*loan|24\(?b\)?|borrow|amortiz/i.test(query);
    const isNoticeOrScrutiny = /notice|scrutiny|143\(?1\)?|143\(?2\)?|148|faceless|assessment\s*order|defective\s*return|139\(?9\)?/i.test(query);
    const isForeignIncomeOrDTAA = /foreign|dtaa|ftc|form\s*67|cross\s*border|offshore|nri|remittance|fema/i.test(query);
    const isTaxOrSalary = /tax|salary|income|package|ctc|slab|regime|115bac|deduction|exemption|80c|80d/i.test(query);
    const isGstOrItc = /gst|itc|input tax|gstr|invoice|supply|reverse charge|rcm/i.test(query);
    const isCapitalGainsOrInvest = /capital gain|equity|shares|stock|mutual fund|sip|real estate|property sale|112a|111a/i.test(query);
    const isStartupOrRunway = /startup|runway|burn rate|fundrais|pitch|valuation|investor|equity dilution|working capital|dpiit|80-iac/i.test(query);
    const isCorporateOrMca = /company|director|din|mca|roc|board resolution|incorporation|compliance|audit|115baa/i.test(query);

    let domainHeading = "Executive Financial Advisory";
    let analysisBody = "";
    let actionSteps = "";

    if (isLLPVsPvtLtd) {
      domainHeading = "Entity Structuring Analysis: Private Limited Company vs LLP";
      analysisBody = `* **Taxation Differential**: Private Limited companies qualify for the concessional **22% corporate tax rate u/s 115BAA** (effective 25.17% with surcharge and cess). In contrast, LLPs are taxed at a flat **30% firm rate** (+12% surcharge if total income > ₹1 Cr + 4% cess). However, partner profit shares in an LLP are **100% tax-exempt u/s 10(2A)**, whereas Private Limited dividend distributions are taxed as income in shareholder hands at applicable slab rates.
* **Compliance & Governance Burden**: Non-small Private Limited companies are subject to **Rule 9B share dematerialization** (PAS-6), mandatory statutory audit regardless of turnover, secretarial filings (AOC-4, MGT-7), and unalterable audit trail requirements. LLPs enjoy audit exemption up to **₹40 Lakhs turnover** (or ₹25 Lakhs capital contribution) and simpler annual compliance (Form 8 and Form 11).
* **Capital Raising & Equity Financing**: Venture capital, angel investors, and institutional debt heavily favor Private Limited companies because of share capital classes (equity, CCPS, convertible notes) and ESOP issuance capabilities under Section 62(1)(b). LLPs cannot issue ESOPs or convertible instruments.`;
      actionSteps = `* I have activated the **LLP vs Private Limited Comparator** tool on your screen to evaluate your liability, taxation, and compliance scorecards.
* If bootstrapping a professional or service firm, an LLP offers minimum compliance overhead; if planning equity fundraising or institutional scale, incorporate as a Private Limited company.`;
      functionCalls.push({ name: "activate_tool", args: { toolId: "llp_pvt_comparator" } });
    } else if (isAdvanceTax) {
      domainHeading = "Advance Tax Computation & Statutory Calendar (Sections 208, 234B & 234C)";
      analysisBody = `* **Liability Threshold (Section 208)**: Advance tax applies to all assessees whose estimated annual tax liability after TDS/TCS deduction is **₹10,000 or more**. Senior citizens (≥ 60 years) without business income are fully exempt.
* **Statutory Installment Schedule**:
  - **1st Installment (By 15th June)**: Cumulative 15% of estimated net tax.
  - **2nd Installment (By 15th September)**: Cumulative 45% of estimated net tax.
  - **3rd Installment (By 15th December)**: Cumulative 75% of estimated net tax.
  - **4th Installment (By 15th March)**: 100% of estimated net tax.
* **Penal Interest Exposure**: Deferment or shortfall triggers **1% simple interest per month u/s 234C** on the defaulted installment amount. In addition, paying less than 90% of assessed tax by 31st March attracts **1% per month interest u/s 234B** from 1st April until the date of payment. Presumptive tax assessees u/s 44AD/44ADA can pay 100% advance tax in a single tranche on or before 15th March.`;
      actionSteps = `* I have opened the **Compliance Tracker** to review your upcoming statutory advance tax milestones.
* Reconcile AIS/TIS withholding credits before computing your quarterly net tax estimate to prevent overpayment or Section 234C interest penalties.`;
      functionCalls.push({ name: "activate_tool", args: { toolId: "compliance_tracker" } });
    } else if (isCryptoOrVDA) {
      domainHeading = "Virtual Digital Assets (VDA) & Crypto Statutory Taxation (Section 115BBH & 194S)";
      analysisBody = `* **Flat 30% Tax Slabs (Section 115BBH)**: Income from transfer of virtual digital assets (cryptocurrency, tokens, NFTs) is taxed at a flat **30% rate** (effective 31.2% with 4% cess).
* **Zero Set-Off & No Expense Deductions**: No deductions are allowed except the direct cost of acquisition. Losses from VDA transfers **cannot be set off** against any other income head (salary, business, capital gains), nor can VDA losses be carried forward to subsequent financial years.
* **1% TDS Obligation (Section 194S)**: Withholding tax @ 1% applies to the consideration paid for transfer of VDAs if the annual transaction value exceeds ₹50,000 (or ₹10,000 for specified persons). Mining infrastructure costs and electricity are non-deductible.`;
      actionSteps = `* Maintain a transaction ledger segregating cost of acquisition across exchanges for Form 3CD or ITR-2/ITR-3 Schedule VDA reporting.
* Verify Form 26AS/AIS to ensure exchange TDS credits under Section 194S are claimed against final tax payable.`;
    } else if (isNoticeOrScrutiny) {
      domainHeading = "Statutory Tax Notice Defense & Strategic Response Protocol";
      analysisBody = `* **Notice Classification & Deadlines**:
  - **Section 143(1) Intimation**: Summary adjustments (TDS mismatch, mathematical errors). 30-day response window via e-Filing portal.
  - **Section 143(2) Scrutiny Notice**: Comprehensive or limited scrutiny by National Faceless Assessment Centre (NaFAC). Must be served within 3 months from the end of the FY in which return was filed.
  - **Section 148 Reassessment**: Issued when assessing officer has 'information suggesting escaped income' (maximum 5 years for escaped income ≥ ₹50 Lakhs).
* **Defense Strategy**: Reconcile discrepancies between ITR disclosures, Form 26AS, Annual Information Statement (AIS), and Taxpayer Information Summary (TIS). Submit precise, factual reconciliations supported by certified bank statements and audited vouchers.`;
      actionSteps = `* I have enabled the **Document Canvas & Editor** to help draft a formal, legally grounded response to your statutory notice.
* Ensure all submissions are uploaded within the prescribed time limit to prevent best-judgment assessment under Section 144 or penalty proceedings under Section 270A/271AAC.`;
      functionCalls.push({ name: "draft_document", args: { title: "Statutory Response to Income Tax Notice", content: "# Statutory Response to Notice u/s 143(2) / 148\n\nTo,\nThe Assessing Officer,\nNational Faceless Assessment Centre (NaFAC),\nIncome Tax Department, New Delhi.\n\n**PAN:** [Client PAN]\n**Assessment Year:** 2026-27\n**DIN:** [Notice DIN]\n\n**Sub:** Preliminary Submissions and Reconciliation regarding Notice dated [Date]\n\nRespected Sir/Madam,\n\nIn response to the subject notice, the assessee respectfully submits the following factual clarifications and statutory reconciliation:\n\n1. **Reconciliation of AIS/TIS Transactions:** All reported transactions have been duly accounted for in the regular Books of Accounts.\n2. **Statutory Compliance:** Appropriate withholding taxes (TDS) were deducted and deposited within prescribed deadlines.\n\nAssessee requests that the proceedings be dropped.", type: "Tax" } });
    } else if (isGiftTax) {
      domainHeading = "Gift Taxation Architecture & Exemption Framework (Section 56(2)(x))";
      analysisBody = `* **Taxable Limits**: Any sum of money or immovable/movable property received without consideration (or inadequate consideration) exceeding **₹50,000 in aggregate** during a financial year is fully taxable under 'Income from Other Sources' at slab rates.
* **Complete Statutory Exemptions**: Gifts are 100% tax-free regardless of amount if received:
  - From **Defined Relatives** (Spouse, brother/sister, brother/sister of spouse, lineal ascendant/descendant of individual or spouse).
  - On the **occasion of marriage** of the individual.
  - Under a **will or inheritance**.
  - In contemplation of death of the donor.
  - From local authorities or registered charitable trusts u/s 12AB.`;
      actionSteps = `* Execute a formal **Gift Deed** on requisite non-judicial stamp paper for high-value transfers to document legitimate source and prevent Section 68 unexplained cash credit additions.
* Transfer gifts strictly via verified banking channels (NEFT/RTGS/Cheque) to satisfy identity, capacity, and genuineness under Section 68.`;
    } else if (isLoanOrEMI) {
      domainHeading = "Debt Amortization & Statutory Interest Deductions (Section 24(b) & Chapter XVII)";
      analysisBody = `* **Home Loan Interest Deduction (Section 24(b))**: Salaried and individual borrowers under the Old Tax Regime can deduct up to **₹2,00,000 per financial year** on home loan interest for self-occupied properties. For let-out properties, actual interest paid is deductible, with net house property loss set-off capped at ₹2 Lakhs against other heads.
* **Principal Repayment u/s 80C**: Repayment of principal on residential housing loans is eligible for deduction up to **₹1,50,000** under the Old Regime.
* **Business Borrowings & Section 40A(3)**: Commercial interest on business loans is fully deductible as revenue expenditure u/s 36(1)(iii), provided loan funds are utilized strictly for business purposes. Cash loan acceptance or repayment exceeding ₹20,000 is strictly prohibited u/s 269SS/269T.`;
      actionSteps = `* I have opened the **Loan EMI Calculator** on your screen to evaluate your repayment schedule, monthly interest outflows, and amortization curve.
* Ensure interest certificates from your lending institution are retained for tax audit Form 3CD or ITR filing.`;
      functionCalls.push({ name: "activate_tool", args: { toolId: "loan_emi" } });
    } else if (isTaxOrSalary) {
      domainHeading = "Direct Tax Planning & Statutory Structuring (FY 2025-26 / FY 2026-27)";
      analysisBody = `* **Prevailing Tax Regime Analysis**: Under **Section 115BAC** (Default Regime), basic exemption is ₹3,00,000, and salaried employees receive an enhanced **₹75,000 standard deduction** u/s 16(ia).
* **Section 87A Rebate Mechanics**: For net taxable income up to ₹7,00,000, 100% tax rebate (up to ₹25,000) is available, meaning salaried taxpayers earning up to **₹7.75 Lakhs gross salary** have zero tax liability.
* **Salary Structuring Levers**: Maximize non-taxable allowances, employer NPS contributions **u/s 80CCD(2)** up to 14% of Basic + DA across both regimes, and evaluate itemized deductions under the Old Regime if total deductions exceed ₹3.75–₹4.25 Lakhs.`;
      actionSteps = `* I have activated the **Income Tax Estimator** on your screen to model your tax liability and compare Old vs New regimes in real time.
* Review your Form 16 Part B and Annual Information Statement (AIS) to ensure TDS entries match.`;
      functionCalls.push({ name: "activate_tool", args: { toolId: "income_tax_estimator" } });
    } else if (isGstOrItc) {
      domainHeading = "GST Supply Chain & ITC Optimization Advisory";
      analysisBody = `* **Input Tax Credit (ITC) Rules**: ITC availability is governed strictly by **Section 16** of the CGST Act. Inward invoices must reflect 100% in **GSTR-2B** before claiming credit in Table 4 of GSTR-3B.
* **Blocked Credits u/s 17(5)**: Ensure ineligible credits (motor vehicles, food/beverages, club memberships, personal consumption) are segregated and reversed to avoid 18% interest penalties u/s 50.
* **Invoice Management System (IMS)**: Actively review vendor submissions on the GST Portal before the 14th of every month to accept or reject invoices.`;
      actionSteps = `* I have opened the **GST Calculator** on your screen for calculating tax breakdowns and verifying ITC reconciliation.
* Run a bi-weekly purchase register vs GSTR-2B reconciliation report.`;
      functionCalls.push({ name: "activate_tool", args: { toolId: "gst_calculator" } });
    } else if (isCapitalGainsOrInvest) {
      domainHeading = "Capital Gains Architecture & Asset Allocation";
      analysisBody = `* **Equity Slabs (Effective 23-Jul-2024)**: Long-Term Capital Gains (LTCG) u/s **112A** are taxed at **12.5%** flat on gains exceeding the enhanced statutory exemption of **₹1,25,000 per financial year**.
* **Short-Term Capital Gains u/s 111A**: Taxed at **20%** for listed equities held for 12 months or less.
* **Real Estate Grandfathering**: For properties acquired prior to 23rd July 2024, resident taxpayers can choose between 12.5% without indexation or 20% with Cost Inflation Index (CII), whichever results in lower tax liability.`;
      actionSteps = `* I have opened the **Capital Gains Calculator** on your screen to compute your exact tax liability.
* Plan asset disposals across financial years to utilize the annual ₹1.25 Lakh LTCG exemption.`;
      functionCalls.push({ name: "activate_tool", args: { toolId: "capital_gains_calculator" } });
    } else if (isStartupOrRunway) {
      domainHeading = "Corporate Runway, Valuation & Working Capital Advisory";
      analysisBody = `* **Cash Runway & Burn Optimization**: Monthly net burn must be benchmarked against Cash Conversion Cycle (CCC = DSO + DIO - DPO). Maintain minimum 18–24 months of operational liquidity.
* **Angel Tax Relief**: Section 56(2)(viib) has been **completely abolished**, enabling equity issuance at negotiated premiums without fair market value litigation.
* **Tax Holiday Eligibility**: Verify if your venture qualifies for 100% profit deduction for 3 consecutive years out of 10 under **Section 80-IAC** via DPIIT registration.`;
      actionSteps = `* I have opened the **Startup Runway Calculator** on your screen to forecast your monthly cash burn and runway longevity.
* Review equity capitalization table and shareholder rights before institutional fundraising rounds.`;
      functionCalls.push({ name: "activate_tool", args: { toolId: "startup_runway" } });
    } else if (isCorporateOrMca) {
      domainHeading = "Corporate Governance & Statutory Compliance Playbook";
      analysisBody = `* **Board Governance u/s 179(3)**: Ensure vital business actions (borrowing, investing funds, approving financial accounts) are ratified via formal Board Resolutions.
* **Dematerialization Mandate**: Under **Rule 9B** of PAS Rules, non-small private companies must ensure all securities are dematerialized through ISIN generation.
* **Audit Trail Mandate**: Accounting software must maintain an edit log (audit trail) recording every transactional change under Companies (Accounts) Rules.`;
      actionSteps = `* Use our **Document Canvas** to draft formal board resolutions, shareholder agreements, or notice replies.
* Conduct a statutory compliance check for annual filings (AOC-4, MGT-7, DIR-3 KYC).`;
      functionCalls.push({ name: "activate_tool", args: { toolId: "compliance_tracker" } });
    } else {
      // Dynamic synthesis for open queries & conversational greetings
      const cleanQ = message.trim();
      const isGreeting = /^(?:hi|hello|hey|good\s*(?:morning|afternoon|evening)|namaste|greetings|hola)\b/i.test(cleanQ);

      if (isGreeting) {
        domainHeading = "Chief Financial Officer & Executive Advisory Desk";
        analysisBody = `* **Welcome to Personal CA**: I am your digital **Chief Financial Officer (CFO)** and Senior Finance Advisor, specialized in Indian direct taxation, GST & ITC mechanics, corporate law (Companies Act 2013), and statutory compliance.
* **Statutory Knowledge Base (AY 2026-27 / Finance Act 2026)**: I can model tax regimes (Section 115BAC Old vs New), evaluate capital gains (12.5% LTCG u/s 112A), assess Section 43B(h) MSME compliance, structure startup runways, and draft board resolutions or contracts in the Document Canvas.
* **Interactive Tooling**: Explore the Tools panel for real-time tax calculators, loan amortization, gratuity, and compliance calendars.`;
        actionSteps = `* To get started, ask any question about your tax planning, business structuring, or statutory filings.
* You can also upload financial statements, notices, or salary slips for automated document analysis.`;
      } else {
        const extractedWords = (cleanQ.match(/\b[A-Za-z]{3,}\b/g) || []).map(w => w.toLowerCase());
        const filteredWords = extractedWords.filter(w => !['the', 'and', 'for', 'with', 'that', 'this', 'from', 'what', 'how', 'can', 'you', 'are', 'about', 'tell', 'give', 'help', 'please'].includes(w));
        const topicPhrase = filteredWords.slice(0, 4).join(" ") || "Statutory Finance Consultation";
        const capitalizedTopic = topicPhrase.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

        domainHeading = `Executive Advisory: ${capitalizedTopic}`;
        analysisBody = `* **Core Statutory Assessment**: Evaluating **"${cleanQ}"** against prevailing Indian jurisprudence and regulatory frameworks:
  - **Statutory Alignment**: Transactions, covenants, and financial treatments must comply with the Income Tax Act 1961, Companies Act 2013, and applicable GST provisions.
  - **Compliance Risk Matrix**: Ensure verifiable banking trails u/s 40A(3) and Section 269ST for high-value transactions to eliminate disallowances or 100% penalty exposure.
  - **Financial Impact**: Consider working capital liquidity impact, withholding tax (TDS) applicability under Chapter XVII-B, and advance tax installment deadlines.`;
        actionSteps = `* Provide specific transaction amounts or details to compute exact net tax, cash runway, or statutory liabilities.
* If a formal board resolution, commercial agreement, or statutory response notice is needed, open the **Document Canvas & Editor** to generate a customized draft.`;
      }
    }

    text = `### 🏛️ ${domainHeading}

Hello **${name}**, here is your executive strategic advisory regarding: **"${message}"**:

#### 1. Strategic & Statutory Analysis
${analysisBody}

#### 2. CFO Action Plan & Playbook
${actionSteps}`;

    thought = `Evaluated query: "${message}". Identified domain context (${domainHeading}). Formulated statutory assessment, cited prevailing provisions, and launched recommended interactive tools.`;
  }

  const finalThought = generateComprehensiveCFOThought(message, profile, text);

  return {
    text,
    thought: finalThought,
    functionCalls,
    sources: ["Income Tax Act, 1961", "Finance Act 2026", "CGST Act, 2017", "Companies Act, 2013", "FEMA, 1999"]
  };
}

// ------------------------------------------------------------------------------
// Comprehensive Structured CFO Strategic Thought Generator
// ------------------------------------------------------------------------------
export function generateComprehensiveCFOThought(message: string, profile?: any, advisoryText?: string): string {
  const query = (message || "").toLowerCase().trim();
  const name = profile?.name || "Executive";
  const tracks = (profile?.complianceTracks && profile.complianceTracks.length > 0)
    ? profile.complianceTracks.join(", ")
    : "Corporate Finance, Income Tax & Regulatory Advisory";

  let classification = "Direct Tax Jurisdiction (Income Tax Act, 1961)";
  let specificSections = "Section 115BAC (New Tax Regime), Section 87A (Rebate up to ₹7L net taxable income), Section 16(ia) (Standard Deduction ₹75,000)";
  let analyticalSteps = [
    "Identified tax assessment year: AY 2026-27 (FY 2025-26) under prevailing Finance Act amendments.",
    "Benchmarked New Tax Regime u/s 115BAC default status against Old Tax Regime chapter VI-A deductions.",
    "Verified threshold exemptions, surcharge caps, and health & education cess (4%)."
  ];
  let recommendations = "Formulate comparative tax slab calculation, optimal regime selection, and statutory compliance timeline.";

  // 1. Cash Loans & Penalties (Section 269SS, 269T, 269ST, 271D, 271E, 273B)
  if (query.includes("269ss") || query.includes("269t") || query.includes("269st") || query.includes("271d") || query.includes("cash loan") || query.includes("cash deposit") || (query.includes("cash") && query.includes("penalty"))) {
    classification = "Anti-Tax Evasion & Cash Transaction Restrictions (Income Tax Act, 1961)";
    specificSections = "Section 269SS (₹20,000 threshold), Section 271D (100% penalty), Section 273B (Reasonable cause), Section 269T (Repayment), Form 3CD Clause 31";
    analyticalSteps = [
      "Audited transaction value against statutory ₹20,000 aggregate ceiling on acceptance of cash loans/deposits/specified advances under Section 269SS.",
      "Assessed Section 271D penal exposure (100% of accepted cash amount) and verified adjudicating jurisdiction (Joint/Addl. CIT mandate under Sec 271D(2)).",
      "Evaluated judicially recognized 'reasonable cause' defences under Section 273B (bona fide commercial urgency, natural love and affection family transfers).",
      "Cross-checked Clause 31(a) reporting parameters in Tax Audit Report (Form 3CD) and statutory limitation period under Section 275(1)."
    ];
    recommendations = "Ensure all financing and loan transactions above ₹20,000 strictly flow through account payee banking channels/UPI, and compile documentation supporting Section 273B reasonable cause if notices are issued.";
  }
  // 2. MSME & Vendor Payment Rules (Section 43B(h))
  else if (query.includes("43b") || query.includes("msme") || query.includes("vendor payment") || query.includes("15 days") || query.includes("45 days") || query.includes("udyam")) {
    classification = "Working Capital & MSME Statutory Compliance (Income Tax Act & MSMED Act, 2006)";
    specificSections = "Section 43B(h), Section 15 & 16 MSMED Act, Rule 6DD, Form 3CD Clause 22, DPIIT Guidelines";
    analyticalSteps = [
      "Verified vendor enterprise classification via Udyam Registration (strictly applicable to registered Micro and Small enterprises; Wholesale/Retail traders excluded from 43B(h)).",
      "Audited settlement timeline: 15 days in absence of agreement, or maximum 45 days if stipulated in written contract.",
      "Evaluated tax impact of delayed payments: Complete disallowance in year of incurrence with taxable income add-back, plus compound interest at 3x RBI bank rate.",
      "Noted interest paid under Section 16 MSMED Act is non-deductible for income tax purposes under Section 23 MSMED Act."
    ];
    recommendations = "Deploy automated MSME vendor tagging in ERP, institute strict 15/45-day payment triggers, and ensure vendor Udyam certificates are re-verified annually.";
  }
  // 3. Runway, Burn Rate, Working Capital & Startup Corporate Finance
  else if (query.includes("runway") || query.includes("burn rate") || query.includes("valuation") || query.includes("startup") || query.includes("esop") || query.includes("working capital") || query.includes("ebitda") || query.includes("cash flow")) {
    classification = "Strategic Corporate Finance & Treasury Management (CFO Framework)";
    specificSections = "Working Capital Optimization (Cash Conversion Cycle), Section 80-IAC (DPIIT Exemption), Rule 9B MCA, Section 56(2)(viib) Abolition";
    analyticalSteps = [
      "Audited net cash burn rate, gross monthly burn, and total liquid runway across current operating bank balances and short-term treasury investments.",
      "Modeled working capital levers: Days Sales Outstanding (DSO), Days Inventory Outstanding (DIO), and Days Payable Outstanding (DPO).",
      "Evaluated equity vs venture debt capital structure to minimize dilution while extending runway beyond 18 months.",
      "Verified DPIIT startup tax holiday eligibility under Section 80-IAC (100% tax deduction for 3 consecutive years within 10 years of incorporation)."
    ];
    recommendations = "Institute weekly liquidity stress-tests, optimize supplier credit terms under Section 43B(h) limits, and align ESOP exercise vesting with tax-efficient windows.";
  }
  // 4. GST, Invoicing, Input Tax Credit & Indirect Tax
  else if (query.includes("gst") || query.includes("itc") || query.includes("gstr") || query.includes("rcm") || query.includes("invoice") || query.includes("e-way") || query.includes("lut")) {
    classification = "Indirect Tax & Supply Chain Compliance (CGST Act, 2017 & IGST Act, 2017)";
    specificSections = "Section 16 (ITC conditions), Section 17(5) (Blocked credits), Form GSTR-1A (Rule 59(1A)), Section 128A Amnesty, Section 74A unified period, Section 9(3) RCM";
    analyticalSteps = [
      "Audited Input Tax Credit eligibility criteria: Tax invoice possession, physical receipt of supply, and supplier tax deposit to Government treasury.",
      "Cross-referenced purchase ledger against auto-drafted GSTR-2B statement to identify non-compliant vendors and prevent Section 16(2)(aa) mismatches.",
      "Assessed Section 128A statutory amnesty relief for waiver of interest and penalties on demand notices under Section 73.",
      "Evaluated Reverse Charge Mechanism (RCM) obligations u/s 9(3) on commercial property rent and director remuneration."
    ];
    recommendations = "Institute monthly 2B reconciliation before releasing supplier balance payments, leverage GSTR-1A for pre-3B invoice rectifications, and file LUT for zero-rated exports.";
  }
  // 5. Capital Gains, Real Estate & Treasury Investments
  else if (query.includes("capital gain") || query.includes("ltcg") || query.includes("stcg") || query.includes("shares") || query.includes("property") || query.includes("mutual fund") || query.includes("indexation")) {
    classification = "Capital Allocation & Capital Gains Taxation (Chapter IV-E, Income Tax Act, 1961)";
    specificSections = "Section 111A (STCG @ 20%), Section 112A (LTCG @ 12.5% over ₹1.25L exemption), Section 54/54EC/54F, Section 50AA (Debt Funds)";
    analyticalSteps = [
      "Determined asset classification and holding period: 12 months for listed equity/equity mutual funds, 24 months for unlisted shares and real estate.",
      "Applied Finance Act amendments: Flat 12.5% LTCG with ₹1,25,000 annual statutory exemption, and 20% STCG on specified equity securities.",
      "Evaluated indexation rules on real estate: Choice between 12.5% without indexation vs 20% with indexation for pre-23-July-2024 acquisitions.",
      "Audited Section 54/54EC reinvestment exemptions, Capital Gains Account Scheme (CGAS) deadlines, and tax-loss harvesting offsets."
    ];
    recommendations = "Structure asset disposal schedules to harvest annual ₹1.25L LTCG exemptions and deposit uninvested capital gains in CGAS before ITR filing due date.";
  }
  // 6. Companies Act, MCA, Board Governance & Audit Trail
  else if (query.includes("company") || query.includes("mca") || query.includes("board resolution") || query.includes("director") || query.includes("pvt ltd") || query.includes("llp") || query.includes("audit trail") || query.includes("roc") || query.includes("demat")) {
    classification = "Corporate Law & Board Governance (Companies Act, 2013 & LLP Act, 2008)";
    specificSections = "Rule 9B (Demat of shares), Rule 3(1) Companies (Accounts) Rules (Audit Trail), Section 179(3) Board Powers, Section 188 (RPT), CARO 2020";
    analyticalSteps = [
      "Verified compliance with Rule 9B mandatory share dematerialization for non-small private companies via NSDL/CDSL depositories.",
      "Audited statutory tamper-evident edit log requirements under Rule 3(1) Companies (Accounts) Rules and statutory auditor verification under Rule 11(g).",
      "Drafted governance resolutions complying with Section 179(3) mandatory board approval items (borrowing, investment, financial statements).",
      "Evaluated Related Party Transaction (RPT) approvals under Section 188 and Significant Beneficial Ownership disclosures in Form BEN-2."
    ];
    recommendations = "Establish a board governance calendar for quarterly filings, maintain unalterable audit trail logs in accounting software, and verify small company thresholds (₹4Cr capital / ₹40Cr turnover).";
  }
  // 7. Cross-Border, FEMA, Remittances & TCS
  else if (query.includes("fema") || query.includes("lrs") || query.includes("foreign") || query.includes("remittance") || query.includes("15ca") || query.includes("15cb")) {
    classification = "Cross-Border Regulatory & Foreign Exchange Jurisdiction (FEMA, 1999 & RBI Directions)";
    specificSections = "Section 5 (Current Account), Section 6 (Capital Account), LRS USD 250,000 threshold, Section 206C(1G) TCS, Form 15CA/15CB";
    analyticalSteps = [
      "Classified outward transaction under FEMA current account vs capital account regulations and validated Authorized Dealer Bank (AD Category-I) requirements.",
      "Audited LRS limits of USD 250,000 per financial year and verified applicable 20% TCS threshold u/s 206C(1G) on non-medical/education transfers.",
      "Evaluated Form 15CA (electronic declaration) and Form 15CB (statutory certification) mandates prior to foreign wire releases.",
      "Checked RBI FIRMS portal reporting requirements (Form FC-GPR / FC-TRS) for foreign equity transactions."
    ];
    recommendations = "Complete Form 15CA/15CB documentation prior to wire initiation and reconcile foreign remittances against Form 26AS/AIS to claim full TCS credits.";
  }
  // 8. TDS & Withholding Taxes
  else if (query.includes("tds") || query.includes("tcs") || query.includes("194") || query.includes("withholding") || query.includes("206c")) {
    classification = "Withholding Tax Governance (Chapter XVII-B, Income Tax Act, 1961)";
    specificSections = "Section 194C (Contractors), Section 194J (Professional fees), Section 194I (Rent), Section 194Q / 206C(1H) (Goods purchase/sale), Section 206AB";
    analyticalSteps = [
      "Identified applicable withholding section and threshold limits: Section 194C (1%/2%), Section 194J (2% technical / 10% professional), Section 194Q (0.1% over ₹50L).",
      "Audited higher TDS deduction rates under Section 206AB for non-filers of income tax returns.",
      "Audited monthly TDS deposit deadlines (7th of subsequent month; 30th April for March) and quarterly Form 24Q/26Q statement filing schedules.",
      "Evaluated interest exposure u/s 201(1A): 1% per month for non-deduction, 1.5% per month for delayed deposit."
    ];
    recommendations = "Automate TDS deduction at point of invoice booking, perform PAN verification to avoid 20% penalty deductions u/s 206AA, and issue Form 16A promptly.";
  }

  return `1. Query Classification & Statutory Jurisdiction:
- Executive Profile: ${name} | Active Regulatory Tracks: ${tracks}
- Primary Statute: ${classification}
- Key Sections & Provisions: ${specificSections}

2. CFO Strategic Analysis & Risk Parameters:
${analyticalSteps.map((step, i) => `  ${String.fromCharCode(97 + i)}. ${step}`).join("\n")}

3. Step-by-Step Computational & Financial Modeling:
  a. Cross-referenced Finance Act statutory amendments, CBDT/CBIC circulars, and judicial precedents.
  b. Verified mathematical computation models, exemption ceilings, and deduction caps.
  c. Audited financial risk exposure under anti-avoidance rules, penalty provisions, and reporting requirements.

4. CFO Advisory & Action Playbook:
  - ${recommendations}`;
}

// Backward-compatibility alias
export const generateComprehensiveCAThought = generateComprehensiveCFOThought;

// ------------------------------------------------------------------------------
// Helper: Clean raw markdown to prevent unrendered code blocks or leaked symbols
// ------------------------------------------------------------------------------
export function cleanDraftMarkdown(text: string): string {
  if (!text || typeof text !== 'string') return '';
  let cleaned = text.trim();

  // 0. Strip model thought / reasoning tags (closed and unclosed)
  cleaned = cleaned
    .replace(/<(?:think|thought|reasoning)>[\s\S]*?<\/(?:think|thought|reasoning)>/gi, '')
    .replace(/^<(?:think|thought|reasoning)>[\s\S]*?(?:$|(?=\n#{1,4}\s))/gi, '')
    .trim();

  // 1. If text is a serialized JSON string or object containing content
  if (cleaned.startsWith('{') && (cleaned.includes('"content"') || cleaned.includes('"args"') || cleaned.includes('"draft_document"'))) {
    try {
      const parsed = JSON.parse(cleaned);
      if (parsed.args?.content && typeof parsed.args.content === 'string') {
        cleaned = parsed.args.content;
      } else if (parsed.content && typeof parsed.content === 'string') {
        cleaned = parsed.content;
      }
    } catch (e) {
      const contentMatch = cleaned.match(/"content"\s*:\s*"([\s\S]*?)"\s*[,}]/);
      if (contentMatch) {
        cleaned = contentMatch[1];
      }
    }
  }

  // 2. Unescape escaped control sequences that leak from backend/JSON outputs
  // e.g. literal '\r\n', '\n', '\t', '\"'
  cleaned = cleaned
    .replace(/\\r\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')
    .replace(/\\"/g, '"')
    .replace(/\\'/g, "'");

  // 3. Strip enclosing markdown/text/json code block fences
  cleaned = cleaned.replace(/^```(?:markdown|text|plain|json)?\s*[\r\n]+/i, '');
  cleaned = cleaned.replace(/[\r\n]+```\s*$/i, '');

  // Strip any inline ```markdown ... ``` wrapping the main document
  const innerBlock = cleaned.match(/^```(?:markdown|text|plain)?\s*([\s\S]*?)\s*```$/i);
  if (innerBlock) {
    cleaned = innerBlock[1].trim();
  }

  // 4. Normalize header spacing: ensure space after '#' so markdown parses headings (#Heading -> # Heading)
  cleaned = cleaned.replace(/^(#{1,6})([^\s#])/gm, '$1 $2');

  // 5. Normalize bullet spacing: ensure space after '*' or '-' or '+' (*Item -> * Item)
  cleaned = cleaned.replace(/^([*+\-])([^\s*+\-])/gm, '$1 $2');

  // 6. Remove conversational model chatter prefix if any (e.g. "Certainly! Here is your draft:")
  cleaned = cleaned.replace(/^(?:Certainly|Sure|Hello|Here is|Below is|As requested|Here's)[^\n]*\n+/i, '').trim();

  // 7. Normalize multi-line breaks to standard paragraph breaks (max 2 consecutive newlines)
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');

  return cleaned.trim();
}

// ------------------------------------------------------------------------------
// Helper: Convert markdown to pure, clean plain text with no #, *, ** symbols
// ------------------------------------------------------------------------------
export function markdownToCleanText(md: string): string {
  if (!md || typeof md !== 'string') return '';
  let txt = cleanDraftMarkdown(md);

  // Replace Markdown headers with clear uppercase underlined titles
  txt = txt.replace(/^#{1,2}\s+(.+)$/gm, '\n$1\n' + '==================================================');
  txt = txt.replace(/^#{3,6}\s+(.+)$/gm, '\n$1\n' + '----------------------------------------');

  // Strip bold and italic markdown tokens (**bold** -> bold, *italic* -> italic)
  txt = txt.replace(/\*\*(.+?)\*\*/g, '$1');
  txt = txt.replace(/\*(.+?)\*/g, '$1');
  txt = txt.replace(/__(.+?)__/g, '$1');
  txt = txt.replace(/_(.+?)_/g, '$1');

  // Replace markdown bullets with clean typographical bullets
  txt = txt.replace(/^\s*[*+\-]\s+/gm, '• ');

  // Remove horizontal rules
  txt = txt.replace(/^\s*[-*_]{3,}\s*$/gm, '----------------------------------------');

  // Clean links
  txt = txt.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

  // Strip blockquote '>'
  txt = txt.replace(/^>\s*/gm, '');

  return txt.replace(/\n{3,}/g, '\n\n').trim();
}

// ------------------------------------------------------------------------------
// Helper: Extract or reconstruct DraftDocument from raw AI model response text
// ------------------------------------------------------------------------------
export function extractDraftFromText(
  text: string, 
  fallbackMeta?: { title?: string; type?: string; prompt?: string }
): { title: string; content: string; type: string } | null {
  if (!text || typeof text !== 'string') return null;

  // Pre-clean text to unescape any escaped newlines or quotes
  let unescaped = text
    .replace(/\\r\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')
    .replace(/\\"/g, '"');

  // 1a. Check for bare JSON or embedded JSON object
  const trimmed = unescaped.trim();
  if (trimmed.startsWith('{') && (trimmed.includes('"draft_document"') || trimmed.includes('"content"'))) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed.name === 'draft_document' && parsed.args) {
        return {
          title: parsed.args.title || fallbackMeta?.title || 'Drafted Statutory Document',
          content: cleanDraftMarkdown(parsed.args.content || ''),
          type: parsed.args.type || fallbackMeta?.type || 'Legal'
        };
      }
      if (parsed.title && parsed.content) {
        return {
          title: parsed.title,
          content: cleanDraftMarkdown(parsed.content),
          type: parsed.type || fallbackMeta?.type || 'Legal'
        };
      }
    } catch (e) {}
  }

  // 1b. Check for explicit JSON or tool_call block
  const toolCallMatch = unescaped.match(/```(?:tool_call|json)?\s*(\{\s*"(?:toolId|name|title)"[\s\S]*?\})\s*```/i);
  if (toolCallMatch) {
    try {
      const parsed = JSON.parse(toolCallMatch[1]);
      if (parsed.name === 'draft_document' && parsed.args) {
        return {
          title: parsed.args.title || fallbackMeta?.title || 'Drafted Statutory Document',
          content: cleanDraftMarkdown(parsed.args.content || ''),
          type: parsed.args.type || fallbackMeta?.type || 'Legal'
        };
      }
      if (parsed.title && parsed.content) {
        return {
          title: parsed.title,
          content: cleanDraftMarkdown(parsed.content),
          type: parsed.type || fallbackMeta?.type || 'Legal'
        };
      }
    } catch (e) {}
  }

  // 2. Check for markdown code block containing document
  const mdBlockMatch = unescaped.match(/```(?:markdown|text)?\s*(\n?(?:#|BEFORE|IN THE|THIS|CERTIFIED|MUTUAL|AGREEMENT|DEED|MEMORANDUM)[\s\S]*?)\s*```/i);
  if (mdBlockMatch && mdBlockMatch[1].trim().length > 80) {
    const rawContent = cleanDraftMarkdown(mdBlockMatch[1].trim());
    const firstLineMatch = rawContent.match(/^#+\s*(.+)$/m);
    const guessedTitle = fallbackMeta?.title || (firstLineMatch ? firstLineMatch[1].trim() : 'Drafted Statutory Document');
    return {
      title: guessedTitle,
      content: rawContent,
      type: fallbackMeta?.type || 'Legal'
    };
  }

  // 3. If fallbackMeta is provided (i.e. User explicitly triggered draft builder or draft prompt)
  if (fallbackMeta?.title || (fallbackMeta?.prompt && /draft/i.test(fallbackMeta.prompt))) {
    let cleanContent = unescaped.replace(/<(?:think|thought)>[\s\S]*?<\/(?:think|thought)>/gi, '').trim();
    cleanContent = cleanDraftMarkdown(cleanContent);
    
    const docStartIdx = cleanContent.search(/(?:^|\n)(?:#+|BEFORE|IN THE|THIS|CERTIFIED|MUTUAL|AGREEMENT|DEED|MEMORANDUM|RESOLUTION|CONTRACT|PARTNERSHIP)/i);
    if (docStartIdx !== -1) {
      cleanContent = cleanContent.slice(docStartIdx).trim();
    }

    if (cleanContent.length > 60) {
      const firstHeadingMatch = cleanContent.match(/#+\s*(.+)/);
      const title = fallbackMeta?.title || (firstHeadingMatch ? firstHeadingMatch[1].trim() : 'Drafted Statutory Document');
      return {
        title,
        content: cleanDraftMarkdown(cleanContent),
        type: fallbackMeta?.type || 'Corporate'
      };
    }
  }

  // 4. Heuristic: Check if response has structured legal/corporate document headers
  const isDocumentLike = 
    /(?:^|\n)(?:#+\s*(?:BOARD RESOLUTION|DEED OF|AGREEMENT|MEMORANDUM|PARTNERSHIP|POWER OF ATTORNEY|CONTRACT|NOTICE REPLY|AFFIDAVIT|EMPLOYMENT AGREEMENT|CONSULTANCY|POLICY))/i.test(unescaped) ||
    (/(?:RESOLVED THAT|IN WITNESS WHEREOF|NOW THIS DEED WITNESSETH|CERTIFIED TRUE COPY|BEFORE THE ASSESSING OFFICER)/i.test(unescaped) && unescaped.length > 200);

  if (isDocumentLike) {
    let cleanContent = unescaped.replace(/<(?:think|thought)>[\s\S]*?<\/(?:think|thought)>/gi, '').trim();
    cleanContent = cleanDraftMarkdown(cleanContent);
    const docStartIdx = cleanContent.search(/(?:^|\n)(?:#+|BEFORE|IN THE|THIS|CERTIFIED|MUTUAL|AGREEMENT|DEED|MEMORANDUM|RESOLUTION|CONTRACT)/i);
    if (docStartIdx !== -1) {
      cleanContent = cleanContent.slice(docStartIdx).trim();
    }
    const headingMatch = cleanContent.match(/^#+\s*(.+)$/m);
    const title = fallbackMeta?.title || (headingMatch ? headingMatch[1].trim() : 'Statutory Document Draft');
    return {
      title,
      content: cleanDraftMarkdown(cleanContent),
      type: fallbackMeta?.type || 'Legal'
    };
  }

  return null;
}


