/**
 * Beula Audio — Finance Service (Neon-backed Edge API)
 */

export interface IncomeRecord {
  id: string; date: string; bookingId?: string; amount: number;
  paymentMethod: string; paymentStatus: string; reference?: string;
  notes?: string; createdBy?: string; createdAt: string;
  category?: string;
}

export interface ExpenseRecord {
  id: string; date: string; bookingId?: string; category: string;
  amount: number; paymentMethod: string; vendor?: string;
  notes?: string; createdBy?: string; createdAt: string;
}

export interface WageRecord {
  id: string; date: string; staffId?: string; staffName: string;
  bookingId?: string; role: string; amount: number;
  paymentMethod: string; notes?: string; createdBy?: string; createdAt: string;
}

async function fetchTyped<T>(url: string): Promise<T[]> {
  try {
    const res = await fetch(url);
    const data = await res.json();
    if (data.success) {
      const key = Object.keys(data).find(k => Array.isArray((data as any)[k]));
      return key ? (data as any)[key] : [];
    }
    return [];
  } catch { return []; }
}

export async function subscribeIncome(callback: (data: IncomeRecord[]) => void): Promise<() => void> {
  const data = await fetchTyped<IncomeRecord>('/api/finance?type=income');
  callback(data);
  return () => {};
}

export async function subscribeExpenses(callback: (data: ExpenseRecord[]) => void): Promise<() => void> {
  const data = await fetchTyped<ExpenseRecord>('/api/finance?type=expenses');
  callback(data);
  return () => {};
}

export async function subscribeWages(callback: (data: WageRecord[]) => void): Promise<() => void> {
  const data = await fetchTyped<WageRecord>('/api/finance?type=wages');
  callback(data);
  return () => {};
}

export async function recordIncome(record: Omit<IncomeRecord, 'id' | 'createdAt'>): Promise<string | null> {
  try {
    const res = await fetch('/api/finance', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'income', ...record }),
    });
    const data = await res.json();
    return data.success ? data.id : null;
  } catch { return null; }
}

export async function recordExpense(record: Omit<ExpenseRecord, 'id' | 'createdAt'>): Promise<string | null> {
  try {
    const res = await fetch('/api/finance', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'expense', ...record }),
    });
    const data = await res.json();
    return data.success ? data.id : null;
  } catch { return null; }
}

export async function recordWage(record: Omit<WageRecord, 'id' | 'createdAt'>): Promise<string | null> {
  try {
    const res = await fetch('/api/finance', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'wage', ...record }),
    });
    const data = await res.json();
    return data.success ? data.id : null;
  } catch { return null; }
}

export function recordRefund() { return Promise.resolve(null); }
export function updateFinanceRecord() { return Promise.resolve(true); }
export function deleteFinanceRecord() { return Promise.resolve(true); }
export function generateFinancialSummary() { return null; }
export function getPresetDateRange() { return null; }
