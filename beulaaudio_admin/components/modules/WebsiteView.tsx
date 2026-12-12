'use client';

import React, { useState, useEffect } from 'react';
import { Globe, Edit2, Layers, Paintbrush, LayoutGrid, CreditCard } from 'lucide-react';
import { formatINR } from '@/lib/finance/money';

interface WebsiteViewProps {
  tab: string;
  onNavigate: (id: string) => void;
}

export function WebsiteView({ tab: initialTab, onNavigate }: WebsiteViewProps) {
  const [tab, setTab] = useState(initialTab);
  const [settings, setSettings] = useState<any>({});
  const [packages, setPackages] = useState<any[]>([]);
  const [customItems, setCustomItems] = useState<Record<string, { unitPrice?: number; enabled?: boolean }>>({});
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadWebsiteData = async () => {
      try {
        const [sRes, pRes, cRes, bRes] = await Promise.all([
          fetch('/api/settings'),
          fetch('/api/packages'),
          fetch('/api/custom-items'),
          fetch('/api/bookings'),
        ]);
        const [sData, pData, cData, bData] = await Promise.all([
          sRes.json(), pRes.json(), cRes.json(), bRes.json(),
        ]);
        if (sData.success) setSettings(sData.settings || {});
        if (pData.success) setPackages(pData.packages || []);
        if (cData.success) setCustomItems(cData.customItems || {});
        if (bData.success) setBookings(bData.bookings || []);
      } catch (err) {
        console.error('Failed to load website data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadWebsiteData();
  }, []);

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) {
        alert('Website settings saved successfully');
      } else {
        alert(data.message || 'Failed to save settings');
      }
    } catch (err) {
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const TABS = [
    { id: 'overview', label: 'Overview', icon: Layers },
    { id: 'content', label: 'Content', icon: Paintbrush },
    { id: 'sections', label: 'Sections', icon: LayoutGrid },
    { id: 'bookings', label: 'Bookings', icon: CreditCard },
    { id: 'pricing', label: 'Pricing', icon: Globe },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-[#1e2330]">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Globe className="w-6 h-6 text-amber-400" />
            <span>Website Control</span>
          </h2>
          <span className="text-xs text-slate-400">Manage public site content, sections, and pricing</span>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 border-b border-[#1e2330] mb-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => { setTab(t.id); onNavigate(`website:${t.id}`); }}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              tab === t.id ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <t.icon className="w-4 h-4 mr-1.5" />
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-sm">Loading website data...</div>
      ) : tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[#0c0f17] border border-[#1e2536]">
              <span className="text-xs font-bold text-slate-400 uppercase block mb-2">Total Packages</span>
              <div className="text-2xl font-extrabold text-amber-300">{packages.length}</div>
            </div>
            <div className="p-4 rounded-2xl bg-[#0c0f17] border border-[#1e2536]">
              <span className="text-xs font-bold text-slate-400 uppercase block mb-2">Total Bookings</span>
              <div className="text-2xl font-extrabold text-white">{bookings.length}</div>
            </div>
            <div className="p-4 rounded-2xl bg-[#0c0f17] border border-[#1e2536]">
              <span className="text-xs font-bold text-slate-400 uppercase block mb-2">Bookings Open</span>
              <div className={`text-2xl font-extrabold ${settings.bookingsOpen !== false ? 'text-emerald-400' : 'text-rose-400'}`}>
                {settings.bookingsOpen !== false ? 'Yes' : 'No'}
              </div>
            </div>
          </div>

          <div className="bg-[#0c0f17] border border-[#1e2536] rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Edit2 className="w-4 h-4 text-amber-400" />
              Site Settings
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Contact Phone</label>
                <input
                  value={settings.contactPhone || ''}
                  onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Contact Email</label>
                <input
                  type="email"
                  value={settings.contactEmail || ''}
                  onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Announcement Banner</label>
                <input
                  value={settings.announcement || ''}
                  onChange={(e) => setSettings({ ...settings, announcement: e.target.value })}
                  placeholder="e.g. Now accepting bookings for December!"
                  className="w-full px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Bookings Open</label>
                <select
                  value={settings.bookingsOpen !== false ? 'true' : 'false'}
                  onChange={(e) => setSettings({ ...settings, bookingsOpen: e.target.value === 'true' })}
                  className="w-full px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
                >
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>
            </div>
            <div className="pt-4 flex justify-end">
              <button
                onClick={handleSaveSettings}
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'pricing' && (
        <div className="space-y-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Package Pricing</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {packages.map((pkg) => (
              <div key={pkg.id} className="p-4 rounded-2xl bg-[#0c0f17] border border-[#1e2536] flex flex-col justify-between">
                <div>
                  <h4 className="text-base font-bold text-white">{pkg.name}</h4>
                  <span className="text-xs text-slate-400">{pkg.category}</span>
                </div>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-xl font-extrabold text-emerald-400">₹</span>
                  <input
                    type="number"
                    value={pkg.basePrice || 0}
                    onChange={(e) => {
                      const val = Number(e.target.value) || null;
                      setPackages(packages.map((p) => p.id === pkg.id ? { ...p, basePrice: val } : p));
                    }}
                    className="text-lg font-bold text-white bg-transparent border-none focus:ring-0 w-full"
                  />
                </div>
              </div>
            ))}
          </div>

          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Individual Item Pricing</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(customItems).map(([itemId, item]) => (
              <div key={itemId} className="p-4 rounded-2xl bg-[#0c0f17] border border-[#1e2536] flex flex-col justify-between">
                <div>
                  <h4 className="text-base font-bold text-white">{itemId.replace(/-/g, ' ')}</h4>
                  <span className="text-xs text-slate-400">Individual Item</span>
                </div>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-xl font-extrabold text-emerald-400">₹</span>
                  <input
                    type="number"
                    value={item.unitPrice || 0}
                    onChange={(e) => {
                      const val = Number(e.target.value) || 0;
                      setCustomItems({ ...customItems, [itemId]: { ...item, unitPrice: val } });
                    }}
                    className="text-lg font-bold text-white bg-transparent border-none focus:ring-0 w-full"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 flex justify-end">
            <button
              onClick={async () => {
                setSaving(true);
                try {
                  for (const pkg of packages) {
                    await fetch('/api/packages', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(pkg),
                    });
                  }
                  await fetch('/api/custom-items', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ customItems }),
                  });
                  alert('Pricing updated successfully');
                } catch (err) {
                  alert('Failed to update pricing');
                } finally {
                  setSaving(false);
                }
              }}
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save All Pricing'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
