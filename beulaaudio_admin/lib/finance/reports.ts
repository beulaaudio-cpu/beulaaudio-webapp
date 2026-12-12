/**
 * Beula Audio — Financial Reporting & Aggregation Engine
 * Generates structured financial metrics for Daily, Weekly, Monthly, Annual, and Custom ranges.
 */

import { Booking, ExpenseRecord, IncomeRecord, WageRecord, FinancialSummary } from "@/shared/types";
import { calculateMarginPercent, calculateCollectionRate } from "./money";
import { aggregateExpensesSafely } from "./profit";

export type PeriodType =
  | "today"
  | "yesterday"
  | "this_week"
  | "last_week"
  | "this_month"
  | "last_month"
  | "this_year"
  | "financial_year"
  | "custom";

/**
 * Get date range in YYYY-MM-DD for preset period in Asia/Kolkata
 */
export function getPresetDateRange(
  period: PeriodType,
  customStart?: string,
  customEnd?: string,
  fyStartMonth: number = 4
): { startDate: string; endDate: string; label: string } {
  const now = new Date();
  // Format as YYYY-MM-DD in local time
  const toYMD = (d: Date) => d.toISOString().split("T")[0];

  const today = toYMD(now);

  if (period === "custom" && customStart && customEnd) {
    return { startDate: customStart, endDate: customEnd, label: `${customStart} to ${customEnd}` };
  }

  if (period === "today") {
    return { startDate: today, endDate: today, label: "Today" };
  }

  if (period === "yesterday") {
    const y = new Date(now);
    y.setDate(y.getDate() - 1);
    const yDate = toYMD(y);
    return { startDate: yDate, endDate: yDate, label: "Yesterday" };
  }

  if (period === "this_week") {
    const d = new Date(now);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday
    const monday = new Date(d.setDate(diff));
    const sunday = new Date(monday);
    sunday.setDate(sunday.getDate() + 6);
    return { startDate: toYMD(monday), endDate: toYMD(sunday), label: "This Week" };
  }

  if (period === "last_week") {
    const d = new Date(now);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1) - 7;
    const monday = new Date(d.setDate(diff));
    const sunday = new Date(monday);
    sunday.setDate(sunday.getDate() + 6);
    return { startDate: toYMD(monday), endDate: toYMD(sunday), label: "Last Week" };
  }

  if (period === "this_month") {
    const y = now.getFullYear();
    const m = now.getMonth();
    const firstDay = toYMD(new Date(y, m, 1));
    const lastDay = toYMD(new Date(y, m + 1, 0));
    const monthName = now.toLocaleString("default", { month: "long" });
    return { startDate: firstDay, endDate: lastDay, label: `${monthName} ${y}` };
  }

  if (period === "last_month") {
    const y = now.getFullYear();
    const m = now.getMonth() - 1;
    const firstDay = toYMD(new Date(y, m, 1));
    const lastDay = toYMD(new Date(y, m + 1, 0));
    const d = new Date(y, m, 1);
    const monthName = d.toLocaleString("default", { month: "long" });
    return { startDate: firstDay, endDate: lastDay, label: `${monthName} ${d.getFullYear()}` };
  }

  if (period === "this_year") {
    const y = now.getFullYear();
    return { startDate: `${y}-01-01`, endDate: `${y}-12-31`, label: `Calendar Year ${y}` };
  }

  if (period === "financial_year") {
    const y = now.getFullYear();
    const m = now.getMonth() + 1; // 1-12
    let fyStartYear = y;
    if (m < fyStartMonth) {
      fyStartYear = y - 1;
    }
    const fyEndYear = fyStartYear + 1;
    const sMonth = String(fyStartMonth).padStart(2, "0");
    const eMonth = String(fyStartMonth === 1 ? 12 : fyStartMonth - 1).padStart(2, "0");
    const lastDayOfEndMonth = new Date(fyEndYear, fyStartMonth - 1, 0).getDate();
    return {
      startDate: `${fyStartYear}-${sMonth}-01`,
      endDate: `${fyEndYear}-${eMonth}-${lastDayOfEndMonth}`,
      label: `FY ${fyStartYear}-${String(fyEndYear).slice(-2)}`,
    };
  }

  return { startDate: today, endDate: today, label: "Today" };
}

/**
 * Filter items by business date range (inclusive)
 */
export function filterByDateRange<T extends { date?: string; eventDate?: string; event?: { date: string } }>(
  items: T[],
  startDate: string,
  endDate: string
): T[] {
  return items.filter((item) => {
    const d = item.date || item.eventDate || (item.event && item.event.date);
    if (!d) return false;
    return d >= startDate && d <= endDate;
  });
}

