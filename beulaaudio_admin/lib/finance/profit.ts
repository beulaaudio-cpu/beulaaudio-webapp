/**
 * Beula Audio — Financial Profit & Double-Count Protection Engine
 * 
 * CORE FORMULAS:
 * 1. Billed Revenue = basePrice + customPrice + danceFloorPrice + transportCharge
 * 2. Cash Received = sum(income where !isRefund) - sum(income where isRefund)
 * 3. Direct Event Costs = sum(expenses linked to bookingId)
 *    * If an expense is linked to a wage record, the wage is counted through the expense or vice versa, NEVER both.
 * 4. Event Contribution Profit = Billed Revenue - Direct Event Costs
 * 5. Business Overhead = sum(expenses without bookingId)
 * 6. Net Business Profit = sum(Event Contribution Profit) - Business Overhead
 * 7. Cash Flow = Cash Received - Cash Paid Out
 */

import { Booking, ExpenseRecord, IncomeRecord, WageRecord } from "@/shared/types";
import { calculateMarginPercent } from "./money";

export interface EventFinancials {
  bookingId: string;
  billedRevenue: number;
  cashReceived: number;
  cashRefunded: number;
  netReceived: number;
  outstandingBalance: number;
  paymentStatus: 'unpaid' | 'partial' | 'paid' | 'overpaid' | 'refunded';
  
  // Expenses attached to this event
  djCost: number;
  lightmanCost: number;
  workerCost: number;
  transportCost: number;
  fuelCost: number;
  equipmentCost: number;
  otherCost: number;
  totalDirectCosts: number;
  
  // Profitability
  contributionProfit: number; // billedRevenue - totalDirectCosts
  cashProfit: number; // netReceived - totalDirectCosts
  marginPercent: number; // (contributionProfit / billedRevenue) * 100
  transportContribution: number; // transportCharge - (transportCost + fuelCost)
}

/**
 * Deduplicate wage and expense entries to strictly prevent double counting.
 * If a wage has a linkedExpenseId or an expense has a wageId, it is aggregated once.
 */
export function aggregateExpensesSafely(
  expenses: ExpenseRecord[],
  wages: WageRecord[]
): {
  totalDirectCosts: number;
  totalOverhead: number;
  totalExpenses: number;
  wagesPaid: number;
  expensesByCategory: Record<string, number>;
} {
  let totalDirectCosts = 0;
  let totalOverhead = 0;
  let wagesPaid = 0;
  const expensesByCategory: Record<string, number> = {};

  // Track wage IDs that are already covered by expense records
  const coveredWageIds = new Set<string>();

  for (const exp of expenses) {
    const amt = exp.amount || 0;
    if (exp.bookingId) {
      totalDirectCosts += amt;
    } else {
      totalOverhead += amt;
    }

    const cat = exp.category || 'Other';
    expensesByCategory[cat] = (expensesByCategory[cat] || 0) + amt;

    if (exp.wageId) {
      coveredWageIds.add(exp.wageId);
    }
  }

  // Add any independent wage records that were NOT already recorded as an expense
  for (const w of wages) {
    if (w.paymentStatus === 'paid') {
      wagesPaid += w.amount || 0;
    }

    // Only include in expenses if not already represented in the expenses collection
    if (!coveredWageIds.has(w.id) && !w.linkedExpenseId) {
      const amt = w.amount || 0;
      if (w.bookingId) {
        totalDirectCosts += amt;
      } else {
        totalOverhead += amt;
      }
      const roleCat = w.role || 'Worker';
      expensesByCategory[roleCat] = (expensesByCategory[roleCat] || 0) + amt;
    }
  }

  return {
    totalDirectCosts,
    totalOverhead,
    totalExpenses: totalDirectCosts + totalOverhead,
    wagesPaid,
    expensesByCategory,
  };
}

/**
 * Calculate complete financials for a single booking.
 */
