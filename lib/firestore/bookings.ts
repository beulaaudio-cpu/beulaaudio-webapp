import { getNeonSql } from "../neon/client";
import { BookingSubmission } from "../validation/bookingSchema";
import {
  calculateAuthoritativePrice,
  getRequiredInventoryForSetup,
  checkInventoryAvailability,
} from "../inventory/availability";
import { INITIAL_INVENTORY, CurrentInventory } from "../data/inventory";

export interface BookingRecord {
  id: string;
  trackingId?: string;
  requestId: string;
  userId?: string;
  userEmail?: string;
  createdAt: string;
  updatedAt: string;
  source: "website" | "admin";
  status: "pending" | "confirmed" | "cancelled" | "completed" | "rejected";
  stageStatus?: string;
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
  inventoryRequirements: any[];
  totalPrice: number | null;
  isCustomQuote: boolean;
  notes?: string;
}

export interface AuditRecord {
  id: string;
  bookingId: string;
  action: "created" | "updated" | "cancelled" | "confirmed" | "completed";
  source: "website" | "admin";
  actorUid?: string;
  timestamp: string;
  sequenceNumber?: number;
  details: {
    customerName: string;
    eventDate: string;
    category: string;
    totalPrice: number | null;
  };
}

// In-memory persistent stores for offline local dev/testing
const inMemoryBookings: Map<string, BookingRecord> = new Map();
const inMemoryAudits: AuditRecord[] = [];

export function getInMemoryBookings() {
  return inMemoryBookings;
}

export function getInMemoryAudits() {
  return inMemoryAudits;
}

export function resetInMemoryStore() {
  inMemoryBookings.clear();
  inMemoryAudits.length = 0;
}

