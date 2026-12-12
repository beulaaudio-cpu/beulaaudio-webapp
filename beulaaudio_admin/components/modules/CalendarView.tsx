'use client';

import React, { useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, MapPin, Layers } from 'lucide-react';
import clsx from 'clsx';
import { Booking } from '@/shared/types';
import { Badge } from '../common/Badge';
import { formatINR } from '@/lib/finance/money';

interface CalendarViewProps {
  bookings: Booking[];
  onSelectBooking: (booking: Booking) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  bookings,
  onSelectBooking,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDayString, setSelectedDayString] = useState(
    new Date().toISOString().split('T')[0]
  );

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleString('default', { month: 'long' });

  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Group active bookings by date
  const bookingsByDate: Record<string, Booking[]> = {};
  bookings.forEach((b) => {
    if (b.status !== 'cancelled' && b.status !== 'rejected') {
      const d = b.event.date;
      if (!bookingsByDate[d]) bookingsByDate[d] = [];
      bookingsByDate[d].push(b);
    }
  });

  const selectedDayBookings = bookingsByDate[selectedDayString] || [];

  return (
    <div className="space-y-6 font-mono text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-[#1e2330]">
        <div>
          <h2 className="text-xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-amber-400" />
            <span>Event Calendar</span>
          </h2>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center gap-2 bg-[#10131d] border border-[#232838] p-1 rounded-lg">
          <button
            onClick={prevMonth}
            className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-3 font-bold text-white uppercase">
            {monthName} {year}
          </span>
          <button
            onClick={nextMonth}
            className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid (2 cols) */}
        <div className="lg:col-span-2 bg-[#10131d] border border-[#202535] rounded-xl p-4 sm:p-5 shadow-xl">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 text-center font-bold text-slate-400 text-[11px] mb-2 pb-2 border-b border-[#1e2330]">
            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>

          {/* Month Days */}
          <div className="grid grid-cols-7 gap-1.5">
            {/* Empty slots before first day */}
            {Array.from({ length: firstDayIndex }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-16 sm:h-20 bg-[#090b10]/40 rounded-lg" />
            ))}

            {/* Days of month */}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const dayBookings = bookingsByDate[dateStr] || [];
              const isSelected = dateStr === selectedDayString;
              const isToday = dateStr === new Date().toISOString().split('T')[0];

              return (
                <div
                  key={dateStr}
                  onClick={() => setSelectedDayString(dateStr)}
                  className={clsx(
                    'h-16 sm:h-20 p-1.5 rounded-lg border cursor-pointer transition-all flex flex-col justify-between text-left relative overflow-hidden',
                    isSelected
                      ? 'border-amber-500 bg-amber-500/10 shadow-md'
                      : 'border-[#1e2330] bg-[#121520] hover:border-slate-600 hover:bg-[#161a27]'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={clsx(
                        'text-xs font-bold font-mono px-1 rounded',
                        isToday ? 'bg-amber-500 text-black' : isSelected ? 'text-amber-300' : 'text-slate-300'
                      )}
                    >
                      {dayNum}
                    </span>
                    {dayBookings.length > 0 && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    )}
                  </div>

                  {dayBookings.length > 0 && (
                    <div className="space-y-0.5 mt-1">
                      <div className="text-[10px] text-amber-400 font-bold truncate">
                        {dayBookings.length} Event{dayBookings.length > 1 ? 's' : ''}
                      </div>
                      <div className="text-[9px] text-slate-400 truncate hidden sm:block">
                        {dayBookings[0].event.district}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Day Detail Sidebar (1 col) */}
        <div className="bg-[#10131d] border border-[#202535] rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#1e2330]">
            <div>
              <span className="text-[10px] text-slate-500 uppercase">SELECTED DATE</span>
              <div className="text-sm font-bold text-white mt-0.5">{selectedDayString}</div>
            </div>
            <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-amber-400 font-bold">
              {selectedDayBookings.length} Event{selectedDayBookings.length !== 1 ? 's' : ''}
            </span>
          </div>

          {selectedDayBookings.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 font-mono">
              No concerts booked on this date.
              <br />
              All warehouse equipment available.
            </div>
          ) : (
            <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
              {selectedDayBookings.map((b) => (
                <div
                  key={b.id}
                  onClick={() => onSelectBooking(b)}
                  className="p-3 bg-[#151926] border border-[#242b3d] hover:border-amber-500 rounded-xl space-y-2 cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-400">{b.id}</span>
                    <Badge
                      variant={
                        b.stageStatus === 'completed'
                          ? 'emerald'
                          : b.stageStatus === 'on_live'
                          ? 'rose'
                          : 'blue'
                      }
                    >
                      {b.stageStatus.replace('_', ' ')}
                    </Badge>
                  </div>

                  <div>
                    <div className="font-bold text-white">{b.customer.name}</div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-amber-400" />
                      <span className="truncate">{b.event.district}</span>
                    </div>
                  </div>

                  <div className="p-2 bg-slate-900 rounded text-[11px] flex items-center justify-between text-slate-300">
                    <span className="truncate">{b.setup.packageName || 'Custom Audio'}</span>
                    <span className="text-white font-bold">{formatINR(b.totalBilled || 0)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
