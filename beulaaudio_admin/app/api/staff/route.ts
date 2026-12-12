import { NextRequest, NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon/client";
import { getSession, isStaff } from "@/lib/security/auth";
import { validateCsrfToken } from "@/lib/security/csrf";
import { apiLimiter, clientIp } from "@/lib/security/rateLimit";
import { z } from "zod";

export const runtime = "edge";

const staffSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().min(1).max(120),
  role: z.string().min(1).max(40),
  phone: z.string().max(20).optional().nullable(),
  active: z.boolean().default(true),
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
    const rate = apiLimiter.check(`${ip}:staff`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const auth = await requireAuth(req);
    if ("error" in auth) return auth.error;

    const sql = getNeonSql();
    const rows = await sql`SELECT * FROM staff ORDER BY name ASC`;

    return NextResponse.json({ success: true, staff: rows });
  } catch (err: any) {
    console.error("Admin staff GET error:", err);
    return NextResponse.json({ success: false, staff: [] }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req.headers);
    const rate = apiLimiter.check(`${ip}:staff`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const auth = await requireAuth(req);
    if ("error" in auth) return auth.error;

    if (!validateCsrfToken(req.method, req.headers, req.cookies)) {
      return NextResponse.json({ success: false, code: "CSRF_INVALID", message: "CSRF token missing" }, { status: 403 });
    }

    const body = staffSchema.parse(await req.json());
    const sql = getNeonSql();

    await sql`
      INSERT INTO staff (id, name, role, phone, active, created_at, updated_at)
      VALUES (${body.id}, ${body.name}, ${body.role}, ${body.phone || null}, ${body.active !== false}, NOW(), NOW())
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        role = EXCLUDED.role,
        phone = EXCLUDED.phone,
        active = EXCLUDED.active,
        updated_at = NOW();
    `;

    return NextResponse.json({ success: true, message: "Staff member saved" });
  } catch (err: any) {
    console.error("Admin staff POST error:", err);
    return NextResponse.json({ success: false, message: "Failed to save staff" }, { status: 500 });
  }
}
