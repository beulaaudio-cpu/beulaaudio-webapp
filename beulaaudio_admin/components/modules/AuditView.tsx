'use client';

import React, { useState, useEffect } from 'react';
import { Truck, CreditCard, AlertTriangle, Search } from 'lucide-react';

interface AuditEntry {
  id: string;
  booking_id?: string;
  action: string;
  source?: string;
  actor_uid?: string;
  timestamp: string;
  details?: any;
}

export function AuditView() {
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'booking' | 'finance'>('booking');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const loadAudit = async () => {
      try {
        const res = await fetch(`/api/audit?type=${tab}`);
        const data = await res.json();
        if (data.success && Array.isArray(data.audit)) {
          setAudit(data.audit);
        }
      } catch (err) {
        console.error('Failed to load audit:', err);
      } finally {
        setLoading(false);
      }
    };
    loadAudit();
  }, [tab]);

  const filtered = audit.filter((a) => {
    const s = search.toLowerCase();
    return (
      (a.booking_id || '').toLowerCase().includes(s) ||
      (a.action || '').toLowerCase().includes(s) ||
      (a.source || '').toLowerCase().includes(s) ||
      (a.details?.customerName || '').toLowerCase().includes(s)
    );
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-[#1e2330]">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Truck className="w-6 h-6 text-amber-400" />
            <span>Event Audit Log</span>
          </h2>
          <span className="text-xs text-slate-400">Track booking stage changes and dispatch history</span>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            { id: 'booking', label: 'Booking Audit' },
            { id: 'finance', label: 'Finance Ledger' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                tab === t.id ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-sm">Loading audit records...</div>
      ) : (
        <div className="relative">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
            <input
              type="text"
              placeholder="Search by booking ID, action, or customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#10131d] border border-[#232838] rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="bg-[#0c0f17] border border-[#1e2536] rounded-2xl overflow-hidden shadow-xl mt-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs border-collapse">
                <thead>
                  <tr className="bg-[#141824] border-b border-[#202535] text-slate-400 uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-4">Booking ID</th>
                    <th className="py-3.5 px-4">Action</th>
                    <th className="py-3.5 px-4">Source</th>
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1c2130]">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">No audit records found.</td>
                    </tr>
                  ) : (
                    filtered.map((a) => (
                      <tr key={a.id} className="hover:bg-[#151926] transition-colors">
                        <td className="py-3.5 px-4 font-bold text-amber-400 truncate max-w-[120px]">
                          {a.booking_id || 'N/A'}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                            a.action === 'created' ? 'bg-emerald-500/20 text-emerald-300' :
                            a.action === 'completed' ? 'bg-blue-500/20 text-blue-300' :
                            a.action === 'cancelled' ? 'bg-rose-500/20 text-rose-300' :
                            'bg-slate-500/20 text-slate-300'
                          }`}>
                            {a.action}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300">
                          {a.source || 'website'}
                        </td>
                        <td className="py-3.5 px-4 text-slate-300 truncate max-w-[150px]">
                          {a.details?.customerName || '—'}
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 font-mono">
                          {new Date(a.timestamp).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
