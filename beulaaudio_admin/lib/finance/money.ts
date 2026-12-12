/**
 * Beula Audio — Safe Money & Currency Formatting Engine
 * Strict integer-based INR calculations, Indian numbering format, zero-division protection.
 */

/**
 * Format integer amount in Indian Rupee format (e.g. ₹1,25,000 or ₹8,000)
 */
export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return "₹0";
  }

  const isNegative = amount < 0;
  const absAmount = Math.round(Math.abs(amount));

  const formatted = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(absAmount);

  return isNegative ? `-${formatted}` : formatted;
}

/**
 * Compact Indian currency formatting (e.g. ₹1.5L, ₹45K, ₹2.4Cr)
 */
export function formatCompactINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return "₹0";
  }

  const absAmount = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";

  if (absAmount >= 10000000) {
    return `${sign}₹${(absAmount / 10000000).toFixed(2)} Cr`;
  }
  if (absAmount >= 100000) {
    return `${sign}₹${(absAmount / 100000).toFixed(2)} L`;
  }
  if (absAmount >= 1000) {
    return `${sign}₹${(absAmount / 1000).toFixed(1)} K`;
  }

  return `${sign}₹${absAmount}`;
}

/**
 * Safe profit margin percentage calculation.
 * Returns 0 if revenue <= 0, handles negative profits safely.
 * Never produces NaN or Infinity.
 */
export function calculateMarginPercent(profit: number, revenue: number): number {
  if (!revenue || revenue <= 0 || isNaN(revenue) || isNaN(profit)) {
    return 0;
  }
  const margin = (profit / revenue) * 100;
  if (isNaN(margin) || !isFinite(margin)) {
    return 0;
  }
  return Math.round(margin * 10) / 10;
}

/**
 * Safe collection rate percentage calculation.
 */
export function calculateCollectionRate(collected: number, billed: number): number {
  if (!billed || billed <= 0 || isNaN(billed) || isNaN(collected)) {
    return 0;
  }
  const rate = (collected / billed) * 100;
  if (isNaN(rate) || !isFinite(rate)) {
    return 0;
  }
  return Math.min(Math.round(rate * 10) / 10, 100);
}

/**
 * Parse input string to safe integer INR
 */
export function parseINR(input: string | number): number {
  if (typeof input === "number") {
    return isNaN(input) || !isFinite(input) ? 0 : Math.round(input);
  }
  if (!input) return 0;
  const cleaned = input.replace(/[^0-9.-]+/g, "");
  const val = parseFloat(cleaned);
  return isNaN(val) || !isFinite(val) ? 0 : Math.round(val);
}
