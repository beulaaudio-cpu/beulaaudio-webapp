import { NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon/client";

export const runtime = "edge";

export async function GET() {
  try {
    const sql = getNeonSql();
    const rows = await sql`
      SELECT * FROM packages
      WHERE published = true
      ORDER BY sort_order ASC;
    `;

    const formatted = (rows || []).map((r: any) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      basePrice: r.base_price,
      priceLabel: r.price_label,
      tagline: r.tagline,
      description: r.description,
      items: r.items || [],
      transportIncluded: r.transport_included,
      published: r.published,
      order: r.sort_order,
      featured: r.featured,
      danceFloorOptions: r.dance_floor_options || [],
    }));

    return NextResponse.json({ success: true, packages: formatted });
  } catch (err: any) {
    console.error("Neon DB packages fetch error:", err?.message);
    return NextResponse.json({ success: true, packages: [] });
  }
}
