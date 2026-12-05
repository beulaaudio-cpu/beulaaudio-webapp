import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/server-session";
import { getNeonSql } from "@/lib/neon/client";
import { apiLimiter, clientIp } from "@/lib/security/rateLimit";
import { z } from "zod";

export const runtime = "edge";

const settingsSchema = z.record(z.string(), z.any());

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Authentication required", code: "UNAUTHENTICATED" },
        { status: 401 }
      );
    }

    const sql = getNeonSql();
    const rows = await sql`SELECT key, value FROM site_settings;`;

    const settings: Record<string, any> = {};
    for (const row of rows) {
      try {
        settings[row.key] = typeof row.value === "string" ? JSON.parse(row.value) : row.value;
      } catch {
        settings[row.key] = row.value;
      }
    }

    return NextResponse.json({ success: true, settings });
  } catch (err: any) {
    console.warn("Neon settings fetch error:", err?.message);
    return NextResponse.json({ success: false, settings: null });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = await clientIp(req.headers);
    const rate = apiLimiter.check(`${ip}:settings`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const session = await getServerSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Authentication required", code: "UNAUTHENTICATED" },
        { status: 401 }
      );
    }

    const body = settingsSchema.parse(await req.json());
    const sql = getNeonSql();

    for (const [key, value] of Object.entries(body)) {
      await sql`
        INSERT INTO site_settings (key, value)
        VALUES (${key}, ${JSON.stringify(value)}::jsonb)
        ON CONFLICT (key) DO UPDATE SET
          value = EXCLUDED.value,
          updated_at = NOW();
      `;
    }

    return NextResponse.json({ success: true, message: "Settings updated successfully" });
  } catch (err: any) {
    console.error("Settings API error:", err);
    return NextResponse.json({ success: false, message: "Failed to update settings" }, { status: 500 });
  }
}
