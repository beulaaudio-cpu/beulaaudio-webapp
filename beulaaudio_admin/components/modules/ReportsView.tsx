'use client';

import React, { useState } from 'react';
import { TrendingUp, PieChart as PieIcon, Search } from 'lucide-react';

export function ReportsView() {
  const [tab, setTab] = useState<'summary' | 'profit' | 'export'>('summary');

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-[#1e2330]">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-amber-400" />
            <span>Reports</span>
          </h2>
          <span className="text-xs text-slate-400">Financial summaries and data exports</span>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 border-b border-[#1e2330] mb-4">
        {[
          { id: 'summary', label: 'Summary', icon: PieIcon },
          { id: 'profit', label: 'Profit & Loss', icon: TrendingUp },
          { id: 'export', label: 'Export Data', icon: Search },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as 'summary' | 'profit' | 'export')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              tab === t.id ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <t.icon className="w-4 h-4 mr-1.5" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'summary' && (
        <div className="bg-[#0c0f17] border border-[#1e2536] rounded-2xl p-8 text-center">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-6">Financial Summary Report</h3>
          <div className="text-4xl font-extrabold text-emerald-400 mb-2">₹0.00</div>
          <span className="text-slate-400 text-sm">Net profit for selected period</span>
          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#131722] border border-white/5">
              <span className="text-[10px] text-slate-400 uppercase block font-semibold">Total Events</span>
              <div className="text-2xl font-bold text-white">0</div>
            </div>
            <div className="p-4 rounded-xl bg-[#131722] border border-white/5">
              <span className="text-[10px] text-slate-400 uppercase block font-semibold">Total Revenue</span>
              <div className="text-2xl font-bold text-emerald-400">₹0.00</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'profit' && (
        <div className="bg-[#0c0f17] border border-[#1e2536] rounded-2xl p-8 text-center">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-6">Profit & Loss Statement</h3>
          <div className="space-y-4">
            <div className="flex justify-between p-3 rounded-xl bg-[#131722] border border-white/5">
              <span className="text-slate-400 text-sm">Total Income</span>
              <span className="text-emerald-400 font-bold text-sm">₹0.00</span>
            </div>
            <div className="flex justify-between p-3 rounded-xl bg-[#131722] border border-white/5">
              <span className="text-slate-400 text-sm">Total Expenses</span>
              <span className="text-rose-400 font-bold text-sm">₹0.00</span>
            </div>
            <div className="flex justify-between p-3 rounded-xl bg-[#131722] border border-white/5">
              <span className="text-slate-400 text-sm">Crew Wages</span>
              <span className="text-amber-400 font-bold text-sm">₹0.00</span>
            </div>
            <div className="flex justify-between p-4 rounded-xl bg-[#0e121b] border border-amber-500/20">
              <span className="text-slate-300 text-sm font-bold">Net Profit</span>
              <span className="text-2xl font-extrabold text-emerald-400">₹0.00</span>
            </div>
          </div>
        </div>
      )}

      {tab === 'export' && (
        <div className="bg-[#0c0f17] border border-[#1e2536] rounded-2xl p-8 text-center">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-6">Export Data</h3>
          <p className="text-slate-400 text-sm mb-6">Export your financial data to CSV for accounting.</p>
          <div className="flex gap-3 justify-center">
            <button className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 cursor-pointer">
              Export Income (CSV)
            </button>
            <button className="px-6 py-3 rounded-xl border border-white/10 bg-[#171b26] text-slate-300 font-bold text-xs uppercase tracking-wider hover:bg-white/10 cursor-pointer">
              Export Expenses (CSV)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
