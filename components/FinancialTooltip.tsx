import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { Info, HelpCircle } from 'lucide-react';

export const FINANCIAL_TERMS_DICTIONARY: Record<string, string> = {
  "Gross Salary": "Total salary received from employer including basic pay, allowances (HRA, transport, etc.), bonuses, and perquisites, before any standard deductions or exemptions.",
  "Gross Total Income": "The total of all heads of income (Salary, Business, Capital Gains, House Property, and Other Sources) before any deductions or tax-saving exclusions.",
  "Gross Income": "The starting point of tax calculation, representing your total earnings from all sources before taxes, standard deductions, or investments.",
  "Income from Other Sources": "Income not category-specific, such as interest earned on savings accounts, fixed deposits (FD), dividend income, or lottery winnings.",
  "Business/Profession Income": "Net profits earned from business or professional operations, computed after deducting eligible business expenses u/s 30 to 37.",
  "Short Term Capital Gains (STCG)": "Profits from selling capital assets held for a short duration. For listed shares, the holding period is < 1 year, taxed at 20%.",
  "Long Term Capital Gains (LTCG)": "Profits from selling capital assets held for a longer duration (e.g. > 1 year for listed shares), taxed at 12.5% with a ₹1.25 Lakh exemption threshold.",
  "House Property (u/s 24)": "Net income/loss from house properties, including rent received or interest paid on home loans (deductible up to ₹2 Lakhs under Old Regime).",
  "Interest on Housing Loan": "Deduction for interest paid on a home loan for a self-occupied property, eligible up to ₹2,00,000 u/s 24(b) under the Old Regime.",
  "80C Deductions": "Deduction up to ₹1,50,000 for investments in ELSS, PPF, Employee Provident Fund (EPF), life insurance premium, and home loan principal repayments.",
  "80CCD(2) Contribution": "Deduction for employer's contribution to employee's National Pension System (NPS), deductible up to 10% of salary under both Old and New regimes.",
  "HRA Exemption": "House Rent Allowance exemption. Excludes a portion of your rent from taxable income, calculated u/s 10(10D) under the Old Regime.",
  "Net Taxable Income": "The remaining income after applying all eligible deductions, exemptions, and standard deductions. Tax slabs are applied to this amount.",
  "Standard Deduction": "A flat deduction of ₹75,000 under the New Regime (or ₹50,000 under the Old Regime) allowed automatically to salaried employees and pensioners.",
  "Rebate u/s 87A": "A tax rebate that reduces tax liability to zero for taxable income up to ₹7,00,000 (FY 2025-26) or ₹8,00,000 (FY 2026-27 under New Regime).",
  "Total Net Worth": "The net value of your financial profile, calculated as the sum of all your assets (Cash, Equity, Mutual Funds) minus your liabilities (Loans, Debt).",
  "Monthly Surplus": "The money left over from your monthly income after paying all monthly expenses. Indicates your active investing power.",
  "Savings Rate": "The proportion of your monthly income that goes towards savings and investments. Computed as (Income - Expenses) / Income.",
  "Leverage": "The proportion of your financial assets financed using debt. Calculated as Total Liabilities divided by Total Assets.",
  "Vitality Score": "A health index computed from your savings rate, debt-to-asset ratio, and emergency fund buffer.",
  "Algorithmic Index": "Our automated advisory rating that flags optimization opportunities, cash balances, and statutory tax saving steps.",
  "GST": "Goods and Services Tax. A multi-stage, destination-based indirect tax levied on most goods and services supplied for domestic consumption.",
  "GSTR-2B": "An auto-drafted, static input tax credit (ITC) statement for GST-registered businesses, showing tax paid on purchases.",
  "GSTR-3B": "A monthly self-declared summary GST return containing details of outward supplies, input tax credit, and tax liability paid.",
  "Emergency Fund": "A dedicated liquidity reserve, ideally covering 6 months of expenses, saved to cover sudden unexpected financial outlays.",
  "Risk Appetite": "Your emotional and financial capacity to handle market volatility. Governs recommendations for conservative (bonds/gold) or aggressive (equity) allocations.",
  "EPF/PPF": "Employee Provident Fund & Public Provident Fund. High-yield, tax-free debt instruments ideal for long-term retirement security.",
  "Mutual Funds": "Diversified pooled investment funds managed by professionals. Includes equity, debt, or hybrid schemas.",
  "Equity": "Direct holdings in listed stocks or index-tracking assets, which offer high inflation-adjusted long-term capital appreciation.",
  "Debt": "Deductible financial obligations such as home loans, personal loans, or business credits that must be carefully managed to reduce leverage.",
  "Cess": "An additional health and education charge of 4% calculated on top of your final computed income tax liability.",
  "Surcharge": "An additional progressive tax levied on individuals whose taxable income exceeds ₹50 Lakhs (ranging from 10% to 25%).",
  "ELSS": "Equity Linked Savings Scheme. Tax-saving mutual funds with a 3-year lock-in period, qualifying for Section 80C deductions up to ₹1.5L.",
  "NPS": "National Pension System. A government-backed voluntary retirement savings scheme providing additional tax deductions under Section 80CCD.",
  "Rent Received": "Gross rental income received or receivable from letting out a house property during the financial year.",
  "Municipal Taxes Paid": "Taxes paid to local municipal corporations, which are deductible from gross rent if paid during the financial year.",
  "Interest on Home Loan": "Deduction under Section 24(b) for interest payable on home loans taken to purchase or construct property, up to ₹2 Lakhs in Old Regime.",
  "Section 80C (LIC, PPF, etc)": "Eligible deduction up to ₹1,50,000 in Old Regime for investments in LIC premiums, PPF, EPF, ELSS mutual funds, and principal loan repayment.",
  "Section 80D (Health Insurance)": "Deduction for medical insurance premium paid for self, spouse, children, or dependent parents (up to ₹25,000 / ₹50,000 u/s 80D).",
  "80TTA/TTB (Savings Interest)": "Deduction on interest earned from savings bank accounts, up to ₹10,000 for non-seniors (80TTA) or ₹50,000 for senior citizens (80TTB).",
  "80CCD(2) (Employer NPS)": "Deduction for employer's contribution to NPS account of the employee, up to 10% (14% for government) of salary. Allowed in both regimes.",
  "Gross Annual Income": "Your total earnings before any standard deductions, tax-saving investments, or statutory exemptions.",
  "Sec 80C (Max ₹1.5L)": "Eligible deduction up to ₹1,50,000 in Old Regime for investments in LIC premiums, PPF, EPF, ELSS mutual funds, and principal loan repayment.",
  "Sec 80D (Health Premium)": "Deduction for medical insurance premium paid for self, spouse, children, or dependent parents (up to ₹25,000 / ₹50,000 u/s 80D).",
  "Sec 80CCD(1B) NPS": "Additional deduction up to ₹50,000 allowed under the Old Regime for voluntary contributions to the National Pension System (NPS).",
  "Sec 80CCD(2) Corp NPS": "Deduction for employer's contribution to NPS account of the employee, up to 10% (14% for government) of salary. Allowed in both regimes.",
  "Sec 24(b) Home Loan Interest": "Deduction for interest payable on home loans taken to purchase or construct property, up to ₹2 Lakhs under the Old Regime.",
  "Monthly Income": "Your regular monthly inflow, including post-tax salary, professional invoices, or dividend/interest payout.",
  "Monthly Burn": "The sum of your regular monthly outflows including rent, food, transport, bills, and lifestyle spending.",
  "Cash": "Cash or equivalent liquid funds in your checking/savings accounts or short-term deposits.",
  "Gold": "Direct physical gold holdings, gold sovereign bonds (SGBs), or gold ETFs.",
  "Bonds": "Fixed-income securities such as corporate debentures, government bonds, or debt funds.",
  "Crypto": "Decentralized digital currency assets such as Bitcoin, Ethereum, or other crypto tokens.",
  "Real Estate": "Physical properties, residential or commercial spaces, or Real Estate Investment Trusts (REITs).",
  "Home Loan": "Outstanding debt on residential or commercial property financing.",
  "Personal Loan": "Unsecured credit/debt taken for personal needs.",
  "Credit Card": "Outstanding short-term revolving credit card liabilities.",
  "Auto Loan": "Car or vehicle financing liabilities.",
  "Education Loan": "Higher education financing liabilities.",
  "Business Loan": "Commercial enterprise debt or working capital credit lines.",
  "Inter-State Supply": "Transaction where the location of the supplier and the place of supply are in different states. Subject to Integrated GST (IGST).",
  "Reverse Charge (RCM)": "Reverse Charge Mechanism. A statutory mechanism under GST where the buyer/recipient is liable to pay tax directly to the Government instead of the supplier.",
  "GST Exclusive": "The listed base price of goods or services does not include GST. Tax is calculated and added on top of this amount.",
  "GST Inclusive": "The listed price already includes the GST component. The base value and GST are mathematically back-calculated from the total.",
  "Composition Scheme": "A simple, lower-compliance GST scheme for small taxpayers with annual turnover up to ₹1.5 Crores, who pay a flat percentage of turnover directly and are exempt from standard monthly filing.",
  "HSN / SAC Code": "Harmonized System of Nomenclature (for physical goods) or Services Accounting Code (for services) used to uniformly classify supplies under GST.",
  "Annual Turnover": "The total aggregate value of all outward supplies (taxable, exempt, and exports) made under the same PAN across India during a financial year.",
  "Standard GST": "The standard GST registration where businesses file monthly GSTR-1 & GSTR-3B returns, collect tax from clients, and claim full Input Tax Credit (ITC).",
  "Purchase Price": "The original cost of acquiring the capital asset (including stamp duty, registration fees, and legal expenses incurred during purchase).",
  "Sale Consideration": "The total price at which the capital asset is sold, or the fair market value as per Stamp Valuation Authority rules.",
  "Transfer Expenses / Brokerage": "Any expenditure incurred wholly and exclusively in connection with the transfer, such as brokerage, commission, legal fees, or advertisement expenses.",
  "Sec 54 / 54F House Reinvestment": "Deduction from LTCG of house property (Sec 54) or any other asset (Sec 54F) when you invest net sale proceeds to purchase or construct another residential house.",
  "Sec 54EC Infrastructure Bonds": "Exemption of capital gains up to ₹50 Lakhs when LTCG is invested in specified government infrastructure bonds (NHAI, REC, PFC) within 6 months of sale.",
  "Cost Inflation Index (CII)": "A government-notified index used to calculate the indexed cost of acquisition of an asset, adjusting its purchase value for inflation over time.",
  "Indexation": "The process of adjusting the purchase price of an asset using the Cost Inflation Index (CII) to account for inflation, which increases the purchase cost and lowers taxable capital gains.",
  "Grandfathering": "A legal provision allowing older assets to retain their previous tax advantages. For example, pre-July 2024 real estate can choose 12.5% tax without indexation or 20% with indexation.",
  "Asset Class": "The specific category of capital asset (e.g. Listed Equities, Real Estate, Gold, Unlisted Shares) which determines holding period criteria and tax rates.",
  "Slab Rate": "The progressive percentage of tax applied to different brackets of your income under the selected Tax Regime (Old or New).",
  "Basic Salary": "The core rate of payment to an employee, which forms the baseline for calculating allowances, provident fund contributions, and statutory tax exemptions like HRA.",
  "Dearness Allowance (DA)": "A cost-of-living adjustment allowance paid to government and public sector employees, which is included in the 'salary' definition for HRA calculation if it forms part of retirement benefits.",
  "Fixed Commission": "Fixed commission received by the employee based on a percentage of turnover achieved, which is included in the definition of 'salary' for HRA u/s 10(13A).",
  "HRA Allowance Received": "House Rent Allowance. The actual allowance received from the employer specifically to cover rent expenses, subject to statutory exemption u/s 10(13A).",
  "Actual Rent Paid": "The actual amount of rent paid by the employee for their residential accommodation during the financial year, backed by rent receipts.",
  "Metropolitan Status": "Whether the rented accommodation is located in a metro city (Delhi, Mumbai, Kolkata, Chennai - eligible for 50% basic salary exemption) or a non-metro city (40%).",
  "Section 80GG": "A special tax deduction available to individuals who pay rent but do not receive any House Rent Allowance (HRA) from their employer, capped at ₹60,000 annually."
};

