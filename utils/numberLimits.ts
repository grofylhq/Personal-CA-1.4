/**
 * Universal Number Limits, Threshold Clamping, and Indian Unit Formatter
 * 
 * Prevents system overload, memory exhaustion, infinite loops, and integer overflow
 * from malicious or accidental astronomical inputs (e.g., "99999999999999999999999999").
 */

// Maximum Safe Thresholds for Financial Inputs
export const LIMITS = {
  // Financial amounts (Currencies in INR)
  CURRENCY_MAX: 100_000_000_000,      // ₹10,000 Crores (absolute maximum for any corporate/wealth figure)
  SALARY_MAX: 10_000_000_000,         // ₹1,000 Crores (maximum annual salary / income)
  TURNOVER_MAX: 100_000_000_000,      // ₹10,000 Crores (business revenue/turnover)
  INVESTMENT_MAX: 50_000_000_000,     // ₹5,000 Crores (maximum investment corpus)
  LOAN_PRINCIPAL_MAX: 10_000_000_000, // ₹1,000 Crores
  RENT_MAX: 1_000_000_000,            // ₹100 Crores (annual rent)
  PRICE_PER_UNIT_MAX: 100_000_000,    // ₹10 Crores per item/unit
  QUANTITY_MAX: 1_000_000,            // 10 Lakh units
  
  // Specific Statutory Deductions (capped at statutory or practical safe ceilings)
  DEDUCTION_80C_MAX: 150_000,         // ₹1.5 Lakhs
  DEDUCTION_80CCD1B_MAX: 50_000,      // ₹50,000
  DEDUCTION_80D_MAX: 100_000,         // ₹1.0 Lakh (Senior citizen max)
  DEDUCTION_80TTA_MAX: 50_000,        // ₹50,000 (80TTB Senior limit)
  DEDUCTION_80GG_MAX: 60_000,         // ₹60,000
  HOME_LOAN_INT_MAX: 100_000_000,     // ₹10 Crores (self-occupied is ₹2L, let-out is actual)
  
  // Rates & Percentages
  PERCENTAGE_MAX: 100,                // 100%
  GROWTH_RATE_MAX: 200,               // 200% (for CAGR, expected returns)
  INFLATION_RATE_MAX: 50,             // 50%
  GST_RATE_MAX: 40,                   // 40%
  
  // Tenures & Time
  TENURE_YEARS_MAX: 60,               // 60 Years
  LOAN_YEARS_MAX: 40,                 // 40 Years (prevents infinite month amortization loops)
  AGE_MAX: 100,                       // 100 Years
  SERVICE_YEARS_MAX: 50,              // 50 Years (gratuity)
};

/**
 * Formats a number into Indian currency denomination units (Cr, Lakh, k)
 */
export function formatIndianUnits(num: number | null | undefined): string {
  if (num === null || num === undefined || isNaN(num)) return '₹0';
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';

  if (abs >= 10_000_000) {
    // 1 Crore = 10,000,000
    const cr = abs / 10_000_000;
    const formatted = cr >= 100 ? cr.toFixed(1) : cr.toFixed(2);
    return `${sign}₹${parseFloat(formatted)} Cr`;
  }
  if (abs >= 100_000) {
    // 1 Lakh = 100,000
    const lakh = abs / 100_000;
    const formatted = lakh >= 100 ? lakh.toFixed(1) : lakh.toFixed(2);
    return `${sign}₹${parseFloat(formatted)} Lakh`;
  }
  if (abs >= 1_000) {
    // 1 Thousand = 1,000
    const k = abs / 1_000;
    return `${sign}₹${parseFloat(k.toFixed(1))}k`;
  }
  return `${sign}₹${Math.round(abs).toLocaleString('en-IN')}`;
}

/**
 * Format quantity or non-currency numbers with Indian denomination suffixes
 */
export function formatNumberUnits(num: number | null | undefined, suffix: string = ''): string {
  if (num === null || num === undefined || isNaN(num)) return '0' + (suffix ? ' ' + suffix : '');
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';

  if (abs >= 10_000_000) {
    return `${sign}${(abs / 10_000_000).toFixed(2)} Cr${suffix ? ' ' + suffix : ''}`;
  }
  if (abs >= 100_000) {
    return `${sign}${(abs / 100_000).toFixed(2)} Lakh${suffix ? ' ' + suffix : ''}`;
  }
  if (abs >= 1_000) {
    return `${sign}${(abs / 1_000).toFixed(1)}k${suffix ? ' ' + suffix : ''}`;
  }
  return `${sign}${abs.toLocaleString('en-IN')}${suffix ? ' ' + suffix : ''}`;
}

/**
 * Clamps numeric value safely between min and max bounds, stripping NaN and infinite values
 */
export function clampSafe(val: number, min: number = 0, max: number = LIMITS.CURRENCY_MAX): number {
  if (isNaN(val) || !isFinite(val)) return min;
  return Math.min(Math.max(val, min), max);
}

/**
 * Sanitizes input string to prevent astronomical numeric inputs, truncating length to 15 digits
 * and returning the clamped value and any threshold alert
 */
export function sanitizeAndClamp(
  rawInput: string | number,
  min: number = 0,
  max: number = LIMITS.CURRENCY_MAX
): { value: number; isCapped: boolean; unitBadge: string } {
  if (rawInput === '' || rawInput === null || rawInput === undefined) {
    return { value: 0, isCapped: false, unitBadge: '' };
  }

  // Convert to string and enforce max length to prevent scientific notation blowups
  const rawStr = String(rawInput).trim().slice(0, 16);
  const parsed = parseFloat(rawStr);

  if (isNaN(parsed) || !isFinite(parsed)) {
    return { value: min, isCapped: false, unitBadge: '' };
  }

  const isCapped = parsed > max;
  const clamped = Math.min(Math.max(parsed, min), max);

  return {
    value: clamped,
    isCapped,
    unitBadge: formatIndianUnits(clamped)
  };
}
