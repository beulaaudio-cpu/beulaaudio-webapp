'use client';

import React, { useState } from 'react';
import { Receipt, ArrowRight, X } from 'lucide-react';
import { formatINR } from '@/lib/finance/money';

interface NewExpenseModalProps {
  open: boolean;
  onClose: () => void;
  onSave: () => void;
}

export function NewExpenseModal({ open, onClose, onSave }: NewExpenseModalProps) {
  const [form, setForm] = useState({
    category: 'diesel',
    amount: '',
    paymentMethod: 'cash',
    vendor: '',
    notes: '',
    date: new Date().toISOString().split('T')[0],
  });

  const handleSave = async () => {
    const res = await fetch('/api/finance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'expense', ...form }),
    });
    const data = await res.json();
    if (data.success) {
      onClose();
      onSave();
    } else {
      alert(data.message || 'Failed to record expense');
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-[#0e121b] border border-[#202535] rounded-2xl p-6 shadow-2xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Receipt className="w-5 h-5 text-rose-400" />
            Log Expense
          </h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
            >
              <option value="diesel">Diesel / Fuel</option>
              <option value="crew_food">Crew Food</option>
              <option value="equipment_repair">Equipment Repair</option>
              <option value="transport">Transportation</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Method</label>
              <select
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
              >
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="bank_transfer">Bank Transfer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Amount (₹)</label>
              <input
                type="number"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Vendor / Notes</label>
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Diesel for truck to Chennai event"
              className="w-full px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="flex gap-3 pt-6">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-white/10 bg-[#171b26] text-slate-300 font-bold text-xs uppercase tracking-wider hover:bg-white/10 cursor-pointer">
            Cancel
          </button>
          <button onClick={handleSave} className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-rose-500/20 cursor-pointer active:scale-95">
            Log Expense
          </button>
        </div>
      </div>
    </div>
  );
}
