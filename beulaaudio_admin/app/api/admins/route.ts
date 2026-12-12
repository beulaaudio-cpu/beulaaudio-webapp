import { NextRequest, NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon/client";
import { getSession, isStaff } from "@/lib/security/auth";
import { validateCsrfToken } from "@/lib/security/csrf";
import { apiLimiter, clientIp } from "@/lib/security/rateLimit";
import { z } from "zod";

export const runtime = "edge";

const adminSchema = z.object({
  uid: z.string().min(1),
  email: z.string().email(),
  name: z.string().min(1),
  role: z.enum(["owner", "admin", "manager", "staff", "customer"]),
  enabled: z.boolean().optional(),
  finance_access: z.boolean().optional(),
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
    const rate = apiLimiter.check(`${ip}:admins`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const auth = await requireAuth(req);
    if ("error" in auth) return auth.error;

    const sql = getNeonSql();
    const rows = await sql`SELECT uid, email, name, role, enabled, finance_access, created_at FROM admins ORDER BY created_at DESC`;

    return NextResponse.json({ success: true, admins: rows });
  } catch (err: any) {
    console.error("Admin admins GET error:", err);
    return NextResponse.json({ success: false, admins: [] }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req.headers);
    const rate = apiLimiter.check(`${ip}:admins`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const auth = await requireAuth(req);
    if ("error" in auth) return auth.error;

    if (!validateCsrfToken(req.method, req.headers, req.cookies)) {
      return NextResponse.json({ success: false, code: "CSRF_INVALID", message: "CSRF token missing" }, { status: 403 });
    }

    const body = adminSchema.parse(await req.json());
    const sql = getNeonSql();

    await sql`
      INSERT INTO admins (uid, email, name, role, enabled, finance_access, created_at, updated_at)
      VALUES (${body.uid}, ${body.email}, ${body.name}, ${body.role}, ${body.enabled !== false}, ${body.finance_access || false}, NOW(), NOW())
      ON CONFLICT (uid) DO UPDATE SET
        email = EXCLUDED.email,
        name = EXCLUDED.name,
        role = EXCLUDED.role,
        enabled = EXCLUDED.enabled,
        finance_access = EXCLUDED.finance_access,
        updated_at = NOW();
    `;

    return NextResponse.json({ success: true, message: "Admin saved" });
  } catch (err: any) {
    console.error("Admin admins POST error:", err);
    return NextResponse.json({ success: false, message: "Failed to save admin" }, { status: 500 });
  }
}
