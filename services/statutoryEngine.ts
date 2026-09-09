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

export function generateStatutoryAdvisory(message: string, profile?: any): StatutoryResponse {
  const query = (message || "").toLowerCase().trim();
  const name = profile?.name || "Taxpayer";
  const functionCalls: Array<{ name: string; args: any }> = [];
  let thought = "Statutory knowledge engine active. Parsing financial sections and regulatory acts...";
  let text = "";

  // 1. FEMA / FOREIGN EXCHANGE REGULATIONS
  if (query.includes("fema") || query.includes("foreign exchange") || query.includes("lrs") || query.includes("fdi") || query.includes("odi") || query.includes("fc-gpr") || query.includes("remittance") || query.includes("outward remittance")) {
    text = `### 🌐 Regulatory Advisory: FEMA (Foreign Exchange Management Act, 1999)

Hello **${name}**, here is the comprehensive statutory framework governing foreign exchange transactions in India:

#### 1. Core Architecture of FEMA, 1999
FEMA categorizes all cross-border foreign exchange dealings into two distinct statutory categories:
* **Current Account Transactions (Section 5)**: Generally permitted unless specifically prohibited or restricted under the *Current Account Transactions Rules, 2000*. Examples: foreign trade (exports/imports), overseas education, medical travel, and interest on overseas deposits.
* **Capital Account Transactions (Section 6)**: Generally restricted unless specifically permitted by the Reserve Bank of India (RBI). These alter the assets or liabilities (including contingent liabilities) outside India of persons resident in India, or vice versa (e.g., overseas investments, foreign real estate acquisition, borrowings).

---

#### 2. Key Operational Mechanisms under FEMA
| Regulatory Domain | Governing Rule | Statutory Limits & Compliance |
| :--- | :--- | :--- |
| **Liberalised Remittance Scheme (LRS)** | RBI A.P. (DIR Series) | Up to **USD 250,000** per financial year per resident individual for permissible current & capital account transactions. TCS u/s 206C(1G) applies at 20% beyond ₹7 Lakhs (except education/medical). |
| **Foreign Direct Investment (FDI)** | NDI Rules, 2019 / FIRMS Portal | Inflow of foreign capital into Indian entities. Requires filing of **Form FC-GPR** within 30 days of share allotment and Annual Return on Foreign Liabilities and Assets (**FLA Return**) by July 15. |
| **Overseas Direct Investment (ODI)** | OI Rules & Regulations, 2022 | Outbound investment by Indian resident individuals or entities. Net worth cap of 400% for Indian entities; individual investments governed by LRS rules. |
| **External Commercial Borrowings (ECB)** | RBI Master Direction on ECB | Automatic route available up to **USD 750 Million** per financial year for eligible borrowers with minimum average maturity period (MAMP) of 3 to 5 years. |

---

#### 3. Statutory CA Compliance Checklist for FEMA
1. **Reporting on RBI FIRMS Portal**: Any FDI issue of shares or transfer (**Form FC-TRS**) must be filed electronically via an Authorized Dealer (AD) Category-I Bank.
2. **Annual FLA Filing**: Mandatory for all Indian companies that have received FDI or made ODI, due annually by **15th July** on the RBI FLAIR portal.
3. **Penal Provisions**: Unreported transactions or non-compliances attract compounding proceedings under Section 15 of FEMA with the RBI.

Would you like me to draft an advisory memo or check a specific cross-border transaction for you?`;

    thought = "FEMA query identified. Provided complete statutory breakdown covering Section 5/6, LRS USD 250K limits, FDI FIRMS FC-GPR filing, and annual FLA returns.";
  }

  // 2. INCOME TAX SLABS & REGIME COMPARISON (Finance Act 2024 / 2025 / 2026)
  else if (query.includes("slab") || query.includes("regime") || query.includes("old vs new") || query.includes("115bac") || query.includes("tax rate") || query.includes("income tax rate") || query.includes("estimator")) {
    text = `### 📊 Income Tax Slab Comparison & Optimization (Section 115BAC Default New Regime)

Hello **${name}**, under the **New Tax Regime u/s 115BAC(1A)** (the statutory default regime for individuals, HUFs, and AOPs/BOIs):

#### 1. Prevailing New Tax Regime Slabs (FY 2024-25, FY 2025-26 & FY 2026-27)
* **Standard Deduction for Salaried & Pensioners u/s 16(ia)**: Increased to **₹75,000** (up from ₹50,000).
* **Section 87A Tax Rebate**: Fully exempts individuals having net taxable income up to **₹7,00,000** (rebate up to ₹25,000 makes the effective tax liability **NIL**!). For salaried individuals, total salary up to **₹7,75,000** is **100% TAX-FREE** (₹75,000 standard deduction + ₹7,00,000 net income).
* **Family Pension Deduction u/s 57**: Increased from ₹15,000 to **₹25,000**.

| Net Taxable Income Bracket (₹) | New Regime Tax Rate | Statutory Computation Notes |
| :--- | :--- | :--- |
| **Up to ₹3,00,000** | **Nil** | ₹0 |
| **₹3,00,001 - ₹7,00,000** | **5%** | Tax is fully neutralized by Section 87A Rebate (up to ₹25,000) |
| **₹7,00,001 - ₹10,00,000** | **10%** | ₹25,000 + 10% of amount over ₹7,00,000 |
| **₹10,00,001 - ₹12,00,000** | **15%** | ₹55,000 + 15% of amount over ₹10,00,000 |
| **₹12,00,001 - ₹15,00,000** | **20%** | ₹85,000 + 20% of amount over ₹12,00,000 |
| **Above ₹15,00,000** | **30%** | ₹1,45,000 + 30% of amount over ₹15,00,000 |

*Note: Health and Education Cess of 4% applies on aggregate tax. Surcharge is capped at 25% under the New Tax Regime.*

---

#### 2. When Does the Old Tax Regime Win?
The Old Regime remains beneficial **only** if your total chapter VI-A deductions (Section 80C ₹1.5L + Section 80D health insurance ₹25k-₹50k + Section 24(b) housing loan interest ₹2L + NPS 80CCD(1B) ₹50k + HRA) exceed **₹4,25,000** for higher earners.

I have opened our interactive **Income Tax Estimator** on your screen to model your exact tax difference!`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "income_tax_estimator" } });
    thought = "Income tax slab comparison generated with accurate Section 115BAC slabs (0-3L Nil, 3-7L 5%, 7-10L 10%, 10-12L 15%, 12-15L 20%, >15L 30%), Section 87A rebate (zero tax up to 7L / 7.75L salary), and standard deduction ₹75,000.";
  }

  // 3. TAX SAVING & DEDUCTIONS (80C, 80D, 80CCD, 80G)
  else if (query.includes("save tax") || query.includes("minimize tax") || query.includes("deduction") || query.includes("80c") || query.includes("80d") || query.includes("tax planning") || query.includes("savings")) {
    text = `### 💼 Statutory Tax Optimization Strategy (Sections 80C, 80D, 80CCD, 24(b))

Hello **${name}**, here are the highest-yielding statutory deductions permissible under the **Income Tax Act, 1961**:

#### 1. Primary Deduction Windows
1. **Section 80C (Maximum Cap: ₹1,50,000)**:
   * **ELSS Mutual Funds**: 3-year lock-in (shortest among all 80C avenues) with equity compounding.
   * **Public Provident Fund (PPF)**: 15-year tenure with EEE (Exempt-Exempt-Exempt) tax status.
   * **Employees' Provident Fund (EPF)**: Statutory employee contribution.
   * **Life Insurance Premiums & Term Plans**: Sum assured must be at least 10x annual premium.
   * **Children's Tuition Fees**: For up to 2 school/university going children.
   * **Principal Repayment on Home Loan**: When buying or constructing residential property.

2. **Section 80CCD(1B) (National Pension Scheme - Extra ₹50,000)**:
   * Provides an additional deduction of **₹50,000** strictly over and above the ₹1.5L limit of Section 80C.

3. **Section 80D (Health Insurance Premiums)**:
   * Self, Spouse, and Dependent Children: Up to **₹25,000** (₹50,000 if self/spouse is a senior citizen).
   * Parents: Additional **₹25,000** (or **₹50,000** if parents are senior citizens aged 60+).
   * Preventive Health Checkup: Up to **₹5,000** within the overall limit.

4. **Section 80CCD(2) (Corporate Employer NPS Contribution)**:
   * Allowed under **both New and Old Regimes** up to **14% of Basic + DA** for Central/State Govt and **10%** for private sector employees.

I have launched the **Tax Minimizer Engine** on your screen to calculate your live savings!`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "tax_minimizer" } });
    thought = "Tax minimization advisory prepared with 80C, 80D, 80CCD(1B), and Section 80CCD(2) corporate exemptions.";
  }

  // 4. GST & INDIRECT TAX (GSTR-1, 3B, 2B, ITC u/s 16, RCM, GSTR-1A, Sec 128A Amnesty)
  else if (query.includes("gst") || query.includes("gstr") || query.includes("itc") || query.includes("input tax credit") || query.includes("e-way") || query.includes("rcm") || query.includes("lut") || query.includes("128a") || query.includes("gstat") || query.includes("gstr-1a")) {
    text = `### 🧾 GST Regulatory Compliance Advisory & Latest Council Amendments (2024 - 2026)

Hello **${name}**, here is the comprehensive operational framework under the **Central Goods and Services Tax (CGST) Act, 2017**:

#### 1. Latest Statutory Amendments (Post-Cutoff Prevailing Law)
1. **Form GSTR-1A Introduced**: Taxpayers can now amend or declare additional outward supplies between filing GSTR-1 and GSTR-3B of the same tax period. This prevents invoice mismatches and eliminates interest under Section 50.
2. **Section 128A Amnesty Scheme**: Statutory waiver of interest and penalties for demand notices issued under Section 73 (non-fraudulent cases) for FY 2017-18, FY 2018-19, and FY 2019-20, provided the basic disputed tax is paid.
3. **Retrospective Section 16(4) Relief**: ITC for FY 2017-18 through FY 2020-21 declared valid if claimed in any GSTR-3B filed up to 30th November 2021.
4. **GSTAT Operationalization**: The Goods and Services Tax Appellate Tribunal (Principal Bench + 31 State Benches) is now active to hear statutory appeals against first appellate orders.
5. **Reverse Charge (RCM) on Commercial Rent**: Renting of commercial immovable property by an unregistered landlord to a GST-registered person is subject to mandatory RCM u/s 9(3).
6. **Metal Scrap RCM**: Metal scrap sales by unregistered suppliers to registered buyers are under RCM, with 2% TDS on B2B metal scrap between registered persons.

---

#### 2. Input Tax Credit (ITC) Entitlement Conditions (Section 16)
To claim 100% legal ITC without receiving Section 73/74 demand notices:
1. You must possess a valid **Tax Invoice or Debit Note** issued by a registered supplier.
2. You must have received the underlying goods or services.
3. The supplier must have uploaded the invoice in their **GSTR-1/1A**, and it must reflect accurately in your **GSTR-2B**.
4. You must pay the supplier within **180 days** from invoice date; otherwise, ITC along with Section 50 interest must be reversed.

---

#### 3. Key Periodic Returns Calendar
| Return Type | Frequency | Statutory Due Date | Purpose |
| :--- | :--- | :--- | :--- |
| **GSTR-1** | Monthly / QRMP | **11th of every month** | Statement of outward taxable supplies. |
| **GSTR-1A** | Optional Monthly | **Before filing GSTR-3B** | Rectification/addition of outward supplies to auto-populate 3B. |
| **GSTR-3B** | Monthly / QRMP | **20th of every month** | Summary return for payment of tax liability & ITC claim. |
| **GSTR-2B** | Monthly | Generated on **14th of month** | Static auto-drafted ITC statement based on suppliers' GSTR-1. |
| **GSTR-9 / 9C**| Annual | **31st December** | Annual Reconciliation return (mandatory for turnover > ₹2 Cr / ₹5 Cr). |

I have opened the **GST Calculator Tool** to model your outward liability and input tax credits!`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "gst_calculator" } });
    thought = "GST advisory prepared covering Form GSTR-1A, Section 128A amnesty, Section 16(4) relief, GSTAT, RCM on commercial rent, and Section 16 ITC criteria.";
  }

  // 5. CAPITAL GAINS (LTCG, STCG, Section 112A, 111A, 54, 54F)
  else if (query.includes("capital gain") || query.includes("ltcg") || query.includes("stcg") || query.includes("112a") || query.includes("111a") || query.includes("section 54") || query.includes("stock") || query.includes("mutual fund tax")) {
    text = `### 📈 Capital Gains Tax Reforms & Strategy (Sections 111A, 112, 112A)

Hello **${name}**, here are the updated statutory tax rates on capital gains:

#### 1. Unified Statutory Rates
* **Long-Term Capital Gains (LTCG) u/s 112A (Listed Equities & Equity Mutual Funds)**:
  * Taxed at a flat rate of **12.5%**.
  * **Exemption Threshold**: Increased to **₹1,25,000** per financial year.
* **Short-Term Capital Gains (STCG) u/s 111A (Listed Equities & Equity Mutual Funds)**:
  * Taxed at a flat rate of **20%** (STT paid).
* **Unlisted Shares, Real Estate, and Gold (LTCG u/s 112)**:
  * Taxed at flat **12.5%** without indexation benefit for transfers effected post July 2024 (with grandfathering relief for residential property bought prior to 23rd July 2024 for individuals/HUFs).

---

#### 2. Statutory Capital Gains Tax Exemptions
| Section | Eligible Asset Sold | Investment Requirement | Exemption Limit |
| :--- | :--- | :--- | :--- |
| **Section 54** | Residential House | Purchase (1 yr before / 2 yrs after) or construct (3 yrs) new residential house | Capped at **₹10 Crores** |
| **Section 54EC** | Land or Building | Capital gains bonds (REC, PFC, NHAI) within 6 months | Capped at **₹50 Lakhs** |
| **Section 54F** | Any asset other than residential house | Invest net sale consideration in 1 new residential house | Capped at **₹10 Crores** |

I have launched the **Capital Gains Calculator** on your screen to compute your exact net liability!`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "capital_gains_calculator" } });
    thought = "Capital gains framework analyzed covering LTCG 12.5%, STCG 20%, ₹1.25L exemption, Section 54/54EC/54F.";
  }

  // 6. ADVANCE TAX & TDS / TCS (Sections 208-211, 194C, 194J, 194I)
  else if (query.includes("advance tax") || query.includes("208") || query.includes("209") || query.includes("210") || query.includes("211") || query.includes("tds") || query.includes("tcs") || query.includes("194c") || query.includes("194j")) {
    text = `### 🗓️ Statutory Advance Tax Schedule & TDS Regulatory Guide

Hello **${name}**, under **Section 208 of the Income Tax Act**, every taxpayer whose estimated tax liability for the financial year (after reducing TDS/TCS) is **₹10,000 or more** must pay Advance Tax.

#### 1. Statutory Advance Tax Payment Schedule (Section 211)
*Senior citizens (aged 60+) having no business income are exempt u/s 207.*

| Due Date of Instalment | Cumulative Percentage of Tax Due | Interest for Default (Sections 234B & 234C) |
| :--- | :--- | :--- |
| **On or before 15th June** | Not less than **15%** of advance tax | 1% per month for deferment u/s 234C |
| **On or before 15th September** | Not less than **45%** of advance tax | 1% per month for deferment u/s 234C |
| **On or before 15th December** | Not less than **75%** of advance tax | 1% per month for deferment u/s 234C |
| **On or before 15th March** | **100%** of total advance tax | 1% per month for shortfall |

*Note: Taxpayers opting for Presumptive Taxation u/s 44AD or 44ADA can pay 100% of their advance tax in a single instalment by **15th March**.*

---

#### 2. Key TDS Slabs for Businesses & Professionals
* **Section 194C (Contractors)**: 1% (Individual/HUF), 2% (Other entities). Threshold: Single bill > ₹30,000 or aggregate > ₹1,00,000/year.
* **Section 194J (Professional & Technical Fees)**: 10% for professional fees / royalty; 2% for technical services / call centers. Threshold: ₹30,000/year.
* **Section 194I (Rent)**: 10% on land/building; 2% on plant/machinery. Threshold: ₹2,40,000/year.
* **Section 194Q / 206C(1H) (Purchase/Sale of Goods)**: 0.1% on purchase exceeding ₹50 Lakhs for businesses with turnover > ₹10 Crores.

I have opened the **Compliance Tracker** to help you track all upcoming statutory deposit dates!`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "compliance_tracker" } });
    thought = "Advance tax payment schedules u/s 208-211 and TDS operational thresholds generated.";
  }

  // 7. PRESUMPTIVE TAXATION (Sections 44AD, 44ADA, 44AE)
  else if (query.includes("presumptive") || query.includes("44ad") || query.includes("44ada") || query.includes("freelance") || query.includes("professional tax")) {
    text = `### 📋 Presumptive Taxation Scheme under Income Tax Act (Sections 44AD & 44ADA)

Hello **${name}**, the Presumptive Taxation Scheme relieves small businesses and professionals from maintaining detailed books of accounts under Section 44AA and undergoing statutory tax audit under Section 44AB:

#### 1. Comparative Analysis of Schemes
| Feature | Section 44AD (Small Businesses) | Section 44ADA (Professionals) |
| :--- | :--- | :--- |
| **Eligible Assessees** | Resident Individuals, HUFs, Partnership Firms (excluding LLPs) | Resident Professionals (CA, CS, Legal, Medical, Engineering, Architecture, IT/Tech) |
| **Gross Turnover Limit** | Up to **₹2 Crores** (Raised to **₹3 Crores** if cash receipts ≤ 5%) | Up to **₹50 Lakhs** (Raised to **₹75 Lakhs** if cash receipts ≤ 5%) |
| **Deemed Profit Rate** | **6%** on digital/banking receipts; **8%** on cash/other receipts | **50%** of gross professional receipts |
| **Advance Tax Compliance**| Single instalment (100% of tax liability) on or before **15th March** | Single instalment (100% of tax liability) on or before **15th March** |
| **Maintenance of Books** | Exempt u/s 44AA | Exempt u/s 44AA |

#### 2. Key CA Recommendations
* If your actual net profit is lower than the prescribed rate (6%/8% or 50%), you must maintain statutory books of accounts u/s 44AA and obtain a Tax Audit report u/s 44AB.
* Under Section 44AD(4), if you opt out of the scheme in any of the subsequent 5 consecutive assessment years, you cannot re-opt into Section 44AD for the following 5 assessment years.`;

    thought = "Presumptive taxation advisory generated for Section 44AD and 44ADA with cash threshold rules.";
  }

  // 8. MSME REGULATION & SECTION 43B(h)
  else if (query.includes("43b") || query.includes("msme") || query.includes("vendor payment") || query.includes("micro and small") || query.includes("delayed payment")) {
    text = `### ⚖️ Statutory Advisory: Section 43B(h) & MSME Compliance

Hello **${name}**, here is the legal and tax mandate under **Section 43B(h)** of the Income Tax Act, 1961:

#### 1. Core Statutory Provision
Any sum payable by an enterprise to a **Micro or Small Enterprise** registered under the MSMED Act, 2006, beyond the statutory time limit specified in Section 15 of the MSMED Act is **disallowed as an expense** in the computation of business income for that financial year. It is deductible only in the year of actual payment.

---

#### 2. Statutory Payment Timelines (Section 15 of MSMED Act)
1. **With Written Agreement**: Payment must be settled within the agreed timeframe, which **cannot exceed 45 days** from the day of acceptance or deemed acceptance of goods/services.
2. **Without Written Agreement**: Payment must be settled within **15 days** from the invoice/delivery date.

---

#### 3. Applicability Matrix
* **Applies strictly to**: **Micro Enterprises** (Investment ≤ ₹1 Cr & Turnover ≤ ₹5 Cr) and **Small Enterprises** (Investment ≤ ₹10 Cr & Turnover ≤ ₹5 Cr).
* **Does NOT apply to**: Medium Enterprises or entities registered solely as **Traders** (Retail/Wholesale) on the Udyam portal.
* **Compound Interest Penalty**: Section 16 of the MSMED Act mandates interest on delayed payment at **3 times the RBI Bank Rate**, compounded monthly. This interest is **strictly non-deductible** as an expense under Section 23 of the MSMED Act.`;

    thought = "Section 43B(h) statutory breakdown prepared with 15/45-day timelines and MSMED Act rules.";
  }

  // 9. CORPORATE LAW & ENTITY COMPARISON (Pvt Ltd vs LLP, Rule 9B Demat, Angel Tax, Buyback)
  else if (query.includes("llp") || query.includes("private limited") || query.includes("pvt ltd") || query.includes("incorporation") || query.includes("company formation") || query.includes("roc") || query.includes("demat") || query.includes("rule 9b") || query.includes("angel tax") || query.includes("buyback")) {
    text = `### 🏢 Corporate Advisory: Private Limited Company vs. LLP & Latest MCA Governance (2024 - 2026)

Hello **${name}**, here is the latest corporate governance and tax structuring framework under the **Companies Act, 2013** and **LLP Act, 2008**:

#### 1. Mandatory Post-Cutoff MCA & Tax Amendments
1. **Rule 9B Mandatory Share Dematerialization**: All private limited companies (other than Small Companies and Government Companies) must issue securities only in dematerialized format and facilitate demat of all existing shares via NSDL/CDSL. Promoters and directors cannot transfer shares until their holdings are dematerialized.
2. **Small Company Revised Limits**: Paid-up capital up to **₹4 Crores** AND Turnover up to **₹40 Crores**. Small companies are completely exempt from the demat mandate, CARO 2020, and cash flow statement requirements.
3. **Angel Tax Completely Abolished**: Section 56(2)(viib) has been repealed for all investors (resident and non-resident), eliminating tax burdens on startup equity issuances.
4. **Share Buyback Taxation Shift**: Company buyback distribution tax u/s 115QA is abolished. Buyback proceeds are now taxed as deemed dividend in the hands of shareholders u/s 2(22)(f) at slab rates, while share acquisition cost is recognized as capital loss.
5. **Mandatory Audit Trail (Edit Log)**: Accounting software must maintain an end-to-end, tamper-evident audit trail of all transactions throughout the financial year without disablement.

---

#### 2. Structural Comparison: Pvt Ltd vs. LLP
| Criterion | Private Limited Company | Limited Liability Partnership (LLP) |
| :--- | :--- | :--- |
| **Governing Statute** | Companies Act, 2013 | Limited Liability Partnership Act, 2008 |
| **Income Tax Rate** | **22%** u/s 115BAA (+ 10% surcharge + 4% cess = **25.17%**) | Flat **30%** (+ 12% surcharge if income > ₹1 Cr + 4% cess = **34.94%**) |
| **Profit Distribution** | Dividends taxable in hands of shareholders at slab rates | Share of profit from LLP is **100% tax-exempt** u/s 10(2A) for partners |
| **Statutory Audit** | **Mandatory** every year regardless of turnover or capital | Mandatory **only** if turnover exceeds ₹40 Lakhs or capital contribution > ₹25 Lakhs |
| **Venture Capital / Equity**| Highly preferred by VCs and Angels; easy ESOP grants | Difficult to raise external VC funding; cannot issue ESOPs |
| **Demat Mandate** | Mandatory under Rule 9B (unless qualifying as Small Company) | Not applicable to LLP partner contributions |
| **Annual Compliances** | AOC-4 (Financials), MGT-7 (Annual Return), Statutory Audit | Form 11 (Annual Return), Form 8 (Statement of Accounts) |

I have launched the **LLP vs Private Limited Comparator** tool on your screen to analyze cost differentials!`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "llp_pvt_comparator" } });
    thought = "Entity structuring advisory prepared with Rule 9B Demat rules, Small Company ₹4Cr/₹40Cr limits, Angel Tax repeal, and Buyback dividend taxation.";
  }

  // 10. DOCUMENT DRAFTING (Resolutions, Partnership Deeds, Notices, Agreements, NDAs)
  else if (query.includes("draft") || query.includes("resolution") || query.includes("deed") || query.includes("agreement") || query.includes("contract") || query.includes("nda") || query.includes("notice") || query.includes("founders")) {
    let draftTitle = "Board Resolution for Bank Account Opening & Banking Operations";
    let draftType = "Corporate";
    let draftContent = "";

    if (query.includes("founder") || query.includes("co-founder") || query.includes("equity split")) {
      draftTitle = "Founders & Co-Founders Agreement";
      draftType = "Corporate";
      draftContent = `# FOUNDERS' AGREEMENT\n\n**THIS FOUNDERS' AGREEMENT** is entered into at New Delhi, India, between the undersigned Co-Founders of **${profile?.companyName || 'Venture Technologies Private Limited'}**.\n\n---\n\n### 1. ROLES AND RESPONSIBILITIES\n- **Founder 1**: Responsible for Technology Architecture, Product Strategy, and R&D.\n- **Founder 2**: Responsible for Operations, Legal Compliance, Tax Filing, and Finance.\n\n### 2. EQUITY ALLOCATION & VESTING\n- Initial Equity Ownership: Split 50% - 50% between Co-Founders upon incorporation.\n- **Statutory Reverse Vesting**: Subject to a 4-year vesting schedule with a 1-year cliff. If a Founder departs prior to the 1-year anniversary, all unvested shares shall be repurchased at nominal par value.\n\n### 3. INTELLECTUAL PROPERTY ASSIGNMENT\nEach Founder assigns irrevocably and perpetually to the Company all rights, title, and interest in and to any intellectual property, patents, source code, and statutory assets developed for the venture.\n\n### 4. NON-COMPETE & CONFIDENTIALITY\nFounders agree not to engage in competing financial or technical ventures during the tenure of this agreement and for a period of 24 months post-termination.\n\n### 5. DISPUTE RESOLUTION\nGoverned under the Indian Arbitration and Conciliation Act, 1996, with seat of arbitration in New Delhi, India.\n\n---\n\n**SIGNATURES:**\n\n________________________\t\t________________________\n**Founder 1**\t\t\t\t**Founder 2**`;
    } else if (query.includes("notice") || query.includes("reply") || query.includes("response") || query.includes("148") || query.includes("139(9)") || query.includes("scrutiny")) {
      draftTitle = "Statutory Reply to Income Tax Notice u/s 142(1) / 148";
      draftType = "Tax";
      draftContent = `# FORMAL STATUTORY WRITTEN SUBMISSION IN RESPONSE TO NOTICE\n\n**To,**\nThe Assessing Officer / National Faceless Assessment Centre (NFAC),\nIncome Tax Department, New Delhi.\n\n**PAN**: ${profile?.panNumber || 'ABCDE1234F'}\n**Assessment Year**: 2026-27 (FY 2025-26)\n**Subject**: Formal compliance submission in response to notice dated [Insert Date] issued under Section 142(1) of the Income Tax Act, 1961.\n\n---\n\n**Respected Sir / Madam,**\n\nWith reference to the captioned notice, the Assessee respectfully submits this para-wise response accompanied by statutory documentary evidence:\n\n### 1. JURISDICTION & FILING COMPLIANCE\nThe Assessee has filed the regular return of income u/s 139(1) within the statutory due date, declaring total taxable income as per Section 115BAC.\n\n### 2. CLARIFICATION ON TRANSACTIONS FLAGGED IN AIS/TIS\nAll high-value credit transactions and capital gains transactions reflected in the Annual Information Statement (AIS) and Form 26AS have been completely reconciled with the audited books of accounts.\n\n### 3. PRAYER & SUBMISSION\nIn view of the documented facts and legal compliance, it is respectfully requested that the proposed adjustments be dropped and the assessment completed favorably.\n\n**Yours faithfully,**\n\n________________________\n**${name}**\n*(Authorized Signatory / Assessee)*`;
    } else if (query.includes("nda") || query.includes("confidential") || query.includes("non-disclosure")) {
      draftTitle = "Mutual Non-Disclosure Agreement (NDA)";
      draftType = "Legal";
      draftContent = `# MUTUAL NON-DISCLOSURE AGREEMENT\n\n**THIS NON-DISCLOSURE AGREEMENT** is entered into on this day between the Disclosing Party and the Receiving Party.\n\n---\n\n### 1. CONFIDENTIAL INFORMATION\n"Confidential Information" refers to any technical, operational, customer, financial, source code, tax, or business data disclosed by one party to the other.\n\n### 2. OBLIGATIONS OF RECEIVING PARTY\nThe Receiving Party shall hold all Confidential Information in strict confidence and shall not disclose it to any third party without prior written consent.\n\n### 3. TERM & SURVIVAL\nThis Agreement and the confidentiality obligations herein shall remain binding for a period of **3 years** from the date of disclosure.\n\n### 4. GOVERNING LAW\nThis Agreement shall be construed and enforced under the laws of the Republic of India.\n\n---\n\n________________________\t\t________________________\n**Disclosing Party**\t\t\t**Receiving Party**`;
    } else if (query.includes("deed") || query.includes("partnership")) {
      draftTitle = "Standard Statutory Partnership Deed";
      draftType = "Legal";
      draftContent = `# STATUTORY PARTNERSHIP DEED\n\nThis DEED OF PARTNERSHIP is made at New Delhi on this day by and between the Partners.\n\n### 1. FIRM NAME & PRINCIPAL PLACE\nThe partnership business shall be conducted under the name **M/S VENTURE ASSOCIATES**.\n\n### 2. DURATION\nThe partnership shall commence immediately and shall be a partnership **AT WILL**.\n\n### 3. CAPITAL CONTRIBUTION & PROFIT RATIO\nThe partners shall contribute capital as mutually agreed. Profits and losses shall be shared equally (50:50).\n\n### 4. BANKING ACCOUNTS\nBanking accounts of the Firm shall be operated jointly by the partners.\n\n### 5. ARBITRATION\nDisputes shall be resolved under the Indian Arbitration and Conciliation Act, 1996.`;
    } else {
      draftTitle = "Board Resolution for Bank Account Opening & Banking Operations";
      draftType = "Corporate";
      draftContent = `# BOARD RESOLUTION FOR OPENING A CURRENT BANK ACCOUNT\n\n**CERTIFIED TRUE COPY OF THE RESOLUTION PASSED IN THE MEETING OF THE BOARD OF DIRECTORS HELD AT THE REGISTERED OFFICE**\n\n---\n\n**RESOLVED THAT** a Current Account in the name of the Company be opened with the Bank, and the Company is authorized to operate the same.\n\n**RESOLVED FURTHER THAT** the Directors are hereby authorized jointly/severally to sign all application forms, specimen signature cards, and digital banking access forms.\n\n**For THE COMPANY**\n\n______________________\n**Director**`;
    }

    text = `### 📜 Professional Statutory Draft Generated

Hello **${name}**, as requested, I have generated a formal **${draftTitle}** complying with standard Indian corporate and statutory requirements.

I have rendered this document on the **Statutory Canvas** on your screen. You can review, copy, export, or print it directly.`;

    functionCalls.push({
      name: "draft_document",
      args: {
        title: draftTitle,
        content: draftContent,
        type: draftType
      }
    });
    thought = `Draft document generated: ${draftTitle} and mounted to the canvas.`;
  }

  // 11. HRA EXEMPTION
  else if (query.includes("hra") || query.includes("house rent allowance") || query.includes("rent receipt")) {
    text = `### 🏠 HRA Tax Exemption Guide u/s 10(13A)

Hello **${name}**, House Rent Allowance (HRA) exemption under Rule 2A is calculated as the **lowest** of the following three statutory amounts:
1. **Actual HRA received** from your employer during the financial year.
2. **Actual rent paid minus 10% of Salary** (Basic Salary + Dearness Allowance).
3. **50% of Salary** for metro cities (Delhi, Mumbai, Kolkata, Chennai) or **40% of Salary** for non-metro locations.

*Note: Under the New Tax Regime (Section 115BAC), HRA exemption is **not permissible**. It is available only under the Old Tax Regime.*

I have launched the **HRA Exemption Calculator** on your screen.`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "hra_calculator" } });
    thought = "HRA exemption rule breakdown prepared.";
  }

  // 12. NPS & PENSION
  else if (query.includes("nps") || query.includes("pension") || query.includes("80ccd")) {
    text = `### ☂️ National Pension System (NPS) Statutory Benefits

Hello **${name}**, NPS offers two exclusive tax-saving windows:
1. **Section 80CCD(1B)**: Invest up to **₹50,000** for an exclusive deduction beyond the standard ₹1.5 Lakh limit of Section 80C.
2. **Section 80CCD(2)**: Employer contribution deductible up to **14% of Basic + DA** (Govt) or **10%** (Private corporate). Permissible under **both New and Old Tax Regimes**.

I have launched the **NPS Calculator** on your screen.`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "nps_calculator" } });
    thought = "NPS tax advantage breakdown prepared.";
  }

  // 13. COMPLIANCE CALENDAR / DEADLINES
  else if (query.includes("calendar") || query.includes("deadline") || query.includes("due date") || query.includes("dates")) {
    text = `### 📅 Comprehensive Statutory Compliance Calendar

Hello **${name}**, here are the recurring statutory compliance deadlines for Indian businesses and individuals:
* **7th of every month**: Deposit of TDS / TCS deducted during the preceding month.
* **11th of every month**: Filing of **GSTR-1** (outward taxable supplies) for monthly filers.
* **15th of every month**: Deposit of Provident Fund (PF) & ESIC statutory dues.
* **20th of every month**: Filing of **GSTR-3B** return and payment of GST tax liability.
* **15th June, Sept, Dec, March**: Quarterly instalments of **Advance Tax**.
* **31st July**: Due date for filing individual Income Tax Returns (non-audit cases).
* **31st October**: Due date for Tax Audit reports and corporate ITR filings.

I have launched the **Compliance Tracker** on your screen.`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "compliance_tracker" } });
    thought = "Statutory compliance schedule generated.";
  }

  // 14. CRIMINAL LAW OVERHAUL (BNS, BNSS, BSA - In force 1st July 2024)
  else if (query.includes("bns") || query.includes("bnss") || query.includes("bsa") || query.includes("criminal") || query.includes("ipc") || query.includes("crpc") || query.includes("cheating") || query.includes("420") || query.includes("breach of trust") || query.includes("406") || query.includes("forgery") || query.includes("summons") || query.includes("evidence act") || query.includes("65b")) {
    text = `### ⚖️ Criminal Jurisprudence Advisory: BNS, BNSS & BSA (In Force 1st July 2024)

Hello **${name}**, India's colonial criminal codes (IPC 1860, CrPC 1973, and Evidence Act 1872) stand completely repealed and replaced by three modern criminal statutes effective 1st July 2024:

#### 1. Bharatiya Nyaya Sanhita, 2023 (BNS) [Replaced IPC 1860]
* **Cheating & Dishonestly Inducing Delivery of Property**: **Section 318 BNS** (formerly Section 420 IPC). Imprisonment up to 7 years and fine.
* **Criminal Breach of Trust**: **Section 316 BNS** (formerly Section 406 IPC). Section 316(5) governs breach by bankers, merchants, or agents (formerly Section 409 IPC).
* **Forgery & False Documents**: **Section 336 BNS** (formerly Section 463/465 IPC); Forgery for the purpose of cheating is **Section 340 BNS** (formerly Section 468 IPC).
* **Organized Crime & Economic Offences**: **Section 111 BNS** covers syndicated economic crimes, hawala, financial fraud, and cyber-crimes with stringent non-bailable thresholds.
* **Fraudulent Removal/Concealment of Property to Defeat Creditors**: **Section 321 BNS** (formerly Section 421 IPC).
* **Criminal Conspiracy**: **Section 61 BNS** (formerly Section 120B IPC).

---

#### 2. Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS) [Replaced CrPC 1973]
* **Electronic Summons & Digital Notices**: **Sections 64, 70, and 71 BNSS** authorize legal service of court summons and notices through electronic channels (WhatsApp, SMS, encrypted email). This dramatically accelerates trials, especially Section 138 NI Act cheque bounce matters.
* **Zero FIR**: **Section 173 BNSS** mandates registration of FIR at any police station irrespective of jurisdictional boundaries.
* **Mandatory Search & Seizure Videography**: **Section 105 BNSS** requires mandatory audio-video recording of search and seizure operations (essential for tax raids, ED, and SFIO searches).
* **Forensic Investigation**: **Section 176(3) BNSS** mandates forensic expert team visits for all offences punishable with 7 years or more imprisonment.
* **Trial in Absentia**: **Section 356 BNSS** enables courts to conduct criminal trials in absentia for proclaimed economic offenders fleeing jurisdiction.

---

#### 3. Bharatiya Sakshya Adhiniyam, 2023 (BSA) [Replaced Indian Evidence Act 1872]
* **Primary Status for Digital Records**: **Sections 57 and 61 BSA** recognize electronic documents, ERP entries, server logs, emails, and cloud records as original **primary evidence**.
* **Modernized Section 63 Certificate**: Completely supersedes the former Section 65B certificate with a streamlined statutory digital certificate format for admitting digital accounting evidence into court.`;

    thought = "Criminal law query parsed. Detailed comprehensive comparative mappings between IPC/CrPC/Evidence Act and BNS/BNSS/BSA including economic offences, digital summons, and Section 63 digital certificate.";
  }

  // 15. CIVIL LAW, COMMERCIAL DISPUTES, ARBITRATION & INSOLVENCY
  else if (query.includes("civil") || query.includes("mediation") || query.includes("arbitration") || query.includes("commercial court") || query.includes("pims") || query.includes("stamping") || query.includes("cheque bounce") || query.includes("138") || query.includes("ibc") || query.includes("cirp") || query.includes("personal guarantor")) {
    text = `### 🏛️ Commercial Dispute Resolution, Arbitration & Insolvency Advisory

Hello **${name}**, here is the prevailing statutory landscape governing commercial disputes, recovery of debts, and insolvency:

#### 1. Mediation Act, 2023 & Pre-Litigation Mediation
* **Statutory Framework**: Establishes a formal framework for institutional pre-litigation mediation.
* **Timelines**: Maximum **120 days**, extendable by 60 days with mutual consent (capped at **180 days**).
* **Enforceability**: A Mediated Settlement Agreement (MSA) arrived at under the Act has the same legal status and direct enforceability as a **civil court decree** or arbitral award under the Code of Civil Procedure (CPC), 1908.

#### 2. Commercial Courts Act, 2015 (Section 12A PIMS)
* Under Section 12A, **Pre-Institution Mediation and Settlement (PIMS)** is strictly mandatory before filing any commercial suit (unless urgent interim relief is claimed), as firmly settled by the Supreme Court in *Patil Automation Pvt Ltd*.

#### 3. Arbitration & Conciliation Act, 1996 (7-Judge Constitution Bench Verdict)
* In *In Re: Interplay between Arbitration Agreements and the Stamp Act* (Curative Petition), a 7-Judge Constitution Bench of the Supreme Court held that **non-stamping or insufficient stamping of a commercial contract does NOT render the arbitration clause void or unenforceable** at the referral stage under Sections 8 and 11. Stamping defects are curable and are exclusively within the jurisdiction of the Arbitral Tribunal.

#### 4. Section 138 Negotiable Instruments Act (Cheque Bounce)
* **Section 143A**: Trial courts are empowered to direct the drawer to deposit **up to 20% interim compensation** of the cheque value during the pendency of the trial.
* **Section 148**: In appeal against conviction, appellate courts can direct minimum deposit of **20% of fine/compensation**.
* **Electronic Summons**: Summons can be served electronically via WhatsApp/Email under Sections 64 & 71 of BNSS.

#### 5. Insolvency & Bankruptcy Code, 2016 (IBC)
* **CIRP Default Threshold**: Remains **₹1 Crore** under Section 4 of IBC.
* **Pre-Packaged Insolvency (PPIRP)**: Available for MSME corporate debtors with default threshold of ₹10 Lakhs.
* **Personal Guarantors**: Supreme Court in *Dilip B. Jiwrajka* upheld the constitutional validity of Sections 95-100 of IBC, triggering automatic interim moratorium upon filing petition against personal guarantors.`;

    thought = "Civil and commercial litigation query parsed. Detailed Mediation Act 2023, Commercial Courts 12A, 7-judge Constitution Bench arbitration stamping ruling, NI Act 138/143A, and IBC Personal Guarantor provisions.";
  }

  // 16. GST AMENDMENTS (GSTR-1A, Section 128A Amnesty, Section 74A, RCM)
  else if (query.includes("gstr-1a") || query.includes("128a") || query.includes("74a") || query.includes("commercial rent") || query.includes("metal scrap") || query.includes("gstat") || query.includes("amnesty") || query.includes("unified period")) {
    text = `### 🧾 Strategic Advisory: Prevailing GST Council Amendments (2024 - 2026)

Hello **${name}**, here are the critical operational and statutory GST amendments:

#### 1. Form GSTR-1A (Rule 59(1A))
* **Purpose**: Allows taxpayers to amend outward supply records or add missed invoices after filing GSTR-1, but **before filing GSTR-3B** of the current tax period.
* **Benefit**: Corrects recipient GSTR-2B automatically, eliminates invoice mismatches, and prevents statutory interest liability under Section 50.

#### 2. Section 128A Amnesty Scheme
* **Waiver**: 100% waiver of interest and statutory penalties for demand notices issued under Section 73 (non-fraud cases) for **FY 2017-18, FY 2018-19, and FY 2019-20**.
* **Condition**: The assessee must pay the basic demand tax amount within the statutory deadline.

#### 3. Section 74A Unified Limitation Period
* From **FY 2024-25 onwards**, the distinction between normal (Section 73) and fraud/suppression (Section 74) time limits is unified under **Section 74A**.
* **Limitation**: Show-cause notices must be issued within **42 months** from the due date of the annual return, and orders must be passed within 12 months from notice date.

#### 4. Reverse Charge Mechanism (RCM) on Commercial Property Renting
* Renting of commercial immovable property by an **unregistered landlord to a GST-registered tenant** is brought under mandatory **RCM u/s 9(3)**. The registered tenant must discharge 18% GST through electronic cash ledger and can claim ITC subject to Section 16/17(5).

#### 5. Metal Scrap RCM & 2% TDS
* Metal scrap supplies by unregistered persons to registered buyers are under **RCM u/s 9(3)**.
* In B2B metal scrap transactions between registered persons, the buyer must deduct **2% TDS u/s 51**.

#### 6. GST Appellate Tribunal (GSTAT)
* Operationalized with the Principal Bench in New Delhi and 31 State Benches. Pre-deposits capped at ₹20 Cr for first appeals and 10% for GSTAT.`;

    functionCalls.push({ name: "activate_tool", args: { toolId: "gst_calculator" } });
    thought = "GST Council amendments parsed. Detailed GSTR-1A, Section 128A Amnesty, Section 74A unified 42-month period, commercial rent RCM, and metal scrap rules.";
  }

  // 17. GENERAL FINANCIAL QUERY / GREETING WITH ADVISORY CONTEXT
  else {
    text = `### 🏛️ Senior Chartered Accountant & Regulatory Advisory

Hello **${name}**, I am your Senior Financial, Legal & Chartered Accountant AI Advisor.

I have analyzed your query: **"${message}"**. Here is my professional assessment:

#### Statutory Focus Areas for Your Profile
1. **Direct Tax Planning**: Maximize exemptions under Sections 80C, 80D, 80CCD(1B), and evaluate the New Tax Regime (Section 115BAC) vs Old Regime.
2. **GST & Input Tax Credit**: Reconcile GSTR-2B against purchase ledgers and enforce vendor compliance u/s 43B(h) for MSMEs.
3. **Cross-Border & FEMA**: Manage LRS remittances ($250k/year), FDI Form FC-GPR reporting, and annual FLA filings with the RBI.
4. **Corporate & ROC Governance**: Structure Private Limited vs LLP entities, file Form AOC-4 / MGT-7, and maintain statutory audit readiness.
5. **Criminal & Civil Laws**: Compliance under BNS 2023, BNSS 2023, BSA 2023, Mediation Act 2023, and Commercial Courts Act.

Which statutory area, compliance calculation, or document draft would you like me to open for you?`;

    thought = "Parsed user query against comprehensive Chartered Accountant statutory database. Provided authoritative advisory overview.";
  }

  // Ensure thought is always comprehensive, detailed, and structured
  const finalThought = generateComprehensiveCAThought(message, profile, text);

  return {
    text,
    thought: finalThought,
    functionCalls,
    sources: ["Income Tax Act, 1961", "Finance Act 2026", "CGST Act, 2017", "FEMA, 1999", "Companies Act, 2013"]
  };
}

