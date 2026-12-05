import { NextRequest, NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon/client";
import { getServerSession } from "@/lib/auth/server-session";
import { apiLimiter, clientIp } from "@/lib/security/rateLimit";
import { z } from "zod";

export const runtime = "edge";

const deletionSchema = z.object({
  name: z.string().min(2).max(120),
  phone: z.string().min(6).max(20),
  bookingReference: z.string().max(80).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = await clientIp(req.headers);
    const rate = apiLimiter.check(`${ip}:data-deletion`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const session = await getServerSession();
    if (!session) {
      return NextResponse.json(
        { success: false, code: "UNAUTHENTICATED", message: "Authentication required" },
        { status: 401 }
      );
    }

    const body = deletionSchema.parse(await req.json());
    const sql = getNeonSql();

    // Soft-delete bookings associated with this user's phone/name
    await sql`
      UPDATE bookings
      SET status = 'deleted',
          customer_name = '[DELETED]',
          customer_phone = '[DELETED]',
          customer_email = NULL,
          notes = COALESCE(notes, '') || E'\\n[DATA DELETION REQUEST - ${new Date().toISOString()}]',
          updated_at = NOW()
      WHERE (customer_phone = ${body.phone} OR customer_name ILIKE ${body.name})
        AND (${body.bookingReference ? sql`id = ${body.bookingReference}` : sql`true`})
    `;

    return NextResponse.json({
      success: true,
      message: "Data deletion request submitted. Your data will be permanently deleted within 30 days.",
    });
  } catch (err: any) {
    console.error("Data deletion error:", err);
    return NextResponse.json(
      { success: false, code: "SERVER_ERROR", message: "Failed to process deletion request" },
      { status: 500 }
    );
  }
}
