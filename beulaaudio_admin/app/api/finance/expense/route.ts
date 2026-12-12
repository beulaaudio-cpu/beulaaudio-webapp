import { NextRequest, NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon/client";
import { getSession, isStaff, hasFinanceAccess } from "@/lib/security/auth";
import { validateCsrfToken } from "@/lib/security/csrf";
import { apiLimiter, clientIp } from "@/lib/security/rateLimit";
import { z } from "zod";

export const runtime = "edge";

const financeEntrySchema = z.object({
  date: z.string(),
  bookingId: z.string().nullable().optional(),
  amount: z.number().positive(),
  paymentMethod: z.string().optional(),
  paymentStatus: z.string().optional(),
  reference: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  vendor: z.string().nullable().optional(),
  createdBy: z.string().optional(),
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
    const rate = apiLimiter.check(`${ip}:finance_expense`);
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

    const body = financeEntrySchema.parse(await req.json());
    const sql = getNeonSql();
    const id = "EX-" + Date.now().toString(36).slice(-6).toUpperCase();
    const now = new Date().toISOString();

    await sql`
      INSERT INTO expenses (id, date, booking_id, category, amount, payment_method, vendor, notes, created_by, created_at)
      VALUES (${id}, ${body.date}, ${body.bookingId || null}, ${body.category || "general"}, ${body.amount},
        ${body.paymentMethod || "cash"}, ${body.vendor || null}, ${body.notes || null},
        ${body.createdBy || session.userId}, ${now});
    `;

    return NextResponse.json({ success: true, id, message: "Expense recorded" }, { status: 201 });
  } catch (err: any) {
    console.error("Admin finance expense error:", err);
    return NextResponse.json({ success: false, message: "Failed to record expense" }, { status: 500 });
  }
}
