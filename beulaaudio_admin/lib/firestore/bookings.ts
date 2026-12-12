/**
 * Beula Audio — Bookings Service (Neon-backed Edge API)
 */

import { Booking, BookingStage } from '@/shared/types';

export async function fetchBookings(): Promise<Booking[]> {
  try {
    const res = await fetch('/api/bookings');
    const data = await res.json();
    if (data.success && Array.isArray(data.bookings)) return data.bookings;
    return [];
  } catch { return []; }
}

export function subscribeBookings(callback: (bookings: Booking[]) => void): () => void {
  fetchBookings().then((b) => callback(b));
  return () => {};
}

export function generateBookingId(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let ref = 'BK-';
  for (let i = 0; i < 6; i++) ref += chars.charAt(Math.floor(Math.random() * chars.length));
  return ref;
}

export async function updateBookingStage(bookingId: string, stageStatus: BookingStage): Promise<void> {
  try {
    await fetch('/api/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingId, stageStatus }),
    });
  } catch {}
}

export async function updateBookingPayment(bookingId: string, amountReceived: number, paymentStatus: string): Promise<void> {
  try {
    await fetch('/api/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingId, amountReceived, paymentStatus }),
    });
  } catch {}
}

export async function cancelBooking(bookingId: string, reason?: string): Promise<void> {
  try {
    await fetch('/api/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingId, status: 'cancelled', notes: reason }),
    });
  } catch {}
}

export async function updateBookingDetails(bookingId: string, updates: any): Promise<void> {
  try {
    await fetch('/api/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingId, ...updates }),
    });
  } catch {}
}

export async function updateBookingStatus(bookingId: string, status: string): Promise<void> {
  try {
    await fetch('/api/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingId, status }),
    });
  } catch {}
}

export async function createOfflineBooking(booking: Partial<Booking>): Promise<string | null> {
  try {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(booking),
    });
    const data = await res.json();
    return data.success ? data.bookingId : null;
  } catch { return null; }
}
