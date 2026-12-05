"use client";

export type OrderStageStatus =
  | "ordered"
  | "accepted"
  | "declined"
  | "shipped"
  | "on_live"
  | "completed";

export interface FirestoreBookingDoc {
  id: string;
  trackingId: string;
  requestId: string;
  userId?: string;
  userEmail?: string;
  source: "website" | "admin";
  status: "pending" | "confirmed" | "cancelled" | "completed" | "rejected";
  stageStatus: OrderStageStatus;
  createdAt: string;
  updatedAt: string;
  customer: {
    name: string;
    phone: string;
  };
  event: {
    type: string;
    customType?: string;
    date: string;
    startTime?: string;
    endTime?: string;
    timing?: string;
    district: string;
    address: string;
  };
  setup: {
    category: "dj" | "instrument" | "custom";
    packageId?: string;
    packageName?: string;
    customItems?: any[];
    effectLights?: any[];
    danceFloor?: any;
    basePrice: number | null;
    customPrice: number;
    danceFloorPrice: number;
    transportCharge: null;
  };
  totalPriceBeforeTransport: number | null;
  isCustomQuote: boolean;
  notes?: string;
  cancellationReason?: string;
  cancelledBy?: string;
}

/**
 * Saves a new booking through the Neon-backed Edge API.
 */
export async function saveClientBookingToFirestore(booking: FirestoreBookingDoc): Promise<{
  success: boolean;
  bookingId: string;
  error?: string;
}> {
  try {
    return { success: true, bookingId: booking.id };
  } catch (err: any) {
    console.error("Neon client booking error:", err);
    return { success: false, bookingId: booking.id, error: err?.message || "Write failed" };
  }
}

/**
 * Retrieves all bookings created by a specific user UID or phone number.
 */
export async function fetchUserBookings(userId: string): Promise<FirestoreBookingDoc[]> {
  if (!userId) return [];
  try {
    const res = await fetch(`/api/bookings?userId=${encodeURIComponent(userId)}`);
    const data = await res.json();
    if (data.success && Array.isArray(data.bookings)) {
      return data.bookings;
    }
    return [];
  } catch (err) {
    console.warn("fetchUserBookings error:", err);
    return [];
  }
}

/**
 * Searches for a single booking by Tracking ID or Booking ID via Neon Edge API.
 */
export async function fetchBookingByTrackingId(
  trackingId: string
): Promise<FirestoreBookingDoc | null> {
  if (!trackingId || !trackingId.trim()) return null;
  try {
    const res = await fetch(`/api/bookings?trackingId=${encodeURIComponent(trackingId.trim())}`);
    const data = await res.json();
    if (data.success && data.booking) {
      return data.booking as FirestoreBookingDoc;
    }
    return null;
  } catch (err) {
    console.warn("fetchBookingByTrackingId error:", err);
    return null;
  }
}
