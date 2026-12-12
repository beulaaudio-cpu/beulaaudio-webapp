/**
 * Beula Audio — Configurable Financial Categories
 */

export const DEFAULT_INCOME_CATEGORIES = [
  "Package Booking",
  "Custom Setup",
  "Dance Floor",
  "Transport Charge",
  "Additional Equipment",
  "Other Income",
  "Refund",
];

export const DEFAULT_EXPENSE_CATEGORIES = [
  "DJ",
  "Lightman",
  "Worker",
  "Driver",
  "Transport",
  "Fuel",
  "Equipment Rental",
  "Maintenance",
  "Food",
  "Accommodation",
  "Marketing",
  "Admin",
  "Other",
];

export const DEFAULT_WAGE_ROLES = [
  "DJ",
  "Lightman",
  "Worker",
  "Driver",
  "Technician",
  "Sound Engineer",
  "Other Staff",
];

export const DEFAULT_PAYMENT_METHODS = [
  { id: "cash", label: "Cash", icon: "Banknote" },
  { id: "upi", label: "UPI (GPay/PhonePe/Paytm)", icon: "Smartphone" },
  { id: "bank_transfer", label: "Bank Transfer (NEFT/RTGS/IMPS)", icon: "Landmark" },
  { id: "card", label: "Debit / Credit Card", icon: "CreditCard" },
  { id: "other", label: "Other", icon: "HelpCircle" },
];

export const PRIMARY_EXPENSE_TYPES = [
  { id: 'dj', label: 'DJ' },
  { id: 'crew', label: 'Crew' },
  { id: 'transportation', label: 'Transportation' },
  { id: 'others', label: 'Others' },
] as const;

export type PrimaryExpenseType = (typeof PRIMARY_EXPENSE_TYPES)[number]['id'];

export function mapCategoryToPrimaryType(category: string): PrimaryExpenseType {
  const cat = (category || '').toLowerCase();
  if (cat.includes('dj')) return 'dj';
  if (
    cat.includes('crew') ||
    cat.includes('lightman') ||
    cat.includes('worker') ||
    cat.includes('technician') ||
    cat.includes('sound engineer') ||
    cat.includes('staff') ||
    cat.includes('driver')
  ) {
    return 'crew';
  }
  if (
    cat.includes('transport') ||
    cat.includes('fuel') ||
    cat.includes('diesel') ||
    cat.includes('vehicle') ||
    cat.includes('toll')
  ) {
    return 'transportation';
  }
  return 'others';
}

export const CATEGORY_COLORS: Record<string, string> = {
  DJ: "#f59e0b", // Amber
  dj: "#f59e0b",
  Crew: "#3b82f6", // Blue
  crew: "#3b82f6",
  Lightman: "#3b82f6",
  Worker: "#10b981", // Emerald
  Driver: "#8b5cf6", // Purple
  Transportation: "#ec4899", // Pink
  transportation: "#ec4899",
  Transport: "#ec4899",
  Fuel: "#f97316", // Orange
  "Equipment Rental": "#06b6d4", // Cyan
  Maintenance: "#eab308", // Yellow
  Food: "#84cc16", // Lime
  Accommodation: "#14b8a6", // Teal
  Marketing: "#6366f1", // Indigo
  Admin: "#64748b", // Slate
  Other: "#a855f7", // Violet
  Others: "#a855f7",
  others: "#a855f7",
};

export function getCategoryColor(category: string): string {
  return CATEGORY_COLORS[category] || "#94a3b8";
}
