'use client';

import React, { useState, useEffect } from 'react';
import { User, Search, Phone, MapPin } from 'lucide-react';

export function CustomersView() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        const res = await fetch('/api/bookings');
        const data = await res.json();
        if (data.success && Array.isArray(data.bookings)) {
          // Extract unique customers from bookings
          const customerMap = new Map();
          data.bookings.forEach((b: any) => {
            const phone = b.customer?.phone || '';
            if (phone && !customerMap.has(phone)) {
              customerMap.set(phone, {
                name: b.customer?.name || 'Unknown',
                phone,
                district: b.event?.district || '',
                totalBookings: 0,
                lastBooking: b.event?.date || '',
              });
            } else if (phone) {
              const c = customerMap.get(phone);
              c.totalBookings++;
              if (b.event?.date > c.lastBooking) c.lastBooking = b.event.date;
            }
          });
          setCustomers(Array.from(customerMap.values()));
        }
      } catch (err) {
        console.error('Failed to load customers:', err);
      } finally {
        setLoading(false);
      }
    };
    loadCustomers();
  }, []);

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-[#1e2330]">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <User className="w-6 h-6 text-amber-400" />
            <span>Customer List</span>
          </h2>
          <span className="text-xs text-slate-400">All clients who have booked Beula Audio</span>
        </div>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
        <input
          type="text"
          placeholder="Search by customer name or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[#10131d] border border-[#232838] rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
        />
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-sm">Loading customers...</div>
      ) : (
        <div className="bg-[#0c0f17] border border-[#1e2536] rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="bg-[#141824] border-b border-[#202535] text-slate-400 uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Phone</th>
                  <th className="py-3.5 px-4">District</th>
                  <th className="py-3.5 px-4">Bookings</th>
                  <th className="py-3.5 px-4">Last Event</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1c2130]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">No customers found.</td>
                  </tr>
                ) : (
                  filtered.map((c) => (
                    <tr key={c.phone} className="hover:bg-[#151926] transition-colors">
                      <td className="py-3.5 px-4 font-bold text-white">{c.name}</td>
                      <td className="py-3.5 px-4">
                        <a href={`tel:${c.phone}`} className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {c.phone}
                        </a>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300 capitalize">{c.district}</td>
                      <td className="py-3.5 px-4 text-amber-300 font-bold">{c.totalBookings}</td>
                      <td className="py-3.5 px-4 text-slate-400 font-mono">{c.lastBooking}</td>
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.district)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-[#171b26] hover:bg-[#232c42] text-amber-400 text-[10px] font-bold border border-white/5 flex items-center gap-1 cursor-pointer"
                        >
                          <MapPin className="w-3 h-3" />
                          Map
                        </a>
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
