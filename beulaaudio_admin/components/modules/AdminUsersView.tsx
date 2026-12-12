'use client';

import React, { useState, useEffect } from 'react';
import { ShieldCheck, UserPlus, Trash2, Edit2, Clock, User } from 'lucide-react';
import { formatINR } from '@/lib/finance/money';

interface AdminUser {
  uid: string;
  email: string;
  name: string;
  role: string;
  enabled: boolean;
  financeAccess?: boolean;
  createdAt?: string;
  lastLoginAt?: string;
}

export function AdminUsersView() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    const loadAdmins = async () => {
      try {
        const res = await fetch('/api/admins');
        const data = await res.json();
        if (data.success && Array.isArray(data.admins)) {
          setAdmins(data.admins);
        }
      } catch (err) {
        console.error('Failed to load admins:', err);
      } finally {
        setLoading(false);
      }
    };
    loadAdmins();
  }, []);

  const toggleAdmin = async (id: string, field: 'enabled' | 'role' | 'financeAccess', value: any) => {
    setSaving(id);
    try {
      const res = await fetch('/api/admins', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: id, [field]: value }),
      });
      const data = await res.json();
      if (data.success) {
        setAdmins(admins.map((a) => a.uid === id ? { ...a, [field]: value } : a));
      } else {
        alert(data.message || 'Failed to update admin');
      }
    } catch (err) {
      alert('Failed to update admin');
    } finally {
      setSaving(null);
    }
  };

  const ROLE_LABELS: Record<string, string> = {
    super_admin: 'Super Admin',
    manager: 'Manager',
    technician: 'Technician',
    customer: 'Customer',
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-[#1e2330]">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-amber-400" />
            <span>Team Access</span>
          </h2>
          <span className="text-xs text-slate-400">Manage admin users and permissions</span>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-sm">Loading team members...</div>
      ) : (
        <div className="bg-[#0c0f17] border border-[#1e2536] rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="bg-[#141824] border-b border-[#202535] text-slate-400 uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Name</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Finance Access</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1c2130]">
                {admins.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">No team members found.</td>
                  </tr>
                ) : (
                  admins.map((a) => (
                    <tr key={a.uid} className="hover:bg-[#151926] transition-colors">
                      <td className="py-3.5 px-4 font-bold text-white">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-[10px] font-bold">
                            {a.name.charAt(0).toUpperCase()}
                          </div>
                          {a.name}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300 truncate max-w-[200px]">{a.email}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                          a.role === 'super_admin' ? 'bg-purple-500/20 text-purple-300' :
                          a.role === 'manager' ? 'bg-blue-500/20 text-blue-300' :
                          'bg-slate-500/20 text-slate-300'
                        }`}>
                          {ROLE_LABELS[a.role] || a.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => toggleAdmin(a.uid, 'enabled', !a.enabled)}
                          disabled={saving === a.uid}
                          className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-all ${
                            a.enabled
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          } cursor-pointer ${saving === a.uid ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          {a.enabled ? 'Active' : 'Disabled'}
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => toggleAdmin(a.uid, 'financeAccess', !a.financeAccess)}
                          disabled={saving === a.uid || a.role === 'super_admin'}
                          className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-all ${
                            a.financeAccess ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'bg-slate-500/20 text-slate-500 border border-slate-700/50'
                          } cursor-pointer ${saving === a.uid || a.role === 'super_admin' ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          {a.financeAccess ? 'On' : 'Off'}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          <span className="text-[10px] text-slate-500 font-mono truncate max-w-[120px]">{a.createdAt?.slice(0, 10) || '-'}</span>
                        </div>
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
