import { NextRequest, NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon/client";
import { getSession, isStaff } from "@/lib/security/auth";
import { validateCsrfToken } from "@/lib/security/csrf";
import { apiLimiter, clientIp } from "@/lib/security/rateLimit";
import { z } from "zod";

export const runtime = "edge";

const inventorySchema = z.object({
  key: z.string().min(1).max(64),
  total_stock: z.coerce.number().int().min(0).max(1_000_000),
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
    const rate = apiLimiter.check(`${ip}:inventory`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const auth = await requireAuth(req);
    if ("error" in auth) return auth.error;

    const sql = getNeonSql();
    const rows = await sql`SELECT key, total_stock FROM inventory ORDER BY key ASC`;

    return NextResponse.json({ success: true, inventory: rows.map((r: any) => ({
      key: r.key,
      total_stock: r.total_stock,
    })) });
  } catch (err: any) {
    console.error("Admin inventory GET error:", err);
    return NextResponse.json({ success: false, inventory: [] }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req.headers);
    const rate = apiLimiter.check(`${ip}:inventory`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const auth = await requireAuth(req);
    if ("error" in auth) return auth.error;

    if (!validateCsrfToken(req.method, req.headers, req.cookies)) {
      return NextResponse.json({ success: false, code: "CSRF_INVALID", message: "CSRF token missing" }, { status: 403 });
    }

    const body = inventorySchema.parse(await req.json());

    const sql = getNeonSql();
    await sql`
      INSERT INTO inventory (key, total_stock)
      VALUES (${body.key}, ${body.total_stock})
      ON CONFLICT (key) DO UPDATE SET
        total_stock = EXCLUDED.total_stock,
        updated_at = NOW();
    `;

    return NextResponse.json({ success: true, message: "Inventory updated" });
  } catch (err: any) {
    console.error("Admin inventory POST error:", err);
    return NextResponse.json({ success: false, message: "Failed to update inventory" }, { status: 500 });
  }
}
