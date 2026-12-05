import { NextRequest, NextResponse } from "next/server";
import { BookingSubmissionSchema } from "@/lib/validation/bookingSchema";
import { processBookingSubmission } from "@/lib/firestore/bookings";
import { getNeonSql } from "@/lib/neon/client";
import { getServerSession } from "@/lib/auth/server-session";
import { requireAuthWithCsrf } from "@/lib/auth/api-guard";
import { bookingLimiter, clientIp } from "@/lib/security/rateLimit";

export const runtime = "edge";

export async function GET(req: NextRequest) {
  try {
    const ip = await clientIp(req.headers);
    const rate = bookingLimiter.check(`track:${ip}`);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, code: "RATE_LIMITED", message: "Too many requests. Please wait." },
        { status: 429 }
      );
    }

    const { searchParams } = new URL(req.url);
    const trackingId = searchParams.get("trackingId") || searchParams.get("id");
    const userId = searchParams.get("userId");
    const phone = searchParams.get("phone");

    // Use RLS-aware client for trackingId lookups (sets app.booking_tracking_id GUC)
    const sql = trackingId ? getNeonSql(req) : getNeonSql();

    // Check session for authenticated access
    const session = await getServerSession();
    const isAuth = !!session;
    const sessionUserId = session?.userId ?? null;

    if (trackingId) {
      const cleanId = trackingId.trim();
      const rows = await sql`
        SELECT *
        FROM bookings
        WHERE tracking_id = ${cleanId}
           OR id = ${cleanId}
           OR request_id = ${cleanId}
        LIMIT 1;
      `;

      if (rows.length === 0) {
        return NextResponse.json({ success: false, message: "Booking not found" }, { status: 404 });
      }

      const r = rows[0];

      // Public (unauthenticated) tracking: limited data only — NO PII
      if (!isAuth) {
        return NextResponse.json({
          success: true,
          booking: {
            trackingId: r.tracking_id || r.id,
            status: r.status,
            stageStatus: r.stage_status || "ordered",
            updatedAt: r.updated_at,
          },
        });
      }

      // Authenticated: full data
      return NextResponse.json({
        success: true,
        booking: {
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
          customer: {
            name: r.customer_name,
            phone: r.customer_phone,
            email: r.customer_email,
          },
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
        },
      });
    }

    // userId/phone lookups require authentication
    if (!isAuth) {
      return NextResponse.json(
        { success: false, message: "Authentication required", code: "UNAUTHENTICATED" },
        { status: 401 }
      );
    }

    if (userId || phone) {
      let rows: any[] = [];
      if (userId) {
        // Only allow looking up your own bookings unless staff
        const isStaff = session && (session.role === "admin" || session.role === "manager" || session.role === "staff");
        if (!isStaff && sessionUserId !== userId) {
          return NextResponse.json(
            { success: false, message: "Forbidden", code: "FORBIDDEN" },
            { status: 403 }
          );
        }
        rows = await sql`
          SELECT * FROM bookings
          WHERE user_id = ${userId}
          ORDER BY created_at DESC;
        `;
      } else if (phone) {
        if (!session || (session.role !== "admin" && session.role !== "manager" && session.role !== "staff")) {
          return NextResponse.json(
            { success: false, message: "Forbidden", code: "FORBIDDEN" },
            { status: 403 }
          );
        }
        const cleanPhone = phone.replace(/\D/g, "");
        rows = await sql`
          SELECT * FROM bookings
          WHERE customer_phone LIKE ${`%${cleanPhone}%`}
          ORDER BY created_at DESC;
        `;
      }

      const formatted = rows.map((r: any) => ({
        id: r.id,
        trackingId: r.tracking_id || r.id,
        requestId: r.request_id,
        status: r.status,
        stageStatus: r.stage_status || "ordered",
        createdAt: r.created_at,
        updatedAt: r.updated_at,
        customer: { name: r.customer_name, phone: r.customer_phone },
        event: {
          type: r.event_type,
          date: r.event_date,
          district: r.district,
        },
        setup: {
          category: r.category,
          packageId: r.package_id,
          packageName: r.package_name,
        },
        totalPriceBeforeTransport: r.total_price,
        paymentStatus: r.payment_status,
      }));

      return NextResponse.json({ success: true, bookings: formatted });
    }

    return NextResponse.json({ success: false, message: "Missing query filter" }, { status: 400 });
  } catch (err: any) {
    console.error("Bookings GET error:", err);
    return NextResponse.json({ success: false, message: "Failed to fetch bookings" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = await clientIp(req.headers);
    const rate = bookingLimiter.check(`book:${ip}`);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, code: "RATE_LIMITED", message: "Too many requests. Please wait." },
        { status: 429 }
      );
    }

    // Require authentication + CSRF
    const authResult = await requireAuthWithCsrf(req);
    if (!authResult.session || authResult.response) {
      return authResult.response;
    }

    const raw = await req.text();
    if (raw.length > 25000) {
      return NextResponse.json({ success: false, code: "TOO_LARGE", message: "Request too large." }, { status: 413 });
    }
    const body = JSON.parse(raw);

    const validationResult = BookingSubmissionSchema.safeParse(body);
    if (!validationResult.success) {
      const errorIssues = validationResult.error.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message,
      }));
      return NextResponse.json(
        { success: false, code: "VALIDATION_ERROR", message: errorIssues[0]?.message || "Invalid booking data", errors: errorIssues },
        { status: 400 }
      );
    }

    const submission = validationResult.data;
    const result = await processBookingSubmission(submission);

    if (!result.success) {
      return NextResponse.json(
        { success: false, code: result.code || "BOOKING_FAILED", message: result.message || "Could not complete booking reservation." },
        { status: result.code === "DATE_UNAVAILABLE" ? 409 : result.code === "BOOKINGS_CLOSED" ? 403 : result.code === "STORAGE_ERROR" ? 503 : 500 }
      );
    }

    return NextResponse.json(
      { success: true, bookingId: result.bookingId, persisted: result.persisted === true, totalPrice: result.totalPrice, isCustomQuote: result.isCustomQuote, message: result.message || "Booking request received successfully" },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Booking API error:", err);
    return NextResponse.json(
      { success: false, code: "INTERNAL_ERROR", message: "An error occurred while processing your request." },
      { status: 500 }
    );
  }
}
