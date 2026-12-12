'use client';

import React, { useState } from 'react';
import { Wallet, ArrowRight, X } from 'lucide-react';
import { formatINR } from '@/lib/finance/money';

interface NewWageModalProps {
  open: boolean;
  onClose: () => void;
  onSave: () => void;
}

export function NewWageModal({ open, onClose, onSave }: NewWageModalProps) {
  const [form, setForm] = useState({
    staffName: '',
    role: 'technician',
    amount: '',
    paymentMethod: 'cash',
    notes: '',
    date: new Date().toISOString().split('T')[0],
  });

  const handleSave = async () => {
    const res = await fetch('/api/finance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'wage', ...form }),
    });
    const data = await res.json();
    if (data.success) {
      onClose();
      onSave();
    } else {
      alert(data.message || 'Failed to record wage');
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-[#0e121b] border border-[#202535] rounded-2xl p-6 shadow-2xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Wallet className="w-5 h-5 text-blue-400" />
            Issue Crew Wage
          </h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Staff Name</label>
            <input
              value={form.staffName}
              onChange={(e) => setForm({ ...form, staffName: e.target.value })}
              placeholder="Rajesh Kumar"
              className="w-full px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
              >
                <option value="technician">Technician</option>
                <option value="driver">Driver</option>
                <option value="helper">Helper</option>
                <option value="dj">DJ</option>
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
            <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Notes</label>
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Saturday event crew wage"
              className="w-full px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="flex gap-3 pt-6">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-white/10 bg-[#171b26] text-slate-300 font-bold text-xs uppercase tracking-wider hover:bg-white/10 cursor-pointer">
            Cancel
          </button>
          <button onClick={handleSave} className="flex-1 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-500/20 cursor-pointer active:scale-95">
            Issue Wage
          </button>
        </div>
      </div>
    </div>
  );
}
