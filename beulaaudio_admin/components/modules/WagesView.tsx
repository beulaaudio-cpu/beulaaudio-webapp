'use client';

import React, { useState, useEffect } from 'react';
import { Wallet, Search } from 'lucide-react';
import { formatINR } from '@/lib/finance/money';

export function WagesView() {
  const [wages, setWages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const loadWages = async () => {
      try {
        const res = await fetch('/api/finance?type=wages');
        const data = await res.json();
        if (data.success && Array.isArray(data.wages)) {
          setWages(data.wages);
        }
      } catch (err) {
        console.error('Failed to load wages:', err);
      } finally {
        setLoading(false);
      }
    };
    loadWages();
  }, []);

  const filtered = wages.filter((w) =>
    (w.staffName || '').toLowerCase().includes(search.toLowerCase()) ||
    (w.role || '').toLowerCase().includes(search.toLowerCase())
  );

  const total = wages.reduce((s, w) => s + w.amount, 0);

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-[#1e2330]">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Wallet className="w-6 h-6 text-blue-400" />
            <span>Crew Wages</span>
          </h2>
          <span className="text-xs text-slate-400">Staff and technician wage disbursements</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div className="p-4 rounded-2xl bg-[#0c0f17] border border-[#1e2536]">
          <span className="text-xs font-bold text-slate-400 uppercase block mb-2">Total Paid</span>
          <div className="text-2xl font-extrabold text-amber-400">{formatINR(total)}</div>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
          <input
            type="text"
            placeholder="Search by staff name or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#10131d] border border-[#232838] rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-sm">Loading wage records...</div>
      ) : (
        <div className="bg-[#0c0f17] border border-[#1e2536] rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="bg-[#141824] border-b border-[#202535] text-slate-400 uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Staff Name</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Booking</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1c2130]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">No wage records found.</td>
                  </tr>
                ) : (
                  filtered.map((w) => (
                    <tr key={w.id} className="hover:bg-[#151926] transition-colors">
                      <td className="py-3.5 px-4 text-amber-300 font-mono">{w.date}</td>
                      <td className="py-3.5 px-4 font-bold text-white">{w.staffName}</td>
                      <td className="py-3.5 px-4 text-slate-300 capitalize">{w.role}</td>
                      <td className="py-3.5 px-4 text-slate-300 truncate max-w-[120px]">{w.bookingId || '—'}</td>
                      <td className="py-3.5 px-4 text-right font-bold text-amber-400">
                        {formatINR(w.amount)}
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
