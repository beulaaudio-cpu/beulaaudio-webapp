import { Booking } from '@/shared/types';
import { updateBookingDetails } from '@/lib/firestore/bookings';

export const DEFAULT_LEAD_MINUTES = 60;
const RING_WINDOW_AFTER_START_MS = 4 * 60 * 60 * 1000;

/** Local-time start of the event, from startTime ("18:30") or the free-text timing ("6:30 PM"). */
export function getEventStart(b: Booking): Date | null {
  const date = b.event?.date;
  if (!date) return null;
  let hh: number | null = null;
  let mm = 0;

  const st = b.event.startTime?.match(/^(\d{1,2}):(\d{2})/);
  if (st) {
    hh = Number(st[1]);
    mm = Number(st[2]);
  } else if (b.event.timing) {
    const t = b.event.timing.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
    if (t) {
      hh = Number(t[1]);
      mm = Number(t[2] || 0);
      const mer = t[3]?.toLowerCase();
      if (mer === 'pm' && hh < 12) hh += 12;
      if (mer === 'am' && hh === 12) hh = 0;
    }
  }
  if (hh === null || hh > 23 || mm > 59) return null;
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0);
}

export function getAlarmTime(b: Booking): Date | null {
  const start = getEventStart(b);
  if (!start) return null;
  const lead = b.alarm?.leadMinutes ?? DEFAULT_LEAD_MINUTES;
  return new Date(start.getTime() - lead * 60_000);
}

/** True while the alarm should be ringing right now. */
export function isAlarmRinging(b: Booking, now = Date.now()): boolean {
  if (!b.alarm?.enabled || b.alarm.stoppedAt) return false;
  if (b.status === 'cancelled' || b.status === 'rejected') return false;
  const at = getAlarmTime(b);
  const start = getEventStart(b);
  if (!at || !start) return false;
  return now >= at.getTime() && now <= start.getTime() + RING_WINDOW_AFTER_START_MS;
}

export async function setBookingAlarm(b: Booking, actor: string, leadMinutes = DEFAULT_LEAD_MINUTES) {
  await updateBookingDetails(b.id, {
    alarm: { enabled: true, leadMinutes, setAt: new Date().toISOString(), setBy: actor, stoppedAt: null },
  });
}

export async function clearBookingAlarm(b: Booking) {
  await updateBookingDetails(b.id, {
    alarm: { enabled: false, leadMinutes: b.alarm?.leadMinutes ?? DEFAULT_LEAD_MINUTES, setAt: b.alarm?.setAt ?? new Date().toISOString(), stoppedAt: null },
  });
}

export async function stopBookingAlarm(b: Booking) {
  await updateBookingDetails(b.id, {
    alarm: { ...(b.alarm as NonNullable<Booking['alarm']>), stoppedAt: new Date().toISOString() },
  });
}

/* ---------------- sound ---------------- */

let ctx: AudioContext | null = null;
let timer: ReturnType<typeof setInterval> | null = null;

/** Call from a click handler so the browser lets the alarm make sound later. */
export function unlockAudio() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    /* audio unavailable */
  }
}

function beep(freq: number, start: number, dur: number) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'square';
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start);
  o.stop(ctx.currentTime + start + dur + 0.05);
}

export function startRinging() {
  unlockAudio();
  if (timer) return;
  const pattern = () => {
    beep(988, 0, 0.18);
    beep(988, 0.25, 0.18);
    beep(1319, 0.5, 0.3);
    if ('vibrate' in navigator) navigator.vibrate([200, 100, 200, 100, 400]);
  };
  pattern();
  timer = setInterval(pattern, 1400);
}

export function stopRinging() {
  if (timer) clearInterval(timer);
  timer = null;
  if ('vibrate' in navigator) navigator.vibrate(0);
}

/* ---------------- push notification (device) ---------------- */

export async function enableNotifications(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  const perm = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
  if (perm === 'granted' && 'serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('/sw.js');
    } catch {
      /* ignore */
    }
  }
  return perm;
}

export async function showAlarmNotification(b: Booking) {
  if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') return;
  const start = getEventStart(b);
  const body = `${b.customer.name} • ${b.event.district}${start ? ' • starts ' + start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}`;
  const opts: NotificationOptions & { vibrate?: number[]; renotify?: boolean } = {
    body,
    tag: `alarm-${b.id}`,
    requireInteraction: true,
    icon: '/BeulaAudio-BlackBG.jpg',
    vibrate: [300, 150, 300],
    renotify: true,
  };
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration('/sw.js') : undefined;
    if (reg) await reg.showNotification(`Event alarm · ${b.id}`, opts);
    else new Notification(`Event alarm · ${b.id}`, opts);
  } catch {
    /* ignore */
  }
}
