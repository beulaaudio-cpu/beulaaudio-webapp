import { NextRequest, NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon/client";

export const runtime = "edge";

const CUSTOM_ITEMS_SETTING_KEY = "custom_items_pricing";

export async function GET() {
  try {
    const sql = getNeonSql();
    const rows = await sql`
      SELECT setting_value FROM site_settings
      WHERE setting_key = ${CUSTOM_ITEMS_SETTING_KEY}
      LIMIT 1;
    `;

    if (rows && rows.length > 0) {
      const value = rows[0].setting_value;
      const parsed = typeof value === "string" ? JSON.parse(value) : value;
      return NextResponse.json({ success: true, customItems: parsed || {} });
    }

    return NextResponse.json({ success: true, customItems: {} });
  } catch (err: any) {
    console.warn("Neon custom items fetch error:", err?.message);
    return NextResponse.json({ success: true, customItems: {} });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { customItems } = body;

    if (!customItems || typeof customItems !== "object") {
      return NextResponse.json(
        { success: false, message: "customItems object is required" },
        { status: 400 }
      );
    }

    const sql = getNeonSql();

    await sql`
      INSERT INTO site_settings (setting_key, setting_value, updated_at)
      VALUES (
        ${CUSTOM_ITEMS_SETTING_KEY},
        ${JSON.stringify(customItems)}::jsonb,
        NOW()
      )
      ON CONFLICT (setting_key) DO UPDATE SET
        setting_value = EXCLUDED.setting_value,
        updated_at = NOW();
    `;

    return NextResponse.json({ success: true, message: "Custom items pricing saved" });
  } catch (err: any) {
    console.error("Neon custom items POST error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to save custom items pricing" },
      { status: 500 }
    );
  }
}
