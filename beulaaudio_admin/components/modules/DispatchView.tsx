'use client';

import React from 'react';
import { Truck, CheckCircle2, MapPin, Calendar, Phone, ArrowRight, Clock, AlertCircle } from 'lucide-react';
import { Booking, BookingStage } from '@/shared/types';
import { Badge } from '../common/Badge';

interface DispatchViewProps {
  bookings: Booking[];
  onSelectBooking: (booking: Booking) => void;
  onAdvanceStage: (bookingId: string, nextStage: BookingStage) => void;
}

export const DispatchView: React.FC<DispatchViewProps> = ({
  bookings,
  onSelectBooking,
  onAdvanceStage,
}) => {
  const today = new Date().toISOString().split('T')[0];
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = tomorrowDate.toISOString().split('T')[0];

  const activeBookings = bookings.filter(
    (b) => b.status !== 'cancelled' && b.status !== 'rejected'
  );

  const todayEvents = activeBookings.filter((b) => b.event.date === today);
  const tomorrowEvents = activeBookings.filter((b) => b.event.date === tomorrow);
  const upcomingEvents = activeBookings
    .filter((b) => b.event.date > tomorrow)
    .sort((a, b) => a.event.date.localeCompare(b.event.date));

  const stages: { id: BookingStage; label: string }[] = [
    { id: 'ordered', label: '1. Ordered' },
    { id: 'accepted', label: '2. Accepted' },
    { id: 'shipped', label: '3. Shipped / In Transit' },
    { id: 'on_live', label: '4. On Live' },
    { id: 'completed', label: '5. Completed' },
  ];

  const renderEventCard = (b: Booking) => {
    const currentIdx = stages.findIndex((s) => s.id === b.stageStatus);

    return (
      <div
        key={b.id}
        onClick={() => onSelectBooking(b)}
        className="p-4 bg-[#11141e] border border-[#232838] hover:border-slate-600 rounded-xl space-y-3 cursor-pointer transition-colors group font-mono text-xs"
      >
        {/* Top Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-amber-400 text-sm">{b.id}</span>
            <Badge
              variant={
                b.stageStatus === 'completed'
                  ? 'emerald'
                  : b.stageStatus === 'on_live'
                  ? 'rose'
                  : b.stageStatus === 'shipped'
                  ? 'amber'
                  : 'blue'
              }
            >
              {b.stageStatus.replace('_', ' ')}
            </Badge>
          </div>
          <span className="text-slate-400 text-[11px]">{b.event.date}</span>
        </div>

        {/* Customer & Location */}
        <div>
          <div className="font-bold text-white text-base group-hover:text-amber-400 transition-colors">
            {b.customer.name}
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2" onClick={(e) => e.stopPropagation()}>
            <a
              href={`tel:${b.customer.phone}`}
              className="py-2 px-2.5 rounded-lg bg-[#181f2f] hover:bg-[#222c42] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-white/5"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span className="truncate">{b.customer.phone}</span>
            </a>

            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.event.address} ${b.event.district}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 px-2.5 rounded-lg bg-[#181f2f] hover:bg-[#222c42] text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-white/5"
            >
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>Map Route</span>
            </a>
          </div>
          <div className="text-slate-400 text-xs mt-2 truncate">
            {b.event.district} — {b.event.address}
          </div>
        </div>

        {/* Setup Info */}
        <div className="p-2 bg-slate-900/80 rounded border border-slate-800 flex justify-between items-center text-[11px]">
          <span className="text-slate-300 truncate">{b.setup.packageName || 'Custom Setup'}</span>
          <span className="text-amber-400 font-bold shrink-0">{b.event.timing || 'Standard Timing'}</span>
        </div>

        {/* Stage Controller Buttons */}
        <div className="pt-2 border-t border-[#1e2330] flex items-center justify-between gap-1">
          <span className="text-[10px] text-slate-500 uppercase">Set Stage:</span>
          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            {b.stageStatus === 'ordered' && (
              <button
                onClick={() => onAdvanceStage(b.id, 'accepted')}
                className="px-2.5 py-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 rounded font-semibold text-[11px] transition-colors"
              >
                ACCEPT
              </button>
            )}
            {b.stageStatus === 'accepted' && (
              <button
                onClick={() => onAdvanceStage(b.id, 'shipped')}
                className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 rounded font-semibold text-[11px] transition-colors"
              >
                SHIP TRUCK
              </button>
            )}
            {b.stageStatus === 'shipped' && (
              <button
                onClick={() => onAdvanceStage(b.id, 'on_live')}
                className="px-2.5 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 rounded font-semibold text-[11px] transition-colors animate-pulse"
              >
                GO LIVE
              </button>
            )}
            {b.stageStatus === 'on_live' && (
              <button
                onClick={() => onAdvanceStage(b.id, 'completed')}
                className="px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 rounded font-semibold text-[11px] transition-colors"
              >
                COMPLETE
              </button>
            )}
            {b.stageStatus === 'completed' && (
              <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Done
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 font-mono">
      {/* Header */}
      <div className="pb-3 border-b border-[#1e2330]">
        <h2 className="text-xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
          <Truck className="w-5 h-5 text-amber-400" />
          <span>Dispatch</span>
        </h2>
      </div>

      {/* Group 1: Today */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 pb-1 border-b border-[#232838]">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            TODAY'S CONCERTS ({today}) — {todayEvents.length} Active
          </h3>
        </div>

        {todayEvents.length === 0 ? (
          <div className="p-6 bg-[#0e1118] border border-[#222736] rounded-xl text-center text-xs text-slate-500">
            No active stage setups scheduled for today.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {todayEvents.map(renderEventCard)}
          </div>
        )}
      </div>

      {/* Group 2: Tomorrow */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 pb-1 border-b border-[#232838]">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            TOMORROW'S EVENTS ({tomorrow}) — {tomorrowEvents.length} Scheduled
          </h3>
        </div>

        {tomorrowEvents.length === 0 ? (
          <div className="p-6 bg-[#0e1118] border border-[#222736] rounded-xl text-center text-xs text-slate-500">
            No events scheduled for tomorrow.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tomorrowEvents.map(renderEventCard)}
          </div>
        )}
      </div>

      {/* Group 3: Upcoming */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 pb-1 border-b border-[#232838]">
          <span className="w-2 h-2 rounded-full bg-blue-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            UPCOMING CONCERTS — {upcomingEvents.length} Ahead
          </h3>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="p-6 bg-[#0e1118] border border-[#222736] rounded-xl text-center text-xs text-slate-500">
            No upcoming events beyond tomorrow.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {upcomingEvents.map(renderEventCard)}
          </div>
        )}
      </div>
    </div>
  );
};