interface FinancialTooltipProps {
  term: string;
  explanation?: string;
  children?: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  iconOnly?: boolean;
  className?: string;
}

export const FinancialTooltip: React.FC<FinancialTooltipProps> = ({
  term,
  explanation,
  children,
  position = 'top',
  iconOnly = false,
  className = ''
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  
  // Lookup the term in the dictionary if no custom explanation is supplied
  const content = explanation || FINANCIAL_TERMS_DICTIONARY[term] || FINANCIAL_TERMS_DICTIONARY[term.trim()] || `Explanation of ${term}.`;

  // Dynamic coordinates and alignment configuration
  const [coords, setCoords] = useState({ top: 0, left: 0, arrowLeft: 0, arrowTop: 0, actualPosition: position });

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const triggerRect = triggerRef.current.getBoundingClientRect();
    
    // Width can stretch responsively, but we measure it precisely or fallback
    const tooltipWidth = tooltipRef.current?.offsetWidth || 280;
    const tooltipHeight = tooltipRef.current?.offsetHeight || 90;
    
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const margin = 12;

    let top = 0;
    let left = 0;
    let actualPosition = position;

    if (position === 'top' || position === 'bottom') {
      // Align to horizontally center with trigger
      left = triggerRect.left + (triggerRect.width - tooltipWidth) / 2;
      // Clamp horizontally to stay completely on-screen
      left = Math.max(margin, Math.min(left, viewportWidth - tooltipWidth - margin));

      if (position === 'top') {
        top = triggerRect.top - tooltipHeight - 8;
        if (top < margin) {
          // Auto-flip if top space is insufficient
          top = triggerRect.bottom + 8;
          actualPosition = 'bottom';
        }
      } else {
        top = triggerRect.bottom + 8;
        if (top + tooltipHeight > viewportHeight - margin) {
          // Auto-flip if bottom space is insufficient
          top = triggerRect.top - tooltipHeight - 8;
          actualPosition = 'top';
        }
      }
    } else {
      // left or right positioning
      top = triggerRect.top + (triggerRect.height - tooltipHeight) / 2;
      top = Math.max(margin, Math.min(top, viewportHeight - tooltipHeight - margin));

      if (position === 'left') {
        left = triggerRect.left - tooltipWidth - 8;
        if (left < margin) {
          left = triggerRect.right + 8;
          actualPosition = 'right';
        }
      } else {
        left = triggerRect.right + 8;
        if (left + tooltipWidth > viewportWidth - margin) {
          left = triggerRect.left - tooltipWidth - 8;
          actualPosition = 'left';
        }
      }
    }

    // Relative arrow alignment to point directly to trigger center
    let arrowLeft = 0;
    let arrowTop = 0;

    if (actualPosition === 'top' || actualPosition === 'bottom') {
      const triggerCenter = triggerRect.left + triggerRect.width / 2;
      arrowLeft = triggerCenter - left;
      arrowLeft = Math.max(16, Math.min(arrowLeft, tooltipWidth - 16));
    } else {
      const triggerCenter = triggerRect.top + triggerRect.height / 2;
      arrowTop = triggerCenter - top;
      arrowTop = Math.max(16, Math.min(arrowTop, tooltipHeight - 16));
    }

    setCoords({ top, left, arrowLeft, arrowTop, actualPosition });
  };

  useEffect(() => {
    if (isVisible) {
      updatePosition();
      // Wait for layout rendering then measure dimensions accurately
      const timer = setTimeout(updatePosition, 10);

      window.addEventListener('scroll', updatePosition, { passive: true });
      window.addEventListener('resize', updatePosition);
      
      return () => {
        clearTimeout(timer);
        window.removeEventListener('scroll', updatePosition);
        window.removeEventListener('resize', updatePosition);
      };
    }
  }, [isVisible, position]);

  const handleMouseEnter = () => setIsVisible(true);
  const handleMouseLeave = () => setIsVisible(false);

  const getArrowBorderClass = (pos: 'top' | 'bottom' | 'left' | 'right') => {
    switch (pos) {
      case 'top':
        return 'bottom-[-4px] border-t-slate-950 dark:border-t-slate-950 border-l-transparent border-r-transparent border-b-transparent';
      case 'bottom':
        return 'top-[-4px] border-b-slate-950 dark:border-b-slate-950 border-l-transparent border-r-transparent border-t-transparent';
      case 'left':
        return 'right-[-4px] border-l-slate-950 dark:border-l-slate-950 border-t-transparent border-b-transparent border-r-transparent';
      case 'right':
        return 'left-[-4px] border-r-slate-950 dark:border-r-slate-950 border-t-transparent border-b-transparent border-l-transparent';
    }
  };

  const renderTooltip = () => {
    if (!isVisible) return null;

    const arrowStyle: React.CSSProperties = coords.actualPosition === 'top' || coords.actualPosition === 'bottom'
      ? { left: `${coords.arrowLeft}px`, transform: 'translateX(-50%)' }
      : { top: `${coords.arrowTop}px`, transform: 'translateY(-50%)' };

    return (
      <motion.span
        ref={tooltipRef}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.1, ease: 'easeOut' }}
        style={{
          position: 'fixed',
          top: `${coords.top}px`,
          left: `${coords.left}px`,
          zIndex: 9999
        }}
        className="max-w-[280px] w-[calc(100vw-24px)] md:w-72 p-3 bg-slate-950 dark:bg-slate-950 text-white rounded-xl shadow-2xl text-left border border-slate-800/80 dark:border-slate-800/80 backdrop-blur-md pointer-events-none block"
      >
        <span className="space-y-1 block">
          <span className="text-[10px] font-black uppercase tracking-widest text-brand-400 dark:text-brand-300 block">
            {term}
          </span>
          <span className="text-[11px] leading-relaxed text-slate-200 font-medium font-sans block">
            {content}
          </span>
        </span>
        {/* Dynamic Tooltip arrow */}
        <span 
          style={arrowStyle}
          className={`absolute w-0 h-0 border-4 block ${getArrowBorderClass(coords.actualPosition)}`} 
        />
      </motion.span>
    );
  };

  return (
    <span 
      ref={triggerRef}
      className={`inline-flex items-center gap-1 relative ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseEnter}
      onBlur={handleMouseLeave}
    >
      {iconOnly ? (
        <>
          {children}
          <HelpCircle 
            size={13} 
            className="text-slate-400 dark:text-slate-500 hover:text-brand-500 dark:hover:text-brand-400 transition-colors cursor-help inline-block shrink-0 ml-1"
          />
        </>
      ) : (
        <span className="border-b border-dotted border-slate-400/60 dark:border-white/20 cursor-help transition-all hover:text-brand-500 dark:hover:text-brand-400">
          {children || term}
        </span>
      )}

      {typeof document !== 'undefined' && createPortal(renderTooltip(), document.body)}
    </span>
  );
};

export default FinancialTooltip;
