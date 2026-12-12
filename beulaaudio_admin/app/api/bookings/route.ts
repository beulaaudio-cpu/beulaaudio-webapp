import { NextRequest, NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon/client";
import { getSession, isStaff } from "@/lib/security/auth";
import { hasPermission, PERMISSIONS } from "@/lib/security/rbac";
import { SESSION_COOKIE_NAME } from "@/lib/security/session";
import { validateCsrfToken } from "@/lib/security/csrf";
import { apiLimiter, clientIp } from "@/lib/security/rateLimit";
import { recordAudit } from "@/lib/security/audit";
import { z } from "zod";
import { requireAuthWithCsrf } from "@/lib/auth/api-guard";

export const runtime = "edge";

const bookingUpdateSchema = z.object({
  bookingId: z.string().min(1),
  stageStatus: z.string().optional(),
  status: z.string().optional(),
  amountReceived: z.number().optional(),
  paymentStatus: z.string().optional(),
  overrideTotalInr: z.number().optional(),
  overrideReason: z.string().optional(),
  reason: z.string().optional(),
});

async function requireAuth(req: NextRequest) {
  const session = await getSession(req);
  if (!session || !isStaff(session)) {
    return { error: NextResponse.json({ success: false, message: "Authentication required", code: "UNAUTHENTICATED" }, { status: 401 }) };
  }
  return { session };
}

export async function GET(req: NextRequest) {
  try {
    const ip = clientIp(req.headers);
    const rate = apiLimiter.check(`${ip}:bookings`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const auth = await requireAuth(req);
    if ("error" in auth) return auth.error;

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const stage = searchParams.get("stage");

    const sql = getNeonSql();
    const rows: any[] = await sql`SELECT * FROM bookings ORDER BY created_at DESC`;

    let filtered = rows;
    if (status) filtered = filtered.filter((r) => r.status === status);
    if (stage) filtered = filtered.filter((r) => r.stage_status === stage);

    return NextResponse.json({ success: true, bookings: filtered.map((r: any) => ({
      id: r.id,
      trackingId: r.tracking_id || r.id,
      requestId: r.request_id,
      userId: r.user_id,
      userEmail: r.user_email,
      source: r.source || "website",
      status: r.status,
      stageStatus: r.stage_status || "ordered",
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      customer: { name: r.customer_name, phone: r.customer_phone },
      event: {
        type: r.event_type,
        customType: r.custom_event_type,
        date: r.event_date,
        startTime: r.start_time,
        endTime: r.end_time,
        timing: r.timing_slot,
        district: r.district,
        address: r.address,
      },
      setup: {
        category: r.category,
        packageId: r.package_id,
        packageName: r.package_name,
        customItems: r.custom_items || [],
        effectLights: r.effect_lights || [],
        danceFloor: r.dance_floor,
        basePrice: r.base_price,
        customPrice: r.custom_price || 0,
        danceFloorPrice: r.dance_floor_price || 0,
        transportCharge: r.transport_charge,
      },
      totalPriceBeforeTransport: r.total_price,
      isCustomQuote: r.is_custom_quote,
      notes: r.notes,
      amountReceived: r.amount_received || 0,
      amountOutstanding: r.amount_outstanding || 0,
      paymentStatus: r.payment_status,
    })) });
  } catch (err: any) {
    console.error("Admin bookings GET error:", err);
    return NextResponse.json({ success: false, bookings: [] }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req.headers);
    const rate = apiLimiter.check(`${ip}:bookings`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const auth = await requireAuth(req);
    if ("error" in auth) return auth.error;

    // --- RBAC: require orders.create permission ---
    if (!hasPermission(auth.session, PERMISSIONS.ordersCreate)) {
      return NextResponse.json(
        { success: false, code: "FORBIDDEN", message: "Insufficient permissions to create bookings." },
        { status: 403 }
      );
    }

    // CSRF validation
    if (!validateCsrfToken(req.method, req.headers, req.cookies)) {
      return NextResponse.json({ success: false, code: "CSRF_INVALID", message: "CSRF token missing" }, { status: 403 });
    }

    const body = await req.json();
    const sql = getNeonSql();

    // --- Server-authoritative price recomputation ---
    // Never trust client-supplied prices. Recompute from catalog + inventory.
    const packageId = body.setup?.packageId || null;
    let basePriceInr = 0;
    let transportIncluded = false;
    let packageName = "Audio Setup";

    if (packageId) {
      const [pkg] = await sql`
        SELECT base_price, price_label, name, transport_included
        FROM packages WHERE id = ${packageId} AND deleted_at IS NULL
        LIMIT 1;
      `;
      if (pkg) {
        basePriceInr = pkg.base_price ?? 0;
        packageName = pkg.name;
        transportIncluded = pkg.transport_included;
      }
    }

    // Compute subtotal from items (client sends items, server prices them from catalog)
    const items = Array.isArray(body.setup?.customItems) ? body.setup.customItems : [];
    let subtotalInr = basePriceInr;

    // Add custom item pricing from inventory
    for (const item of items) {
      if (item.itemId) {
        const [inv] = await sql`
          SELECT unit_price_inr FROM inventory_items WHERE id = ${item.itemId} AND active = TRUE
          LIMIT 1;
        `;
        if (inv) {
          subtotalInr += inv.unit_price_inr * (item.quantity || 1);
        }
      }
    }

    const transportInr = transportIncluded ? 0 : (body.setup?.transportCharge ?? 0);
    const discountInr = Math.min(body.setup?.discountInr ?? 0, subtotalInr + transportInr);
    const totalInr = Math.max(0, subtotalInr + transportInr - discountInr);

    const bookingId = "BK-" + Date.now().toString(36).slice(-6).toUpperCase();
    const now = new Date().toISOString();

    await sql`
      INSERT INTO bookings (
        id, tracking_id, request_id, user_id, user_email,
        customer_name, customer_phone, event_type, custom_event_type,
        event_date, start_time, end_time, timing_slot, district, address,
        category, package_id, package_name, custom_items, effect_lights,
        dance_floor, base_price, custom_price, dance_floor_price,
        transport_charge, total_price, is_custom_quote, notes,
        status, stage_status, amount_received, amount_outstanding,
        payment_status, source, created_at, updated_at
      ) VALUES (
        ${bookingId}, ${bookingId}, ${body.requestId || bookingId},
        ${body.userId || null}, ${body.userEmail || null},
        ${body.customer?.name || ""}, ${body.customer?.phone || ""},
        ${body.event?.type || ""}, ${body.event?.customType || null},
        ${body.event?.date || ""}, ${body.event?.startTime || "09:00"},
        ${body.event?.endTime || "14:00"}, ${body.event?.timingSlot || "MORNING"},
        ${body.event?.district || ""}, ${body.event?.address || ""},
        ${body.setup?.category || "custom"}, ${packageId},
        ${packageName},
        ${JSON.stringify(items)}::jsonb,
        ${JSON.stringify(body.setup?.effectLights || [])}::jsonb,
        ${body.setup?.danceFloor ? JSON.stringify(body.setup.danceFloor) : null}::jsonb,
        ${basePriceInr}, ${0}, ${0}, ${transportInr},
        ${totalInr}, ${body.isCustomQuote || false},
        ${body.notes || null},
        'pending', 'ordered', 0, ${totalInr},
        'unpaid', 'admin', ${now}, ${now}
      );
    `;

    // --- Audit log ---
    await recordAudit({
      actorUserId: auth.session.userId,
      actorEmail: auth.session.email,
      action: "booking.create",
      entityType: "booking",
      entityId: bookingId,
      after: { customerName: body.customer?.name, totalInr, eventDate: body.event?.date },
      ip: clientIp(req.headers),
    });

    return NextResponse.json({ success: true, bookingId, message: "Booking created successfully", totalInr }, { status: 201 });
  } catch (err: any) {
    console.error("Admin bookings POST error:", err);
    return NextResponse.json({ success: false, message: "Failed to create booking" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const ip = clientIp(req.headers);
    const rate = apiLimiter.check(`${ip}:bookings`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const auth = await requireAuth(req);
    if ("error" in auth) return auth.error;

    if (!validateCsrfToken(req.method, req.headers, req.cookies)) {
      return NextResponse.json({ success: false, code: "CSRF_INVALID", message: "CSRF token missing" }, { status: 403 });
    }

    const body = bookingUpdateSchema.parse(await req.json());
    const sql = getNeonSql();

    // --- Server-side guard: completed bookings are immutable ---
    const [existing] = await sql`
      SELECT status, stage FROM bookings WHERE id = ${body.bookingId} LIMIT 1;
    `;
    if (!existing) {
      return NextResponse.json({ success: false, code: "NOT_FOUND", message: "Booking not found." }, { status: 404 });
    }
    if (existing.status === "completed" || existing.stage === "completed") {
      return NextResponse.json(
        { success: false, code: "COMPLETED_IMMUTABLE", message: "Completed bookings cannot be cancelled or modified. Create a new order instead." },
        { status: 409 }
      );
    }

    // --- RBAC: require orders.edit permission ---
    const session = auth.session;
    if (!hasPermission(session, PERMISSIONS.ordersEdit)) {
      return NextResponse.json(
        { success: false, code: "FORBIDDEN", message: "Insufficient permissions to edit bookings." },
        { status: 403 }
      );
    }

    // --- Server-authoritative price override with audit ---
    const [existing2] = await sql`
      SELECT total_inr, package_id FROM bookings WHERE id = ${body.bookingId} LIMIT 1;
    `;
    const previousTotal = existing2[0]?.total_inr ?? 0;
    const previousPackageId = existing2[0]?.package_id;

    await sql`
      UPDATE bookings
      SET stage_status = COALESCE(${body.stageStatus}, stage_status),
          status = COALESCE(${body.status}, status),
          amount_received = COALESCE(${body.amountReceived}, amount_received),
          payment_status = COALESCE(${body.paymentStatus}, payment_status),
          total_inr = COALESCE(${body.overrideTotalInr}, total_inr),
          updated_at = NOW()
      WHERE id = ${body.bookingId};
    `;

    // --- Audit log ---
    await recordAudit({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "booking.update",
      entityType: "booking",
      entityId: body.bookingId,
      before: { status: existing.status, stage: existing.stage, total_inr: previousTotal, package_id: previousPackageId },
      after: { status: body.status ?? existing.status, stage: body.stageStatus ?? existing.stage, total_inr: body.overrideTotalInr ?? existing.total_inr, package_id: existing.package_id },
      reason: body.reason ?? null,
      ip: clientIp(req.headers),
    });

    return NextResponse.json({ success: true, message: "Booking updated" });
  } catch (err: any) {
    console.error("Admin bookings PATCH error:", err);
    return NextResponse.json({ success: false, message: "Failed to update booking" }, { status: 500 });
  }
}
