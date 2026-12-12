'use client';

import React, { useState } from 'react';
import { BellRing, BellOff } from 'lucide-react';
import clsx from 'clsx';
import { Booking } from '@/shared/types';
import { useAuth } from '@/lib/auth/provider';
import { clearBookingAlarm, enableNotifications, getAlarmTime, getEventStart, setBookingAlarm, unlockAudio } from '@/lib/alarm';

/** "Set alarm" toggle. Rings 1 hour before the event starts on the event day. */
export const AlarmButton: React.FC<{ booking: Booking; compact?: boolean }> = ({ booking, compact }) => {
  const { adminUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  const on = !!booking.alarm?.enabled && !booking.alarm.stoppedAt;
  const done = !!booking.alarm?.enabled && !!booking.alarm.stoppedAt;
  const at = getAlarmTime(booking);

  const toggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setHint(null);
    if (on) {
      setBusy(true);
      try {
        await clearBookingAlarm(booking);
      } finally {
        setBusy(false);
      }
      return;
    }
    if (!getEventStart(booking)) {
      setHint('Add an event start time first');
      return;
    }
    unlockAudio(); // user gesture: lets the alarm make sound later
    setBusy(true);
    try {
      await enableNotifications();
      await setBookingAlarm(booking, adminUser?.email || 'admin');
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="inline-flex flex-col items-start">
      <button
        onClick={toggle}
        disabled={busy}
        title={on && at ? `Rings at ${at.toLocaleString()}` : 'Set alarm 1 hour before the event'}
        className={clsx(
          'inline-flex items-center gap-1.5 rounded-lg border font-semibold transition-colors cursor-pointer disabled:opacity-60',
          compact ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs',
          on
            ? 'bg-amber-500 text-black border-amber-400'
            : done
            ? 'bg-slate-800 text-slate-400 border-slate-700'
            : 'bg-[#141824] text-slate-200 border-[#2a3145] hover:border-amber-500/60'
        )}
      >
        {on ? <BellRing className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
        {on ? 'Alarm on' : done ? 'Alarm done' : 'Set alarm'}
      </button>
      {hint && <span className="text-[10px] text-rose-400 mt-1">{hint}</span>}
    </span>
  );
};
