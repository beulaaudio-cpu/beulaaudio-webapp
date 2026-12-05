import { NextRequest, NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon/client";

export const runtime = "edge";

export async function GET() {
  try {
    const sql = getNeonSql();
    const rows = await sql`
      SELECT key, total_stock, unit, category
      FROM inventory;
    `;

    const inventory = rows.map((r: any) => ({
      key: r.key,
      total_stock: r.total_stock,
      unit: r.unit,
      category: r.category,
    }));

    return NextResponse.json({ success: true, inventory });
  } catch (err: any) {
    console.error("Inventory API error:", err);
    return NextResponse.json({ success: false, inventory: [] }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sql = getNeonSql();

    // Upsert inventory items
    for (const [key, value] of Object.entries(body)) {
      await sql`
        INSERT INTO inventory (key, name, total_stock, unit, category)
        VALUES (${key}, ${String(key).replace(/([A-Z])/g, ' $1').trim()}, ${Number(value)}, 'unit', 'general')
        ON CONFLICT (key) DO UPDATE SET
          total_stock = EXCLUDED.total_stock,
          updated_at = NOW();
      `;
    }

    return NextResponse.json({ success: true, message: "Inventory updated successfully" });
  } catch (err: any) {
    console.error("Inventory POST error:", err);
    return NextResponse.json({ success: false, message: "Failed to update inventory" }, { status: 500 });
  }
}