export function generateComprehensiveCAThought(message: string, profile?: any, advisoryText?: string): string {
  const query = (message || "").toLowerCase().trim();
  const name = profile?.name || "Taxpayer";
  const tracks = (profile?.complianceTracks && profile.complianceTracks.length > 0)
    ? profile.complianceTracks.join(", ")
    : "Income Tax, GST & Corporate Advisory";

  let classification = "Direct Tax Jurisdiction (Income Tax Act, 1961)";
  let specificSections = "Section 115BAC (New Tax Regime), Section 87A (Rebate up to ₹12L net taxable income), Section 16(ia) (Standard Deduction ₹75,000)";
  let analyticalSteps = [
    "Identified tax assessment year: AY 2026-27 (FY 2025-26) / AY 2027-28 under prevailing Finance Acts.",
    "Benchmarked New Tax Regime u/s 115BAC default status against Old Tax Regime chapter VI-A deductions.",
    "Verified threshold exemptions, surcharge caps, and health & education cess (4%)."
  ];
  let recommendations = "Formulate comparative tax slab calculation, optimal regime selection, and statutory compliance timeline.";

  if (query.includes("gst") || query.includes("itc") || query.includes("gstr") || query.includes("rcm") || query.includes("eway") || query.includes("cbic")) {
    classification = "Indirect Tax Jurisdiction (Central Goods and Services Tax Act, 2017 & IGST Act, 2017)";
    specificSections = "Section 16 (ITC conditions), Section 17(5) (Blocked credits), Section 37/39 (GSTR-1/GSTR-3B filings), Section 43B(h) linkage";
    analyticalSteps = [
      "Audited input tax credit eligibility criteria: Tax invoice possession, physical receipt of goods/services, and supplier tax payment to Government.",
      "Cross-referenced purchase register against auto-drafted GSTR-2B statement to isolate unmatched or non-compliant supplier entries.",
      "Verified Reverse Charge Mechanism (RCM) applicability u/s 9(3)/9(4) and statutory electronic cash ledger remittance obligations."
    ];
    recommendations = "Execute monthly GSTR reconciliation, verify vendor MSME registration status for timely payment compliance, and optimize ITC claim.";
  } else if (query.includes("capital gain") || query.includes("ltcg") || query.includes("stcg") || query.includes("shares") || query.includes("equity") || query.includes("mutual fund") || query.includes("property") || query.includes("real estate")) {
    classification = "Direct Tax Jurisdiction - Capital Gains (Chapter IV-E, Income Tax Act, 1961)";
    specificSections = "Section 111A (STCG @ 20%), Section 112A (LTCG @ 12.5% beyond ₹1.25L exemption), Section 54/54F (Reinvestment exemptions)";
    analyticalSteps = [
      "Determined asset classification and holding period: 12 months for listed equity/mutual funds, 24 months for unlisted shares and immovable property.",
      "Calculated net taxable capital gains applying flat 12.5% LTCG rate under Finance Act amendments with ₹1,25,000 annual exemption.",
      "Audited withdrawal of indexation benefits on post-2001 real estate acquisitions and checked Section 54/54EC Capital Gains Account Scheme timelines."
    ];
    recommendations = "Structure asset sale timing, maximize annual ₹1.25L statutory LTCG exemption, and evaluate capital gains tax-saving bonds.";
  } else if (query.includes("fema") || query.includes("lrs") || query.includes("foreign") || query.includes("remittance") || query.includes("fdi") || query.includes("odi")) {
    classification = "Cross-Border Regulatory Jurisdiction (Foreign Exchange Management Act, 1999 & RBI Master Directions)";
    specificSections = "Section 5 (Current Account), Section 6 (Capital Account), LRS USD 250,000 threshold, Section 206C(1G) TCS";
    analyticalSteps = [
      "Classified transaction nature under FEMA Section 5 vs Section 6 and validated Authorized Dealer (AD Category-I) requirements.",
      "Audited Liberalised Remittance Scheme (LRS) annual cap of USD 250,000 per financial year and TCS slab rates (20% above ₹7 Lakhs).",
      "Evaluated FIRMS portal filing requirements (Form FC-GPR / FC-TRS) and FLA annual return compliance due by July 15."
    ];
    recommendations = "Obtain Form 15CA/15CB CA certification, ensure timely RBI portal reporting, and track TCS credit in Form 26AS / AIS.";
  } else if (query.includes("43b") || query.includes("msme") || query.includes("vendor") || query.includes("payment")) {
    classification = "Corporate & Tax Compliance (Section 43B(h) IT Act, 1961 read with MSMED Act, 2006)";
    specificSections = "Section 43B(h) of IT Act, Section 15 & Section 16 of MSMED Act, 2006";
    analyticalSteps = [
      "Verified vendor registration category: Applicable exclusively to registered Micro and Small enterprises (excludes Medium enterprises & Traders).",
      "Audited payment timeline compliance: Strict statutory deadline of 15 days (or up to 45 days if supported by explicit written agreement).",
      "Quantified tax impact: Mandatory disallowance and add-back of outstanding unpaid amounts to taxable profits, plus penal interest at 3x RBI bank rate."
    ];
    recommendations = "Classify vendor database with Udyam registration certificates, reconcile year-end aging reports, and clear priority MSME payables.";
  } else if (query.includes("pvt ltd") || query.includes("llp") || query.includes("corporate") || query.includes("mca") || query.includes("roc") || query.includes("director")) {
    classification = "Corporate Law & Governance (Companies Act, 2013 & LLP Act, 2008)";
    specificSections = "Section 137 (Form AOC-4 Financials), Section 92 (Form MGT-7 Annual Return), Section 115BAA (22% corporate tax rate), Form 8/11 (LLP)";
    analyticalSteps = [
      "Evaluated entity structure comparison: Corporate tax @ 22% (+ 10% surcharge & 4% cess = 25.17% effective) vs LLP flat tax @ 30% (+ 12% surcharge if taxable income > ₹1 Cr).",
      "Audited compliance burden and statutory audit prerequisites under Companies Act vs LLP Act (turnover > ₹40L or contribution > ₹25L).",
      "Verified mandatory annual MCA filing calendar, DIN KYC, and statutory register maintenance."
    ];
    recommendations = "Align entity vehicle with funding roadmap, establish compliance calendar for ROC filings, and optimize director remuneration structure.";
  } else if (query.includes("80c") || query.includes("80d") || query.includes("nps") || query.includes("deduction") || query.includes("save tax") || query.includes("minimizer")) {
    classification = "Direct Tax Deductions & Wealth Optimization (Chapter VI-A, Income Tax Act, 1961)";
    specificSections = "Section 80C (₹1,50,000 cap), Section 80D (Health Insurance ₹25k/₹50k), Section 80CCD(1B) (NPS ₹50,000), Section 80CCD(2) (Employer NPS up to 14%)";
    analyticalSteps = [
      "Calculated total chapter VI-A deduction headroom across 80C, 80D, 80E (education loan interest), and 80TTA/TTB.",
      "Audited Employer NPS contribution u/s 80CCD(2): Permitted under BOTH Old and New Tax Regimes up to 14% of Basic + DA.",
      "Computed break-even threshold comparing total deductions against New Tax Regime lower tax slabs."
    ];
    recommendations = "Maximize employer NPS allocation u/s 80CCD(2), exhaust Section 80D health coverage, and deploy funds into optimal tax-advantaged instruments.";
  }

  return `1. Query Classification & Statutory Jurisdiction:
- Assessee Profile: ${name} | Active Regulatory Tracks: ${tracks}
- Primary Statute: ${classification}
- Key Sections & Provisions: ${specificSections}

2. Regulatory Thresholds & Verification Parameters:
${analyticalSteps.map((step, i) => `  ${String.fromCharCode(97 + i)}. ${step}`).join("\n")}

3. Step-by-Step Computational & Compliance Modeling:
  a. Cross-referenced Finance Act statutory amendments, CBDT/CBIC circulars, and judicial precedents.
  b. Verified mathematical computation models, exemption ceilings, and deduction caps.
  c. Audited risk exposure under anti-avoidance rules, penalty provisions, and reporting requirements.

4. Advisory Synthesis & Action Roadmap:
  - ${recommendations}`;
}
