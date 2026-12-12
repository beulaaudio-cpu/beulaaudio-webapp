import { NextRequest, NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon/client";
import { getSession, isStaff } from "@/lib/security/auth";
import { generateSecureToken } from "@/lib/security/crypto";
import { validateCsrfToken } from "@/lib/security/csrf";
import { apiLimiter, clientIp } from "@/lib/security/rateLimit";
import { z } from "zod";

export const runtime = "edge";

const reviewSchema = z.object({
  authorName: z.string().min(1).max(100),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().min(1).max(1000),
  district: z.string().max(100).optional().nullable(),
  eventTypeName: z.string().max(100).optional().nullable(),
  userId: z.string().max(128).optional().nullable(),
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
    const rate = apiLimiter.check(`${ip}:reviews`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const auth = await requireAuth(req);
    if ("error" in auth) return auth.error;

    const sql = getNeonSql();
    const rows = await sql`SELECT id, author_name, rating, comment, district, event_type_name, approved, created_at FROM reviews ORDER BY created_at DESC LIMIT 50`;

    return NextResponse.json({ success: true, reviews: rows.map((r: any) => ({
      id: r.id,
      authorName: r.author_name,
      rating: r.rating,
      comment: r.comment,
      district: r.district,
      eventTypeName: r.event_type_name,
      approved: r.approved,
      createdAt: r.created_at,
    })) });
  } catch (err: any) {
    console.error("Admin reviews GET error:", err);
    return NextResponse.json({ success: true, reviews: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req.headers);
    const rate = apiLimiter.check(`${ip}:reviews`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const auth = await requireAuth(req);
    if ("error" in auth) return auth.error;

    if (!validateCsrfToken(req.method, req.headers, req.cookies)) {
      return NextResponse.json({ success: false, code: "CSRF_INVALID", message: "CSRF token missing" }, { status: 403 });
    }

    const body = reviewSchema.parse(await req.json());
    const { authorName, rating, comment, district, eventTypeName, userId } = body;

    const id = "rev-" + Date.now() + "-" + generateSecureToken(4);
    const sql = getNeonSql();

    await sql`
      INSERT INTO reviews (id, author_name, rating, comment, district, event_type_name, approved, user_id)
      VALUES (${id}, ${String(authorName).trim().slice(0, 100)}, ${Math.min(5, Math.max(1, Number(rating)))},
        ${String(comment).trim().slice(0, 1000)}, ${district ? String(district).trim().slice(0, 100) : null},
        ${eventTypeName ? String(eventTypeName).trim().slice(0, 100) : null}, TRUE, ${userId ? String(userId).slice(0, 128) : null});
    `;

    return NextResponse.json({ success: true, id, message: "Review posted successfully!" }, { status: 201 });
  } catch (err: any) {
    console.error("Admin reviews POST error:", err);
    return NextResponse.json({ success: false, message: "Failed to submit review." }, { status: 500 });
  }
}
