'use client';

import React, { useState } from 'react';
import {
  Search,
  Plus,
  Filter,
  Eye,
  Truck,
  Layers,
  Calendar,
  Phone,
  MapPin,
  ChevronRight,
  ChevronLeft,
  X,
  IndianRupee,
  Check,
  CheckCircle2,
  Clock,
  Radio,
  Sparkles,
  LayoutGrid,
  List
} from 'lucide-react';
import clsx from 'clsx';
import { Booking, BookingStage } from '@/shared/types';
import { formatINR } from '@/lib/finance/money';
import { Badge } from '../common/Badge';
import { useAuth } from '@/lib/auth/provider';
import { AlarmButton } from '../alarm/AlarmButton';

interface OrdersViewProps {
  bookings: Booking[];
  onSelectBooking: (booking: Booking) => void;
  onOpenNewOrder: () => void;
  onAdvanceStage: (bookingId: string, nextStage: BookingStage) => void;
}

const STAGES: BookingStage[] = ['ordered', 'accepted', 'shipped', 'on_live', 'completed'];

const getNextStage = (current: BookingStage): BookingStage | null => {
  const idx = STAGES.indexOf(current);
  return idx >= 0 && idx < STAGES.length - 1 ? STAGES[idx + 1] : null;
};

const STAGE_ACTION_LABELS: Record<BookingStage, { next: string; color: string; icon: any }> = {
  ordered: { next: 'Accept Order', color: 'bg-blue-500 hover:bg-blue-400 text-white', icon: CheckCircle2 },
  accepted: { next: 'Load Truck', color: 'bg-amber-500 hover:bg-amber-400 text-black', icon: Truck },
  declined: { next: 'Re-open', color: 'bg-slate-700 text-white', icon: Clock },
  shipped: { next: 'Stage Live', color: 'bg-purple-500 hover:bg-purple-400 text-white', icon: Radio },
  on_live: { next: 'Complete Event', color: 'bg-emerald-500 hover:bg-emerald-400 text-black', icon: Sparkles },
  completed: { next: 'Done', color: 'bg-slate-800 text-slate-400', icon: Check },
};