export function calculateEventFinancials(
  booking: Booking,
  allIncomes: IncomeRecord[],
  allExpenses: ExpenseRecord[],
  allWages: WageRecord[]
): EventFinancials {
  const bId = booking.id;

  // 1. Calculate Billed Revenue
  const base = booking.setup.basePrice || 0;
  const custom = booking.setup.customPrice || 0;
  const danceFloor = booking.setup.danceFloorPrice || 0;
  const transport = booking.setup.transportCharge || 0;
  const billedRevenue = base + custom + danceFloor + transport;

  // 2. Filter income attached to this booking
  const bookingIncomes = allIncomes.filter(
    (inc) => inc.bookingId === bId && inc.paymentStatus !== 'reversed'
  );

  let cashReceived = 0;
  let cashRefunded = 0;

  for (const inc of bookingIncomes) {
    if (inc.isRefund || inc.category === 'Refund' || inc.amount < 0) {
      cashRefunded += Math.abs(inc.amount);
    } else {
      cashReceived += inc.amount;
    }
  }

  const netReceived = cashReceived - cashRefunded;
  const outstandingBalance = billedRevenue - netReceived;

  let paymentStatus: 'unpaid' | 'partial' | 'paid' | 'overpaid' | 'refunded' = 'unpaid';
  if (cashRefunded > 0 && netReceived === 0) {
    paymentStatus = 'refunded';
  } else if (netReceived === 0) {
    paymentStatus = 'unpaid';
  } else if (netReceived < billedRevenue) {
    paymentStatus = 'partial';
  } else if (netReceived === billedRevenue) {
    paymentStatus = 'paid';
  } else if (netReceived > billedRevenue) {
    paymentStatus = 'overpaid';
  }

  // 3. Filter expenses and wages attached to this booking
  const eventExpenses = allExpenses.filter((e) => e.bookingId === bId);
  const eventWages = allWages.filter((w) => w.bookingId === bId);

  let djCost = 0;
  let lightmanCost = 0;
  let workerCost = 0;
  let transportCost = 0;
  let fuelCost = 0;
  let equipmentCost = 0;
  let otherCost = 0;

  const coveredWageIds = new Set<string>();

  for (const exp of eventExpenses) {
    const amt = exp.amount || 0;
    const cat = (exp.category || '').toLowerCase();

    if (cat.includes('dj')) djCost += amt;
    else if (cat.includes('lightman')) lightmanCost += amt;
    else if (cat.includes('worker')) workerCost += amt;
    else if (cat.includes('transport')) transportCost += amt;
    else if (cat.includes('fuel')) fuelCost += amt;
    else if (cat.includes('equipment')) equipmentCost += amt;
    else otherCost += amt;

    if (exp.wageId) coveredWageIds.add(exp.wageId);
  }

  // Add any wages not in expenses
  for (const w of eventWages) {
    if (!coveredWageIds.has(w.id) && !w.linkedExpenseId) {
      const amt = w.amount || 0;
      const role = (w.role || '').toLowerCase();
      if (role.includes('dj')) djCost += amt;
      else if (role.includes('lightman')) lightmanCost += amt;
      else if (role.includes('driver')) transportCost += amt;
      else workerCost += amt;
    }
  }

  const totalDirectCosts =
    djCost + lightmanCost + workerCost + transportCost + fuelCost + equipmentCost + otherCost;

  const contributionProfit = billedRevenue - totalDirectCosts;
  const cashProfit = netReceived - totalDirectCosts;
  const marginPercent = calculateMarginPercent(contributionProfit, billedRevenue);
  const transportContribution = transport - (transportCost + fuelCost);

  return {
    bookingId: bId,
    billedRevenue,
    cashReceived,
    cashRefunded,
    netReceived,
    outstandingBalance,
    paymentStatus,
    djCost,
    lightmanCost,
    workerCost,
    transportCost,
    fuelCost,
    equipmentCost,
    otherCost,
    totalDirectCosts,
    contributionProfit,
    cashProfit,
    marginPercent,
    transportContribution,
  };
}
