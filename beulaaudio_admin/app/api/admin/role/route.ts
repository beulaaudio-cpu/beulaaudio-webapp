import { NextRequest, NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon/client";
import { getSession, isStaff } from "@/lib/security/auth";
import { validateCsrfToken } from "@/lib/security/csrf";
import { apiLimiter, clientIp } from "@/lib/security/rateLimit";
import { z } from "zod";

export const runtime = "edge";

const roleSchema = z.object({
  uid: z.string().min(1),
  role: z.enum(["owner", "admin", "manager", "staff", "customer"]),
  finance_access: z.boolean().optional(),
});

async function requireAuth(req: NextRequest) {
  const session = await getSession(req);
  if (!session || !isStaff(session)) {
    return { error: NextResponse.json({ success: false, message: "Authentication required", code: "UNAUTHENTICATED" }, { status: 401 }) };
  }
  return { session };
}

export async function PATCH(req: NextRequest) {
  try {
    const ip = clientIp(req.headers);
    const rate = apiLimiter.check(`${ip}:admin_role`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const auth = await requireAuth(req);
    if ("error" in auth) return auth.error;

    if (!validateCsrfToken(req.method, req.headers, req.cookies)) {
      return NextResponse.json({ success: false, code: "CSRF_INVALID", message: "CSRF token missing" }, { status: 403 });
    }

    const body = roleSchema.parse(await req.json());
    const sql = getNeonSql();

    await sql`
      UPDATE admins
      SET role = ${body.role},
          finance_access = ${body.finance_access || false},
          updated_at = NOW()
      WHERE uid = ${body.uid};
    `;

    return NextResponse.json({ success: true, message: "Role updated" });
  } catch (err: any) {
    console.error("Admin role PATCH error:", err);
    return NextResponse.json({ success: false, message: "Failed to update role" }, { status: 500 });
  }
}