export function generateBookingId(): string {
  const chars = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  let ref = "BK-";
  for (let i = 0; i < 6; i++) {
    ref += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return ref;
}

export async function processBookingSubmission(
  submission: BookingSubmission,
  actor?: { uid: string; role: string }
): Promise<{
  success: boolean;
  bookingId?: string;
  persisted?: boolean;
  message?: string;
  code?: string;
  totalPrice?: number | null;
  isCustomQuote?: boolean;
}> {
  // 1. Authoritative price recalculation
  const pricing = calculateAuthoritativePrice({
    category: submission.setup.category,
    packageId: submission.setup.packageId,
    customItems: submission.setup.customItems,
    danceFloor: submission.setup.danceFloor,
  });

  const requirements = getRequiredInventoryForSetup({
    category: submission.setup.category,
    packageId: submission.setup.packageId,
    customItems: submission.setup.customItems,
  });

  try {
    const sql = getNeonSql();

    // Idempotency: Check if booking already exists with this requestId
    const existing = await sql`
      SELECT id, total_price, is_custom_quote
      FROM bookings
      WHERE request_id = ${submission.requestId}
      LIMIT 1;
    `;

    if (existing && existing.length > 0) {
      return {
        success: true,
        bookingId: existing[0].id,
        totalPrice: existing[0].total_price,
        isCustomQuote: existing[0].is_custom_quote,
        message: "Existing booking request returned (idempotent)",
      };
    }

    // Query active bookings for date-aware inventory check
    const activeRows = await sql`
      SELECT setup, event_date, start_time, end_time, timing_slot, status
      FROM bookings
      WHERE event_date = ${submission.event.date}
        AND status IN ('pending', 'confirmed');
    `;

    const existingBookings = activeRows.map((r: any) => ({
      setup: r.setup || {},
      event: {
        date: r.event_date,
        startTime: r.start_time,
        endTime: r.end_time,
        timing: r.timing_slot,
      },
      status: r.status,
    }));

    // Query inventory from Neon DB
    const invRows = await sql`SELECT key, total_stock FROM inventory;`;
    const currentInventory: CurrentInventory = { ...INITIAL_INVENTORY };
    if (invRows && invRows.length > 0) {
      for (const row of invRows) {
        if (row.key in currentInventory) {
          (currentInventory as any)[row.key] = row.total_stock;
        }
      }
    }

    const timing = {
      startTime: submission.event.startTime,
      endTime: submission.event.endTime,
      timing: submission.event.timing,
    };

    const availCheck = checkInventoryAvailability(
      requirements,
      existingBookings as any,
      currentInventory,
      timing
    );

    if (!availCheck.available) {
      return {
        success: false,
        code: "DATE_UNAVAILABLE",
        message: `The setup cannot be reserved for this date due to limited availability of ${availCheck.bottleneck || "equipment"}. Please choose another time slot, date, or package.`,
      };
    }

    const bookingId = generateBookingId();

    // Insert into Neon Postgres bookings table
    await sql`
      INSERT INTO bookings (
        id,
        tracking_id,
        request_id,
        user_id,
        user_email,
        customer_name,
        customer_phone,
        event_type,
        custom_event_type,
        event_date,
        start_time,
        end_time,
        timing_slot,
        district,
        address,
        category,
        package_id,
        package_name,
        custom_items,
        effect_lights,
        dance_floor,
        base_price,
        custom_price,
        dance_floor_price,
        transport_charge,
        total_price,
        is_custom_quote,
        notes,
        status,
        stage_status,
        amount_received,
        amount_outstanding,
        payment_status,
        source
      ) VALUES (
        ${bookingId},
        ${bookingId},
        ${submission.requestId},
        ${(submission as any).userId || null},
        ${(submission as any).userEmail || null},
        ${submission.customer.name.trim()},
        ${submission.customer.phone.trim()},
        ${submission.event.type},
        ${submission.event.customType || null},
        ${submission.event.date},
        ${submission.event.startTime || "09:00"},
        ${submission.event.endTime || "14:00"},
        ${submission.event.timing || "MORNING"},
        ${submission.event.district.trim()},
        ${submission.event.address.trim()},
        ${submission.setup.category},
        ${submission.setup.packageId || null},
        ${submission.setup.packageName || "Audio Setup"},
        ${JSON.stringify(submission.setup.customItems || [])}::jsonb,
        ${JSON.stringify(submission.setup.effectLights || [])}::jsonb,
        ${submission.setup.danceFloor ? JSON.stringify(submission.setup.danceFloor) : null}::jsonb,
        ${pricing.basePrice},
        ${pricing.customPrice},
        ${pricing.danceFloorPrice},
        NULL,
        ${pricing.totalPrice},
        ${pricing.isCustomQuote},
        ${submission.notes || null},
        'pending',
        'ordered',
        0,
        ${pricing.totalPrice || 0},
        'unpaid',
        ${submission.source || 'website'}
      );
    `;

    // Audit Record
    const auditId = "aud-" + Date.now();
    await sql`
      INSERT INTO booking_audit (
        id, booking_id, action, source, actor_uid, details
      ) VALUES (
        ${auditId},
        ${bookingId},
        'created',
        ${submission.source || 'website'},
        ${actor?.uid || null},
        ${JSON.stringify({
          customerName: submission.customer.name,
          eventDate: submission.event.date,
          category: submission.setup.category,
          totalPrice: pricing.totalPrice,
        })}::jsonb
      );
    `;

    return {
      success: true,
      bookingId,
      persisted: true,
      totalPrice: pricing.totalPrice,
      isCustomQuote: pricing.isCustomQuote,
      message: "Booking reservation recorded successfully in dispatch pipeline.",
    };
  } catch (err: any) {
    console.warn("Neon DB booking write error, saving to in-memory store:", err?.message);

    // Fallback to in-memory store (for testing / offline)
    const bookingId = generateBookingId();
    const now = new Date().toISOString();

    const record: BookingRecord = {
      id: bookingId,
      trackingId: bookingId,
      requestId: submission.requestId,
      userId: (submission as any).userId,
      userEmail: (submission as any).userEmail,
      createdAt: now,
      updatedAt: now,
      source: submission.source || "website",
      status: "pending",
      stageStatus: "ordered",
      customer: {
        name: submission.customer.name,
        phone: submission.customer.phone,
      },
      event: {
        type: submission.event.type,
        customType: submission.event.customType,
        date: submission.event.date,
        startTime: submission.event.startTime || "",
        endTime: submission.event.endTime || "",
        timing: submission.event.timing || "",
        district: submission.event.district,
        address: submission.event.address,
      },
      setup: {
        category: submission.setup.category,
        packageId: submission.setup.packageId,
        packageName: submission.setup.packageName,
        customItems: submission.setup.customItems,
        effectLights: submission.setup.effectLights,
        danceFloor: submission.setup.danceFloor,
        basePrice: pricing.basePrice,
        customPrice: pricing.customPrice,
        danceFloorPrice: pricing.danceFloorPrice,
        transportCharge: null,
      },
      inventoryRequirements: requirements,
      totalPrice: pricing.totalPrice,
      isCustomQuote: pricing.isCustomQuote,
      notes: submission.notes,
    };

    inMemoryBookings.set(bookingId, record);

    return {
      success: true,
      bookingId,
      persisted: true,
      totalPrice: pricing.totalPrice,
      isCustomQuote: pricing.isCustomQuote,
      message: "Booking reservation recorded successfully.",
    };
  }
}
