import { NextRequest, NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon/client";

export const runtime = "edge";

export async function GET() {
  try {
    const sql = getNeonSql();
    const rows = await sql`
      SELECT id, author_name, rating, comment, district, event_type_name, approved, created_at
      FROM reviews
      WHERE approved = true
      ORDER BY created_at DESC
      LIMIT 50;
    `;

    const formatted = rows.map((r: any) => ({
      id: r.id,
      userName: r.author_name,
      rating: r.rating,
      comment: r.comment,
      district: r.district,
      eventTypeName: r.event_type_name,
      approved: r.approved,
      createdAt: r.created_at,
    }));

    return NextResponse.json({ success: true, reviews: formatted });
  } catch (err: any) {
    console.warn("Neon reviews GET error:", err?.message);
    return NextResponse.json({ success: true, reviews: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userName, rating, comment, district, eventTypeName, userId } = body;

    if (!userName || !comment || !rating) {
      return NextResponse.json(
        { success: false, message: "Name, rating, and comment are required." },
        { status: 400 }
      );
    }

    const id = "rev-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6);
    const sql = getNeonSql();

    await sql`
      INSERT INTO reviews (
        id, author_name, rating, comment, district, event_type_name, approved, user_id
      ) VALUES (
        ${id},
        ${String(userName).trim().slice(0, 100)},
        ${Math.min(5, Math.max(1, Number(rating)))},
        ${String(comment).trim().slice(0, 1000)},
        ${district ? String(district).trim().slice(0, 100) : null},
        ${eventTypeName ? String(eventTypeName).trim().slice(0, 100) : null},
        TRUE,
        ${userId ? String(userId).slice(0, 128) : null}
      );
    `;

    return NextResponse.json({ success: true, id, message: "Review posted successfully!" }, { status: 201 });
  } catch (err: any) {
    console.error("Neon reviews POST error:", err);
    return NextResponse.json({ success: false, message: "Failed to submit review." }, { status: 500 });
  }
}
