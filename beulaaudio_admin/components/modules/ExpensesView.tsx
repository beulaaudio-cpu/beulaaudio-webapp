'use client';

import React, { useState, useEffect } from 'react';
import { Receipt, Search } from 'lucide-react';
import { formatINR } from '@/lib/finance/money';

export function ExpensesView() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const loadExpenses = async () => {
      try {
        const res = await fetch('/api/finance?type=expenses');
        const data = await res.json();
        if (data.success && Array.isArray(data.expenses)) {
          setExpenses(data.expenses);
        }
      } catch (err) {
        console.error('Failed to load expenses:', err);
      } finally {
        setLoading(false);
      }
    };
    loadExpenses();
  }, []);

  const filtered = expenses.filter((e) =>
    (e.category || '').toLowerCase().includes(search.toLowerCase()) ||
    (e.vendor || '').toLowerCase().includes(search.toLowerCase()) ||
    (e.notes || '').toLowerCase().includes(search.toLowerCase())
  );

  const total = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-[#1e2330]">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Receipt className="w-6 h-6 text-rose-400" />
            <span>Cash Out - Expenses</span>
          </h2>
          <span className="text-xs text-slate-400">All business expenses and outflows</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div className="p-4 rounded-2xl bg-[#0c0f17] border border-[#1e2536]">
          <span className="text-xs font-bold text-slate-400 uppercase block mb-2">Total Spent</span>
          <div className="text-2xl font-extrabold text-rose-400">{formatINR(total)}</div>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
          <input
            type="text"
            placeholder="Search by category, vendor, notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#10131d] border border-[#232838] rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-sm">Loading expense records...</div>
      ) : (
        <div className="bg-[#0c0f17] border border-[#1e2536] rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="bg-[#141824] border-b border-[#202535] text-slate-400 uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Vendor</th>
                  <th className="py-3.5 px-4">Method</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1c2130]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">No expense records found.</td>
                  </tr>
                ) : (
                  filtered.map((e) => (
                    <tr key={e.id} className="hover:bg-[#151926] transition-colors">
                      <td className="py-3.5 px-4 text-amber-300 font-mono">{e.date}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-300 capitalize">{e.category}</td>
                      <td className="py-3.5 px-4 text-slate-300 truncate max-w-[150px]">{e.vendor || '—'}</td>
                      <td className="py-3.5 px-4 text-slate-300 capitalize">{e.paymentMethod}</td>
                      <td className="py-3.5 px-4 text-right font-bold text-rose-400">
                        -{formatINR(e.amount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