/**
 * Generate full financial report summary for the selected period
 */
export function generateFinancialSummary(
  bookings: Booking[],
  incomes: IncomeRecord[],
  expenses: ExpenseRecord[],
  wages: WageRecord[],
  startDate: string,
  endDate: string,
  label: string
): FinancialSummary {
  const periodBookings = filterByDateRange(bookings, startDate, endDate);
  const periodIncomes = filterByDateRange(incomes, startDate, endDate);
  const periodExpenses = filterByDateRange(expenses, startDate, endDate);
  const periodWages = filterByDateRange(wages, startDate, endDate);

  // 1. Contracted Revenue
  let contractedRevenue = 0;
  let completedEvents = 0;

  for (const b of periodBookings) {
    if (b.status !== "cancelled" && b.status !== "rejected") {
      const bRev =
        (b.setup.basePrice || 0) +
        (b.setup.customPrice || 0) +
        (b.setup.danceFloorPrice || 0) +
        (b.setup.transportCharge || 0);
      contractedRevenue += bRev;
      if (b.status === "completed" || b.stageStatus === "completed") {
        completedEvents++;
      }
    }
  }

  // 2. Cash Collected & Refunds
  let cashReceived = 0;
  let cashRefunded = 0;

  for (const inc of periodIncomes) {
    if (inc.paymentStatus !== "reversed") {
      if (inc.isRefund || inc.category === "Refund" || inc.amount < 0) {
        cashRefunded += Math.abs(inc.amount);
      } else {
        cashReceived += inc.amount;
      }
    }
  }

  const netCashReceived = cashReceived - cashRefunded;
  const outstandingReceivable = Math.max(0, contractedRevenue - netCashReceived);
  const collectionRatePercent = calculateCollectionRate(netCashReceived, contractedRevenue);

  // 3. Expenses Aggregation with double-count deduplication
  const agg = aggregateExpensesSafely(periodExpenses, periodWages);

  // 4. Profit & Cash Flow calculations
  const eventContributionProfit = contractedRevenue - agg.totalDirectCosts;
  const netBusinessProfit = eventContributionProfit - agg.totalOverhead;
  const cashFlow = netCashReceived - agg.totalExpenses;
  const netProfitMarginPercent = calculateMarginPercent(netBusinessProfit, contractedRevenue);

  const totalBookings = periodBookings.length;
  const averageBookingValue =
    totalBookings > 0 ? Math.round(contractedRevenue / totalBookings) : 0;
  const activeCompleted = completedEvents > 0 ? completedEvents : totalBookings;
  const averageProfitPerEvent =
    activeCompleted > 0 ? Math.round(netBusinessProfit / activeCompleted) : 0;

  return {
    periodLabel: label,
    startDate,
    endDate,
    contractedRevenue,
    cashReceived,
    cashRefunded,
    netCashReceived,
    outstandingReceivable,
    collectionRatePercent,
    directEventCosts: agg.totalDirectCosts,
    businessOverhead: agg.totalOverhead,
    totalExpenses: agg.totalExpenses,
    wagesTotal: agg.wagesPaid,
    eventContributionProfit,
    netBusinessProfit,
    cashFlow,
    netProfitMarginPercent,
    totalBookings,
    completedEvents,
    averageBookingValue,
    averageProfitPerEvent,
  };
}

/**
 * Generate 12-month data for annual report charts
 */
export function generateMonthlySeries(
  year: number,
  bookings: Booking[],
  incomes: IncomeRecord[],
  expenses: ExpenseRecord[],
  wages: WageRecord[]
) {
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  return months.map((monthName, idx) => {
    const mStr = String(idx + 1).padStart(2, "0");
    const startDate = `${year}-${mStr}-01`;
    const lastDay = new Date(year, idx + 1, 0).getDate();
    const endDate = `${year}-${mStr}-${String(lastDay).padStart(2, "0")}`;

    const summary = generateFinancialSummary(
      bookings,
      incomes,
      expenses,
      wages,
      startDate,
      endDate,
      monthName
    );

    return {
      month: monthName,
      monthFull: `${monthName} ${year}`,
      income: summary.netCashReceived,
      contracted: summary.contractedRevenue,
      expenses: summary.totalExpenses,
      profit: summary.netBusinessProfit,
      cashFlow: summary.cashFlow,
      events: summary.totalBookings,
    };
  });
}
