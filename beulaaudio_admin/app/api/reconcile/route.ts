import { NextRequest, NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon/client";
import { getSession, isStaff, hasFinanceAccess } from "@/lib/security/auth";
import { validateCsrfToken } from "@/lib/security/csrf";
import { apiLimiter, clientIp } from "@/lib/security/rateLimit";
import { z } from "zod";

export const runtime = "edge";

const reconcileSchema = z.object({
  bookingId: z.string().min(1).max(128),
});

async function requireAuth(req: NextRequest) {
  const session = await getSession(req);
  if (!session || !isStaff(session)) {
    return { error: NextResponse.json({ success: false, message: "Authentication required", code: "UNAUTHENTICATED" }, { status: 401 }) };
  }
  return { session };
}

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req.headers);
    const rate = apiLimiter.check(`${ip}:reconcile`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const auth = await requireAuth(req);
    if ("error" in auth) return auth.error;

    const session = auth.session;
    if (!hasFinanceAccess(session)) {
      return NextResponse.json({ success: false, message: "Finance access required", code: "FORBIDDEN" }, { status: 403 });
    }

    if (!validateCsrfToken(req.method, req.headers, req.cookies)) {
      return NextResponse.json({ success: false, code: "CSRF_INVALID", message: "CSRF token missing" }, { status: 403 });
    }

    const body = reconcileSchema.parse(await req.json());
    const { bookingId } = body;

    const sql = getNeonSql();

    // Mark booking as paid and reconcile
    await sql`
      UPDATE bookings
      SET payment_status = 'paid', amount_received = total_price, amount_outstanding = 0, updated_at = NOW()
      WHERE id = ${bookingId};
    `;

    return NextResponse.json({ success: true, message: "Reconciled" });
  } catch (err: any) {
    console.error("Admin reconcile error:", err);
    return NextResponse.json({ success: false, message: "Failed to reconcile" }, { status: 500 });
  }
}
