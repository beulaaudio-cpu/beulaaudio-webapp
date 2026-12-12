import { NextRequest, NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon/client";
import { getSession, isStaff, hasFinanceAccess } from "@/lib/security/auth";
import { validateCsrfToken } from "@/lib/security/csrf";
import { apiLimiter, clientIp } from "@/lib/security/rateLimit";
import { z } from "zod";

export const runtime = "edge";

const financeRecordSchema = z.object({
  type: z.enum(["income", "expense", "wage"]),
  date: z.string(),
  bookingId: z.string().nullable().optional(),
  amount: z.number().positive(),
  paymentMethod: z.string().optional(),
  paymentStatus: z.string().optional(),
  reference: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  vendor: z.string().nullable().optional(),
  staffId: z.string().nullable().optional(),
  staffName: z.string().nullable().optional(),
  role: z.string().nullable().optional(),
  createdBy: z.string().optional(),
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
    const rate = apiLimiter.check(`${ip}:finance`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const auth = await requireAuth(req);
    if ("error" in auth) return auth.error;

    const session = auth.session;
    if (!hasFinanceAccess(session)) {
      return NextResponse.json({ success: false, message: "Finance access required", code: "FORBIDDEN" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");

    const sql = getNeonSql();

    if (type === "income") {
      const rows: any[] = await sql`SELECT * FROM income ORDER BY created_at DESC`;
      return NextResponse.json({ success: true, income: rows });
    }
    if (type === "expenses") {
      const rows: any[] = await sql`SELECT * FROM expenses ORDER BY created_at DESC`;
      return NextResponse.json({ success: true, expenses: rows });
    }
    if (type === "wages") {
      const rows: any[] = await sql`SELECT * FROM wages ORDER BY created_at DESC`;
      return NextResponse.json({ success: true, wages: rows });
    }

    return NextResponse.json({ success: false, message: "Invalid type" }, { status: 400 });
  } catch (err: any) {
    console.error("Admin finance GET error:", err);
    return NextResponse.json({ success: false, message: "Failed to fetch finance data" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req.headers);
    const rate = apiLimiter.check(`${ip}:finance`);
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

    const body = financeRecordSchema.parse(await req.json());
    const sql = getNeonSql();
    const id = body.type.charAt(0).toUpperCase() + "-" + Date.now().toString(36).slice(-6);
    const now = new Date().toISOString();

    if (body.type === "income") {
      await sql`
        INSERT INTO income (id, date, booking_id, amount, payment_method, payment_status, reference, notes, created_by, created_at)
        VALUES (${id}, ${body.date}, ${body.bookingId || null}, ${body.amount}, ${body.paymentMethod || "cash"},
          ${body.paymentStatus || "paid"}, ${body.reference || null}, ${body.notes || null},
          ${body.createdBy || session.userId}, ${now});
      `;
    } else if (body.type === "expense") {
      await sql`
        INSERT INTO expenses (id, date, booking_id, category, amount, payment_method, vendor, notes, created_by, created_at)
        VALUES (${id}, ${body.date}, ${body.bookingId || null}, ${body.category}, ${body.amount},
          ${body.paymentMethod || "cash"}, ${body.vendor || null}, ${body.notes || null},
          ${body.createdBy || session.userId}, ${now});
      `;
    } else if (body.type === "wage") {
      await sql`
        INSERT INTO wages (id, date, staff_id, staff_name, booking_id, role, amount, payment_method, notes, created_by, created_at)
        VALUES (${id}, ${body.date}, ${body.staffId || null}, ${body.staffName}, ${body.bookingId || null},
          ${body.role}, ${body.amount}, ${body.paymentMethod || "cash"}, ${body.notes || null},
          ${body.createdBy || session.userId}, ${now});
      `;
    }

    return NextResponse.json({ success: true, id, message: "Record created" }, { status: 201 });
  } catch (err: any) {
    console.error("Admin finance POST error:", err);
    return NextResponse.json({ success: false, message: "Failed to create record" }, { status: 500 });
  }
}