export const OrdersView: React.FC<OrdersViewProps> = ({
  bookings,
  onSelectBooking,
  onOpenNewOrder,
  onAdvanceStage,
}) => {
  const { financeAccess } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  const filtered = bookings.filter((b) => {
    const matchesSearch =
      b.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customer.phone.includes(searchTerm) ||
      b.event.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.setup.packageName && b.setup.packageName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    const matchesStage = stageFilter === 'all' || b.stageStatus === stageFilter;

    return matchesSearch && matchesStatus && matchesStage;
  });

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-12">
      {/* Header and New Order button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-[#1e2330]">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Layers className="w-6 h-6 text-amber-400" />
            <span>Event Orders</span>
          </h2>
          <span className="text-xs text-slate-400">Total {bookings.length} orders recorded</span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Card / Table Switcher */}
          <div className="flex items-center bg-[#10131d] border border-[#232838] p-1 rounded-xl">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'cards' ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white'
              }`}
              title="Cards view"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline">Cards</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'table' ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white'
              }`}
              title="Table view"
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>

          <button
            onClick={onOpenNewOrder}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ New Order</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
          <input
            type="text"
            placeholder="Search customer, phone, location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#10131d] border border-[#232838] rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-2 bg-[#10131d] border border-[#232838] px-3 py-2.5 rounded-xl text-xs">
          <Filter className="w-4 h-4 text-slate-500" />
          <span className="text-slate-400 font-medium">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-transparent text-white focus:outline-none cursor-pointer flex-1"
          >
            <option value="all" className="bg-[#10131d]">All Statuses</option>
            <option value="pending" className="bg-[#10131d]">Pending</option>
            <option value="confirmed" className="bg-[#10131d]">Confirmed</option>
            <option value="completed" className="bg-[#10131d]">Completed</option>
            <option value="cancelled" className="bg-[#10131d]">Cancelled</option>
          </select>
        </div>

        <div className="flex items-center gap-2 bg-[#10131d] border border-[#232838] px-3 py-2.5 rounded-xl text-xs">
          <Truck className="w-4 h-4 text-slate-500" />
          <span className="text-slate-400 font-medium">Stage:</span>
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="bg-transparent text-white focus:outline-none cursor-pointer flex-1"
          >
            <option value="all" className="bg-[#10131d]">All Dispatch Stages</option>
            <option value="ordered" className="bg-[#10131d]">1. Ordered</option>
            <option value="accepted" className="bg-[#10131d]">2. Accepted</option>
            <option value="shipped" className="bg-[#10131d]">3. In Truck</option>
            <option value="on_live" className="bg-[#10131d]">4. On Live</option>
            <option value="completed" className="bg-[#10131d]">5. Completed</option>
          </select>
        </div>
      </div>

      {/* Cards View (Default - Easy touch targets & direct actions) */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-400 text-sm rounded-2xl bg-[#0c0f17] border border-[#1e2536]">
              No matching orders found.
            </div>
          ) : (
            filtered.map((b) => {
              const billed =
                (b.setup.basePrice || 0) +
                (b.setup.customPrice || 0) +
                (b.setup.danceFloorPrice || 0) +
                (b.setup.transportCharge || 0);

              const received = b.amountReceived || 0;
              const pendingAmount = Math.max(0, billed - received);
              const nextStage = getNextStage(b.stageStatus);
              const nextAction = STAGE_ACTION_LABELS[b.stageStatus] || STAGE_ACTION_LABELS.ordered;
              const ActionIcon = nextAction.icon;
              const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.event.address} ${b.event.district}`)}`;

              return (
                <div
                  key={b.id}
                  onClick={() => onSelectBooking(b)}
                  className="p-5 rounded-2xl bg-[#0e121b] border border-[#1e2536] hover:border-amber-500/40 transition-all cursor-pointer flex flex-col justify-between space-y-4 shadow-xl"
                >
                  <div className="space-y-3">
                    {/* Header: ID, Date & Badge */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-amber-400 text-xs font-mono">{b.id}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-slate-400 uppercase font-mono">
                          {b.source}
                        </span>
                      </div>
                      <Badge status={b.stageStatus} />
                    </div>

                    {/* Customer Name */}
                    <div>
                      <h3 className="text-base font-extrabold text-white truncate">
                        {b.customer.name}
                      </h3>
                      <span className="text-xs font-semibold text-amber-300 block">
                        {b.setup.packageName || 'Audio Setup'} · <span className="capitalize text-slate-400">{b.event.type.replace('_', ' ')}</span>
                      </span>
                    </div>

                    {/* Direct Call & Navigation 1-Tap Buttons */}
                    <div className="grid grid-cols-2 gap-2" onClick={(e) => e.stopPropagation()}>
                      <a
                        href={`tel:${b.customer.phone}`}
                        className="py-2.5 px-3 rounded-xl bg-[#171d2b] hover:bg-[#20293d] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-white/5"
                        title="Call Customer"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="truncate">{b.customer.phone}</span>
                      </a>

                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 px-3 rounded-xl bg-[#171d2b] hover:bg-[#20293d] text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-white/5"
                        title="Google Maps"
                      >
                        <MapPin className="w-3.5 h-3.5 text-amber-400" />
                        <span>Venue Map</span>
                      </a>
                    </div>

                    {/* Date and Address text */}
                    <div className="text-xs text-slate-400 space-y-1">
                      <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
                        <Calendar className="w-3.5 h-3.5 text-amber-400" />
                        <span>{b.event.date} {b.event.startTime ? `(${b.event.startTime})` : ''}</span>
                      </div>
                      <p className="line-clamp-1 text-[11px] text-slate-400">
                        {b.event.district} — {b.event.address}
                      </p>
                    </div>

                    {/* Financial summary bar */}
                    <div className="p-3 rounded-xl bg-[#131722] border border-white/5 flex items-center justify-between text-xs font-mono">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase block font-semibold">Billed</span>
                        <span className="text-sm font-bold text-white">{formatINR(billed)}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 uppercase block font-semibold">
                          {pendingAmount > 0 ? 'Pending Due' : 'Paid in Full'}
                        </span>
                        <span className={`text-sm font-bold ${pendingAmount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                          {pendingAmount > 0 ? formatINR(pendingAmount) : 'Paid'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 1-Tap Stage Advancement Button on Card */}
                  <div className="pt-2 border-t border-white/5 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    {nextStage ? (
                      <button
                        onClick={() => onAdvanceStage(b.id, nextStage)}
                        className={`flex-1 py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer shadow-md ${nextAction.color}`}
                      >
                        <ActionIcon className="w-4 h-4" />
                        <span>Next: {nextAction.next}</span>
                      </button>
                    ) : (
                      <div className="flex-1 py-2 text-center text-xs font-bold text-emerald-400 flex items-center justify-center gap-1 bg-emerald-500/10 rounded-xl">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Event Completed</span>
                      </div>
                    )}

                    <div onClick={(e) => e.stopPropagation()}>
                      <AlarmButton booking={b} compact />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Table View (for detailed multi-row comparison) */}
      {viewMode === 'table' && (
        <div className="bg-[#10131d] border border-[#202535] rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-mono">
              <thead>
                <tr className="bg-[#141824] border-b border-[#202535] text-slate-400 uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Booking</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Date & Venue</th>
                  <th className="py-3.5 px-4">Setup</th>
                  <th className="py-3.5 px-4">Stage</th>
                  <th className="py-3.5 px-4">Payment</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1c2130] text-slate-200">
                {filtered.map((b) => {
                  const billed =
                    (b.setup.basePrice || 0) +
                    (b.setup.customPrice || 0) +
                    (b.setup.danceFloorPrice || 0) +
                    (b.setup.transportCharge || 0);
                  const received = b.amountReceived || 0;
                  const nextStage = getNextStage(b.stageStatus);

                  return (
                    <tr
                      key={b.id}
                      onClick={() => onSelectBooking(b)}
                      className="hover:bg-[#151926] cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4 font-bold text-amber-400">
                        {b.id}
                      </td>
                      <td className="py-3.5 px-4 font-sans">
                        <div className="font-bold text-white">{b.customer.name}</div>
                        <div className="text-[11px] text-slate-400">{b.customer.phone}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-amber-300">{b.event.date}</div>
                        <div className="text-[11px] text-slate-400 font-sans">{b.event.district}</div>
                      </td>
                      <td className="py-3.5 px-4 font-sans">
                        <div className="font-medium text-slate-200">{b.setup.packageName || 'Custom'}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge status={b.stageStatus} />
                      </td>
                      <td className="py-3.5 px-4 font-bold text-emerald-400">
                        {formatINR(received)} / {formatINR(billed)}
                      </td>
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        {nextStage ? (
                          <button
                            onClick={() => onAdvanceStage(b.id, nextStage)}
                            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-[11px] font-bold cursor-pointer"
                          >
                            Advance
                          </button>
                        ) : (
                          <span className="text-emerald-400 font-bold text-xs">Done</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
