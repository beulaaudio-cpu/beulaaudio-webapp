'use client';

import React, { useEffect, useRef, useState } from 'react';
import { BellRing, Square } from 'lucide-react';
import { Booking } from '@/shared/types';
import { isAlarmRinging, showAlarmNotification, startRinging, stopBookingAlarm, stopRinging } from '@/lib/alarm';

/**
 * Watches every booking that has an alarm. When the event is today and the time is within the
 * lead window (1 hour by default) it rings, vibrates, shows a device notification and a full-screen
 * overlay. Stopping it writes `alarm.stoppedAt`, which silences every signed-in device.
 */
export const AlarmManager: React.FC<{ bookings: Booking[] }> = ({ bookings }) => {
  const [ringing, setRinging] = useState<Booking[]>([]);
  const notified = useRef<Set<string>>(new Set());
  const locallyStopped = useRef<Set<string>>(new Set());

  useEffect(() => {
    const check = () => {
      const active = bookings.filter((b) => !locallyStopped.current.has(b.id) && isAlarmRinging(b));
      setRinging((prev) => {
        const same = prev.length === active.length && prev.every((p, i) => p.id === active[i].id);
        return same ? prev : active;
      });
      active.forEach((b) => {
        if (!notified.current.has(b.id)) {
          notified.current.add(b.id);
          void showAlarmNotification(b);
        }
      });
    };
    check();
    const t = setInterval(check, 15_000);
    return () => clearInterval(t);
  }, [bookings]);

  useEffect(() => {
    if (ringing.length > 0) startRinging();
    else stopRinging();
    return () => stopRinging();
  }, [ringing.length]);

  if (ringing.length === 0) return null;

  const stop = async (b: Booking) => {
    locallyStopped.current.add(b.id);
    setRinging((r) => r.filter((x) => x.id !== b.id));
    try {
      await stopBookingAlarm(b);
    } catch (err) {
      console.error('Failed to stop alarm', err);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 no-print">
      <div className="w-full max-w-md space-y-3">
        {ringing.map((b) => (
          <div
            key={b.id}
            className="rounded-2xl border border-amber-400/60 bg-[#0d1017] p-6 text-center shadow-[0_0_60px_rgba(251,191,36,0.35)] animate-pulse"
          >
            <BellRing className="w-10 h-10 mx-auto text-amber-400 animate-bounce" />
            <div className="mt-3 text-lg font-bold text-white">{b.customer.name}</div>
            <div className="text-sm text-slate-300">
              {b.event.district} · {b.event.startTime || b.event.timing || 'today'}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">{b.id}</div>
            <button
              onClick={() => stop(b)}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold cursor-pointer"
            >
              <Square className="w-4 h-4 fill-current" />
              Stop alarm
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
