'use client';

import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  ArrowDownRight, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  Plus, 
  PieChart as PieChartIcon,
  CreditCard,
  Receipt,
  Wallet
} from 'lucide-react';
import { formatINR } from '@/lib/finance/money';
import { NewPaymentModal } from '@/components/modules/NewPaymentModal';
import { NewExpenseModal } from '@/components/modules/NewExpenseModal';
import { NewWageModal } from '@/components/modules/NewWageModal';

interface IncomeRecord {
  id: string;
  date: string;
  bookingId?: string;
  amount: number;
  paymentMethod: string;
  paymentStatus: string;
  reference?: string;
  notes?: string;
  createdBy?: string;
  createdAt: string;
}

interface ExpenseRecord {
  id: string;
  date: string;
  bookingId?: string;
  category: string;
  amount: number;
  paymentMethod: string;
  vendor?: string;
  notes?: string;
  createdBy?: string;
  createdAt: string;
}

interface WageRecord {
  id: string;
  date: string;
  staffId?: string;
  staffName: string;
  bookingId?: string;
  role: string;
  amount: number;
  paymentMethod: string;
  notes?: string;
  createdBy?: string;
  createdAt: string;
}

export function FinanceView() {
  const [activeTab, setActiveTab] = useState<'overview' | 'income' | 'expenses' | 'wages' | 'reconciliation'>('overview');
  const [bookings, setBookings] = useState<any[]>([]);
  const [income, setIncome] = useState<IncomeRecord[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [wages, setWages] = useState<WageRecord[]>([]);

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [wageModalOpen, setWageModalOpen] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [bRes, iRes, eRes, wRes] = await Promise.all([
          fetch('/api/bookings'),
          fetch('/api/finance?type=income'),
          fetch('/api/finance?type=expenses'),
          fetch('/api/finance?type=wages'),
        ]);
        const [bData, iData, eData, wData] = await Promise.all([
          bRes.json(), iRes.json(), eRes.json(), wRes.json(),
        ]);
        if (bData.success) setBookings(bData.bookings);
        if (iData.success) setIncome(iData.income);
        if (eData.success) setExpenses(eData.expenses);
        if (wData.success) setWages(wData.wages);
      } catch (err) {
        console.error('Failed to load finance data:', err);
      }
    };
    loadData();
  }, []);

  const totalCashIncome = income.filter((i) => i.amount > 0).reduce((s, i) => s + i.amount, 0);
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const totalWages = wages.reduce((s, w) => s + w.amount, 0);
  const netCashProfit = totalCashIncome - totalExpenses - totalWages;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-[#1e2330]">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-amber-400" />
            <span>Cash Book</span>
          </h2>
          <span className="text-xs text-slate-400">Payments received, expenses, and crew wages</span>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setPaymentModalOpen(true)} className="px-4 py-2 rounded-xl bg-[#0f241a] border border-emerald-500/40 text-emerald-400 font-bold text-xs flex items-center gap-1.5 hover:bg-emerald-500/20 cursor-pointer shadow-lg shadow-emerald-950/40">
            <CreditCard className="w-4 h-4" /> Receive Payment
          </button>
          <button onClick={() => setExpenseModalOpen(true)} className="px-4 py-2 rounded-xl bg-[#251015] border border-rose-500/40 text-rose-400 font-bold text-xs flex items-center gap-1.5 hover:bg-rose-500/20 cursor-pointer shadow-lg shadow-rose-950/40">
            <Receipt className="w-4 h-4" /> Log Expense
          </button>
          <button onClick={() => setWageModalOpen(true)} className="px-4 py-2 rounded-xl bg-[#101a28] border border-blue-500/40 text-blue-400 font-bold text-xs flex items-center gap-1.5 hover:bg-blue-500/20 cursor-pointer shadow-lg shadow-blue-950/40">
            <Wallet className="w-4 h-4" /> Issue Wage
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#1e2330] pb-2 overflow-x-auto">
        {[
          { id: 'overview', label: 'Cash Summary' },
          { id: 'income', label: `Cash In (${income.length})` },
          { id: 'expenses', label: `Cash Out (${expenses.length})` },
          { id: 'wages', label: `Crew Wages (${wages.length})` },
          { id: 'reconciliation', label: 'Reconciliation' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === tab.id ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-[#0c0f17] border border-[#1e2536]">
              <span className="text-xs font-bold text-slate-400 uppercase block mb-2">Cash In</span>
              <div className="text-2xl font-extrabold text-emerald-400">{formatINR(totalCashIncome)}</div>
              <span className="text-[10px] text-slate-500 mt-1 block">{income.length} receipts</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#0c0f17] border border-[#1e2536]">
              <span className="text-xs font-bold text-slate-400 uppercase block mb-2">Cash Out</span>
              <div className="text-2xl font-extrabold text-rose-400">{formatINR(totalExpenses)}</div>
              <span className="text-[10px] text-slate-500 mt-1 block">{expenses.length} expenses</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#0c0f17] border border-[#1e2536]">
              <span className="text-xs font-bold text-slate-400 uppercase block mb-2">Crew Wages</span>
              <div className="text-2xl font-extrabold text-amber-400">{formatINR(totalWages)}</div>
              <span className="text-[10px] text-slate-500 mt-1 block">{wages.length} wage records</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#0c0f17] border border-[#1e2536]">
              <span className="text-xs font-bold text-slate-400 uppercase block mb-2">Net Profit</span>
              <div className={`text-2xl font-extrabold ${netCashProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {formatINR(netCashProfit)}
              </div>
              <span className="text-[10px] text-slate-500 mt-1 block">After all outflows</span>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#0c0f17] border border-[#1e2536] rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ArrowDownRight className="w-4 h-4 text-emerald-400" />
                  Recent Payments
                </h3>
                <button onClick={() => setActiveTab('income')} className="text-xs text-amber-400 hover:text-amber-300">View All</button>
              </div>
              <div className="space-y-2">
                {income.slice(0, 5).map((inc) => (
                  <div key={inc.id} className="p-3 rounded-xl bg-[#131722] border border-white/5 flex items-center justify-between text-xs font-mono">
                    <div>
                      <span className="font-bold text-amber-300">{inc.bookingId || 'General'}</span>
                      <span className="text-slate-400 ml-1">{inc.paymentMethod}</span>
                      <div className="text-[10px] text-slate-500 mt-0.5">{inc.date} • {inc.paymentMethod}</div>
                    </div>
                    <span className="font-bold text-emerald-400">+{formatINR(inc.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-[#0c0f17] border border-[#1e2536] rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-amber-400" />
                  Recent Expenses
                </h3>
                <button onClick={() => setActiveTab('expenses')} className="text-xs text-amber-400 hover:text-amber-300">View All</button>
              </div>
              <div className="space-y-2">
                {expenses.slice(0, 5).map((exp) => (
                  <div key={exp.id} className="p-3 rounded-xl bg-[#131722] border border-white/5 flex items-center justify-between text-xs font-mono">
                    <div>
                      <span className="font-bold text-slate-300">{exp.category}</span>
                      <span className="text-slate-400 ml-1">{exp.vendor || ''}</span>
                      <div className="text-[10px] text-slate-500 mt-0.5">{exp.date} • {exp.paymentMethod}</div>
                    </div>
                    <span className="font-bold text-rose-400">-{formatINR(exp.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs content would go here for income/expenses/wages/reconciliation */}
      {activeTab !== 'overview' && (
        <div className="p-12 text-center text-slate-400 text-sm rounded-2xl bg-[#0c0f17] border border-[#1e2536]">
          <span className="text-xs font-mono text-slate-500 uppercase mb-2">{activeTab}</span>
          Financial ledger view for <span className="text-white font-bold">{activeTab}</span>.
          Use the "+" buttons above to add new records.
        </div>
      )}

      {paymentModalOpen && <NewPaymentModal open={paymentModalOpen} onClose={() => setPaymentModalOpen(false)} onSave={() => { setPaymentModalOpen(false); }} />}
      {expenseModalOpen && <NewExpenseModal open={expenseModalOpen} onClose={() => setExpenseModalOpen(false)} onSave={() => { setExpenseModalOpen(false); }} />}
      {wageModalOpen && <NewWageModal open={wageModalOpen} onClose={() => setWageModalOpen(false)} onSave={() => { setWageModalOpen(false); }} />}
    </div>
  );
}
