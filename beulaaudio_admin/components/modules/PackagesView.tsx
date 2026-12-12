'use client';

import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Search, 
  Edit3, 
  Eye, 
  EyeOff, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles,
  Music2,
  DollarSign,
  Layers
} from 'lucide-react';
import { BookingCategory } from '@/shared/types';
import { formatINR } from '@/lib/finance/money';
import { Modal } from '@/components/common/Modal';

interface NewPackageFormState {
  name: string;
  category: BookingCategory;
  basePrice: string;
  tagline: string;
  description: string;
  items: { name: string; quantity: number; unit: string }[];
}

export function PackagesView() {
  const [packages, setPackages] = useState<any[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<'all' | BookingCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'hidden'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // New package modal
  const [newPackageModalOpen, setNewPackageModalOpen] = useState(false);
  const [newPkg, setNewPkg] = useState<NewPackageFormState>({
    name: '',
    category: 'dj',
    basePrice: '10000',
    tagline: '',
    description: '',
    items: [
      { name: 'Top speaker', quantity: 2, unit: 'unit' },
      { name: 'Bass speaker', quantity: 2, unit: 'unit' },
      { name: 'Parcan Lights', quantity: 6, unit: 'unit' },
    ],
  });

  // Edit modal
  const [editingPkg, setEditingPkg] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadPackages = async () => {
      try {
        const res = await fetch('/api/packages');
        const data = await res.json();
        if (data.success && Array.isArray(data.packages)) {
          setPackages(data.packages);
        }
      } catch (err) {
        console.error('Failed to load packages:', err);
      } finally {
        setLoading(false);
      }
    };
    loadPackages();
  }, []);

  const filteredPackages = packages.filter((pkg) => {
    const matchCat = categoryFilter === 'all' || pkg.category === categoryFilter;
    const matchStatus = statusFilter === 'all' || (pkg.published === (statusFilter === 'published'));
    const matchSearch = pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        pkg.tagline?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchStatus && matchSearch;
  });

  const handleSavePackage = async (pkg: any) => {
    setSaving(true);
    try {
      const res = await fetch('/api/packages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: pkg.id || pkg.name.toLowerCase().replace(/\s+/g, '-'),
          name: pkg.name,
          category: pkg.category,
          basePrice: Number(pkg.basePrice) || null,
          priceLabel: pkg.priceLabel || formatINR(Number(pkg.basePrice) || 0),
          tagline: pkg.tagline || '',
          description: pkg.description || '',
          items: pkg.items || [],
          transportIncluded: pkg.transportIncluded || false,
          published: pkg.published !== false,
          order: pkg.order || 0,
          featured: pkg.featured || false,
          danceFloorOptions: pkg.danceFloorOptions || [],
        }),
      });
      const data = await res.json();
      if (data.success) {
        setEditingPkg(null);
        setNewPackageModalOpen(false);
        // Reload
        const res2 = await fetch('/api/packages');
        const data2 = await res2.json();
        if (data2.success) setPackages(data2.packages);
      } else {
        alert(data.message || 'Failed to save package');
      }
    } catch (err) {
      alert('Failed to save package');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePackage = async (id: string) => {
    if (!confirm('Delete this audio setup? This cannot be undone.')) return;
    try {
      // For free-tier simplicity, we mark unpublished instead of hard delete
      const res = await fetch('/api/packages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, published: false }),
      });
      const data = await res.json();
      if (data.success) {
        setPackages(packages.filter((p) => p.id !== id));
      }
    } catch (err) {
      alert('Failed to delete package');
    }
  };

  const CAT_ICONS: Record<BookingCategory, any> = {
    dj: Music2,
    instrument: Music2,
    custom: Layers,
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-[#1e2330]">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Music2 className="w-6 h-6 text-amber-400" />
            <span>Audio Setups</span>
          </h2>
          <span className="text-xs text-slate-400">Manage DJ, Band & Custom audio packages</span>
        </div>

        <button
          onClick={() => {
            setNewPkg({ name: '', category: 'dj', basePrice: '10000', tagline: '', description: '', items: [{ name: 'Top speaker', quantity: 2, unit: 'unit' }] });
            setNewPackageModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 cursor-pointer active:scale-95"
        >
          <Plus className="w-4 h-4" /> New Setup
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
          <input
            type="text"
            placeholder="Search setups..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#10131d] border border-[#232838] rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[['all', 'All'], ['dj', 'DJ'], ['instrument', 'Band'], ['custom', 'Custom'] as const].map(([cat, label]) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat as 'all' | BookingCategory)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                categoryFilter === cat ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            ['all', 'All'],
            ['published', 'Live'],
            ['hidden', 'Hidden'],
          ].map(([status, label]) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === status ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-end gap-2">
          <span className="text-xs text-slate-400 font-mono mr-2">{packages.length} setups</span>
          <span className="text-xs text-slate-400 font-mono">{filteredPackages.length} showing</span>
        </div>
      </div>

      {/* Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full py-20 text-center text-slate-400 text-sm">Loading audio setups...</div>
        ) : filteredPackages.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400 text-sm rounded-2xl bg-[#0c0f17] border border-[#1e2536]">
            No audio setups found matching your filters.
          </div>
        ) : (
          filteredPackages.map((pkg) => (
            <div key={pkg.id} className="p-5 rounded-2xl bg-[#0e121b] border border-[#1e2536] hover:border-amber-500/40 transition-all shadow-xl flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-[#161b26] border border-white/5">
                      <span className="w-5 h-5 text-amber-400">
                        {CAT_ICONS[pkg.category as keyof typeof CAT_ICONS]}
                      </span>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      pkg.published ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                    }`}>
                      {pkg.published ? 'Live' : 'Hidden'}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setEditingPkg(pkg); setNewPackageModalOpen(true); }}
                      className="w-8 h-8 rounded-xl bg-[#181f2f] hover:bg-[#232c42] text-slate-300 flex items-center justify-center cursor-pointer transition-colors"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeletePackage(pkg.id)}
                      className="w-8 h-8 rounded-xl bg-[#181f2f] hover:bg-[#232c42] text-rose-400 flex items-center justify-center cursor-pointer transition-colors"
                      title="Hide Setup"
                    >
                      <EyeOff className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-white">{pkg.name}</h3>
                  <span className="text-xs font-semibold text-amber-300 block">
                    {pkg.category.replace('_', ' ')}
                  </span>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{pkg.tagline || pkg.description || ''}</p>
                </div>

                <div className="p-3 rounded-xl bg-[#131722] border border-white/5 text-center font-mono space-y-1">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block font-semibold">Base Price</span>
                    <span className="text-sm font-extrabold text-white">
                      {pkg.basePrice !== null ? formatINR(pkg.basePrice) : 'Contact'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block font-semibold">Sort Order</span>
                    <span className="text-sm font-bold text-white">{pkg.order}</span>
                  </div>
                </div>

                <div className="flex gap-2 text-xs">
                  {(pkg.items || []).slice(0, 3).map((item: any, idx: number) => (
                    <span key={idx} className="px-2 py-1 rounded bg-[#161b26] border border-white/10 text-slate-300">
                      {item.quantity}× {item.name}
                    </span>
                  ))}
                  {(pkg.items || []).length > 3 && (
                    <span className="px-2 py-1 rounded bg-[#161b26] border border-white/10 text-slate-500">
                      +{(pkg.items || []).length - 3} more
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-2">
                <button
                  onClick={() => { setEditingPkg(pkg); setNewPackageModalOpen(true); }}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs text-center cursor-pointer active:scale-95"
                >
                  Edit Setup
                </button>
                <button
                  onClick={() => handleDeletePackage(pkg.id)}
                  className="flex-1 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 text-xs font-bold text-center border border-rose-500/30 cursor-pointer active:scale-95"
                >
                  Hide
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* New / Edit Package Modal */}
      <Modal isOpen={newPackageModalOpen} onClose={() => setNewPackageModalOpen(false)} title={editingPkg ? 'Edit Audio Setup' : 'New Audio Setup'}>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Setup Name</label>
            <input
              value={newPkg.name}
              onChange={(e) => setNewPkg({ ...newPkg, name: e.target.value })}
              placeholder="e.g. Honey Comb Plus"
              className="w-full px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Category</label>
              <select
                value={newPkg.category}
                onChange={(e) => setNewPkg({ ...newPkg, category: e.target.value as BookingCategory })}
                className="w-full px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
              >
                {['dj', 'instrument', 'custom'].map((cat) => (
                  <option key={cat} value={cat}>{cat.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Base Price (₹)</label>
              <input
                type="number"
                value={newPkg.basePrice}
                onChange={(e) => setNewPkg({ ...newPkg, basePrice: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Tagline</label>
            <input
              value={newPkg.tagline}
              onChange={(e) => setNewPkg({ ...newPkg, tagline: e.target.value })}
              placeholder="Catchy one-line description"
              className="w-full px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Description</label>
            <textarea
              rows={2}
              value={newPkg.description}
              onChange={(e) => setNewPkg({ ...newPkg, description: e.target.value })}
              placeholder="Describe what's included in this setup"
              className="w-full px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Equipment Items</label>
            <div className="space-y-2">
              {newPkg.items.map((item, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    value={item.name}
                    onChange={(e) => {
                      const items = [...newPkg.items];
                      items[idx].name = e.target.value;
                      setNewPkg({ ...newPkg, items });
                    }}
                    className="flex-1 px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
                    placeholder="Item name"
                  />
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => {
                      const items = [...newPkg.items];
                      items[idx].quantity = Number(e.target.value) || 1;
                      setNewPkg({ ...newPkg, items });
                    }}
                    className="w-16 px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                  <input
                    value={item.unit}
                    onChange={(e) => {
                      const items = [...newPkg.items];
                      items[idx].unit = e.target.value;
                      setNewPkg({ ...newPkg, items });
                    }}
                    className="w-24 px-3 py-2 rounded-xl bg-[#171b26] border border-[#262c3e] text-white text-sm focus:outline-none focus:border-amber-500"
                    placeholder="unit"
                  />
                  <button
                    onClick={() => {
                      const items = [...newPkg.items];
                      items.splice(idx, 1);
                      setNewPkg({ ...newPkg, items });
                    }}
                    className="px-3 py-2 rounded-xl bg-[#181f2f] text-rose-400 hover:bg-[#232c42] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button
                onClick={() => {
                  setNewPkg({ ...newPkg, items: [...newPkg.items, { name: '', quantity: 1, unit: 'unit' }] });
                }}
                className="w-full py-2 rounded-xl border border-white/10 bg-[#171b26] text-xs font-bold text-slate-300 hover:text-white hover:border-white/30 cursor-pointer"
              >
                <Plus className="w-3 h-3 mr-1" /> Add Item
              </button>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={() => setNewPackageModalOpen(false)}
              className="flex-1 py-2.5 rounded-xl border border-white/10 bg-[#171b26] text-slate-300 font-bold text-xs uppercase tracking-wider hover:bg-white/10 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={() => handleSavePackage({ ...newPkg, priceLabel: formatINR(Number(newPkg.basePrice) || 0) })}
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 cursor-pointer disabled:opacity-60 active:scale-95"
            >
              {saving ? 'Saving...' : 'Save Setup'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
