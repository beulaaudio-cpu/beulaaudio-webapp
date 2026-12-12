'use client';

import React, { useState } from 'react';
import {
  Calendar,
  Phone,
  MapPin,
  Plus,
  CreditCard,
  Receipt,
  Truck,
  Speaker,
  Volume2,
  Lightbulb,
  Radio,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Package,
  Layers,
  ArrowRight
} from 'lucide-react';
import { Booking, CurrentInventory, ExpenseRecord, IncomeRecord, WageRecord } from '@/shared/types';
import { formatINR } from '@/lib/finance/money';
import { generateFinancialSummary, getPresetDateRange, PeriodType } from '@/lib/finance/reports';
import { StatCard } from '../common/StatCard';
import { Badge } from '../common/Badge';
import { AlarmButton } from '../alarm/AlarmButton';

interface DashboardViewProps {
  bookings: Booking[];
  incomes: IncomeRecord[];
  expenses: ExpenseRecord[];
  wages: WageRecord[];
  inventory: CurrentInventory;
  onNavigate: (module: string) => void;
  onSelectBooking: (booking: Booking) => void;
  onOpenNewOrder: () => void;
  onOpenNewPayment: () => void;
  onOpenNewExpense: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  bookings,
  incomes,
  expenses,
  wages,
  inventory,
  onNavigate,
  onSelectBooking,
  onOpenNewOrder,
  onOpenNewPayment,
  onOpenNewExpense,
}) => {
  const [period, setPeriod] = useState<PeriodType>('this_month');

  // Stats calculation
  const dateRange = getPresetDateRange(period);
  const summary = generateFinancialSummary(
    bookings,
    incomes,
    expenses,
    wages,
    dateRange.startDate,
    dateRange.endDate,
    dateRange.label
  );

  const todayStr = new Date().toISOString().split('T')[0];
  const upcomingBookings = bookings
    .filter((b) => b.event.date >= todayStr && b.status !== 'cancelled' && b.status !== 'rejected')
    .sort((a, b) => a.event.date.localeCompare(b.event.date))
    .slice(0, 6);

  const pendingBookings = bookings.filter((b) => b.status === 'pending');

  // Key Sound & Light Gear for visual stock cards
  const gearItems = [
    { name: 'VRX Top Speakers', icon: <Speaker className="w-6 h-6 text-amber-400" />, count: inventory.vrxTop, max: 8 },
    { name: '18" Bass Speakers', icon: <Volume2 className="w-6 h-6 text-amber-400" />, count: inventory.bassSpeaker, max: 12 },
    { name: 'Sharpy Beam Lights', icon: <Lightbulb className="w-6 h-6 text-yellow-400" />, count: inventory.sharpy, max: 8 },
    { name: 'LED Parcan Wash', icon: <Sparkles className="w-6 h-6 text-blue-400" />, count: inventory.parcan, max: 20 },
    { name: 'Honey Comb Hex Rig', icon: <Radio className="w-6 h-6 text-purple-400" />, count: inventory.honeyComb, max: 2 },
    { name: 'Stage Monitors', icon: <Speaker className="w-6 h-6 text-emerald-400" />, count: inventory.monitor, max: 4 },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* 1. Quick Action Buttons - Large, tactile, 1-tap for any staff or driver */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          onClick={onOpenNewOrder}
          className="p-4 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 text-black font-bold flex items-center justify-between shadow-lg shadow-amber-500/20 hover:scale-[1.01] active:scale-[0.99] transition-transform cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-black/15 flex items-center justify-center">
              <Plus className="w-6 h-6 text-black" />
            </div>
            <div className="text-left">
              <span className="block text-sm font-extrabold uppercase tracking-wide">New Order</span>
              <span className="block text-xs font-medium text-black/80">Book DJ or Band</span>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 opacity-70" />
        </button>

        <button
          onClick={onOpenNewPayment}
          className="p-4 rounded-2xl bg-[#0f241a] border border-emerald-500/40 text-white font-bold flex items-center justify-between shadow-lg shadow-emerald-950/40 hover:bg-[#142e22] active:scale-[0.99] transition-all cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-emerald-400" />
            </div>
            <div className="text-left">
              <span className="block text-sm font-extrabold uppercase tracking-wide text-emerald-400">Receive Cash</span>
              <span className="block text-xs font-medium text-slate-400">Add Advance or Payment</span>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-emerald-400" />
        </button>

        <button
          onClick={onOpenNewExpense}
          className="p-4 rounded-2xl bg-[#251015] border border-rose-500/40 text-white font-bold flex items-center justify-between shadow-lg shadow-rose-950/40 hover:bg-[#30161b] active:scale-[0.99] transition-all cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 flex items-center justify-center">
              <Receipt className="w-6 h-6 text-rose-400" />
            </div>
            <div className="text-left">
              <span className="block text-sm font-extrabold uppercase tracking-wide text-rose-400">Add Expense</span>
              <span className="block text-xs font-medium text-slate-400">Diesel, Crew, Food</span>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-rose-400" />
        </button>
      </div>

      {/* 2. Key Numbers Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div 
          onClick={() => onNavigate('finance:income')}
          className="p-4 rounded-2xl bg-[#0e121b] border border-[#1e2536] hover:border-emerald-500/40 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            <span>Cash In</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-emerald-400 tracking-tight">
            {formatINR(summary.netCashReceived)}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            {dateRange.label}
          </span>
        </div>

        <div 
          onClick={() => onNavigate('finance:expenses')}
          className="p-4 rounded-2xl bg-[#0e121b] border border-[#1e2536] hover:border-rose-500/40 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            <span>Cash Out</span>
            <div className="w-7 h-7 rounded-lg bg-rose-500/10 flex items-center justify-center">
              <Receipt className="w-4 h-4 text-rose-400" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-rose-400 tracking-tight">
            {formatINR(summary.totalExpenses)}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Expenses & Wages
          </span>
        </div>

        <div 
          onClick={() => onNavigate('orders')}
          className="p-4 rounded-2xl bg-[#0e121b] border border-[#1e2536] hover:border-amber-500/40 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            <span>Upcoming Events</span>
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <Calendar className="w-4 h-4 text-amber-400" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-amber-300 tracking-tight">
            {upcomingBookings.length} Events
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Ready for setup
          </span>
        </div>

        <div 
          onClick={() => onNavigate('orders')}
          className="p-4 rounded-2xl bg-[#0e121b] border border-[#1e2536] hover:border-blue-500/40 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            <span>Pending Balance</span>
            <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Layers className="w-4 h-4 text-blue-400" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white tracking-tight">
            {formatINR(summary.outstandingReceivable)}
          </div>
          <span className="text-[11px] text-amber-400 font-medium mt-1 block">
            {pendingBookings.length} orders need review
          </span>
        </div>
      </div>

      {/* 3. Upcoming Events - Visual Action Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-white uppercase tracking-wider">
              Today & Upcoming Events
            </h3>
          </div>
          <button
            onClick={() => onNavigate('orders')}
            className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {upcomingBookings.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#0c0f17] border border-[#1a1f2c] text-center text-slate-400 text-sm">
            No upcoming events. Tap "+ New Order" to book an event.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {upcomingBookings.map((b) => {
              const isToday = b.event.date === todayStr;
              const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.event.address} ${b.event.district}`)}`;
              
              return (
                <div
                  key={b.id}
                  onClick={() => onSelectBooking(b)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isToday
                      ? 'bg-[#15120a] border-amber-500/60 shadow-lg shadow-amber-500/10'
                      : 'bg-[#0c0f17] border-[#1e2536] hover:border-slate-500/40'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Header: Date + Status */}
                    <div className="flex items-center justify-between">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono ${
                        isToday ? 'bg-amber-400 text-black animate-pulse' : 'bg-[#1a2130] text-amber-300'
                      }`}>
                        {isToday ? 'TODAY' : b.event.date}
                        {b.event.startTime ? ` · ${b.event.startTime}` : ''}
                      </span>
                      <Badge status={b.stageStatus} />
                    </div>

                    {/* Customer & Package */}
                    <div>
                      <h4 className="text-base font-extrabold text-white truncate">
                        {b.customer.name}
                      </h4>
                      <span className="text-xs font-semibold text-amber-400 block mt-0.5">
                        {b.setup.packageName || 'Audio Setup'}
                      </span>
                    </div>

                    {/* Direct Call & Navigation Buttons - 1 tap action for crew */}
                    <div className="flex items-center gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                      <a
                        href={`tel:${b.customer.phone}`}
                        className="flex-1 py-2 px-3 rounded-xl bg-[#1a2130] hover:bg-[#253047] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                        title="Call Customer"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{b.customer.phone}</span>
                      </a>

                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 px-3 rounded-xl bg-[#1a2130] hover:bg-[#253047] text-amber-400 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                        title="Open Venue in Google Maps"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Map</span>
                      </a>
                    </div>

                    {/* Venue text */}
                    <p className="text-xs text-slate-400 line-clamp-1">
                      {b.event.district} — {b.event.address}
                    </p>
                  </div>

                  {/* Footer: Amount & Alarm */}
                  <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                    <div onClick={(e) => e.stopPropagation()}>
                      <AlarmButton booking={b} compact />
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-slate-400 block text-[10px] uppercase font-semibold">Billed</span>
                      <span className="text-sm font-extrabold text-emerald-400">
                        {formatINR(b.totalBilled || 0)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Equipment In Stock - Clear Visual Cards for Gear Loading */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-white uppercase tracking-wider">
              Warehouse Gear Stock
            </h3>
          </div>
          <button
            onClick={() => onNavigate('inventory')}
            className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
          >
            <span>Manage All Gear</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {gearItems.map((item) => {
            const isLow = item.count <= 2;
            return (
              <div
                key={item.name}
                onClick={() => onNavigate('inventory')}
                className="p-3.5 rounded-2xl bg-[#0c0f17] border border-[#1e2536] hover:border-amber-400/50 cursor-pointer transition-colors text-center flex flex-col items-center justify-between space-y-2"
              >
                <div className="p-2.5 rounded-xl bg-[#161a26]">
                  {item.icon}
                </div>
                <div>
                  <span className="block text-xl font-extrabold text-white">
                    {item.count}
                  </span>
                  <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase mt-1 ${
                    isLow ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
                  }`}>
                    {isLow ? 'Low Stock' : 'In Stock'}
                  </span>
                </div>
                <span className="text-xs text-slate-300 font-medium line-clamp-1">
                  {item.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
