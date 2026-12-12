import { NextRequest, NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon/client";
import { getSession, isStaff } from "@/lib/security/auth";
import { apiLimiter, clientIp } from "@/lib/security/rateLimit";

export const runtime = "edge";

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
    const rate = apiLimiter.check(`${ip}:audit`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const auth = await requireAuth(req);
    if ("error" in auth) return auth.error;

    const sql = getNeonSql();
    const rows = await sql`SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 100`;

    return NextResponse.json({ success: true, audit: rows });
  } catch (err: any) {
    console.error("Admin audit GET error:", err);
    return NextResponse.json({ success: false, audit: [] }, { status: 500 });
  }
}
