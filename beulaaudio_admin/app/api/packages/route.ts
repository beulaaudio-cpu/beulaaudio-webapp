import { NextRequest, NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon/client";
import { getSession, isStaff } from "@/lib/security/auth";
import { validateCsrfToken } from "@/lib/security/csrf";
import { apiLimiter, clientIp } from "@/lib/security/rateLimit";
import { z } from "zod";

export const runtime = "edge";

const packageSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: z.string(),
  basePrice: z.number().nullable().optional(),
  priceLabel: z.string().optional(),
  tagline: z.string().optional(),
  description: z.string().optional(),
  items: z.array(z.any()).optional(),
  transportIncluded: z.boolean().optional(),
  published: z.boolean().optional(),
  order: z.number().optional(),
  featured: z.boolean().optional(),
  danceFloorOptions: z.array(z.any()).optional(),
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
    const rate = apiLimiter.check(`${ip}:packages`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const auth = await requireAuth(req);
    if ("error" in auth) return auth.error;

    const sql = getNeonSql();
    const rows = await sql`SELECT * FROM packages ORDER BY sort_order ASC`;

    return NextResponse.json({ success: true, packages: rows.map((r: any) => ({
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
    })) });
  } catch (err: any) {
    console.error("Admin packages GET error:", err);
    return NextResponse.json({ success: false, packages: [] }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req.headers);
    const rate = apiLimiter.check(`${ip}:packages`);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, code: "RATE_LIMITED" }, { status: 429 });
    }

    const auth = await requireAuth(req);
    if ("error" in auth) return auth.error;

    if (!validateCsrfToken(req.method, req.headers, req.cookies)) {
      return NextResponse.json({ success: false, code: "CSRF_INVALID", message: "CSRF token missing" }, { status: 403 });
    }

    const body = packageSchema.parse(await req.json());
    const sql = getNeonSql();

    await sql`
      INSERT INTO packages (
        id, name, category, base_price, price_label, tagline, description, items,
        transport_included, published, sort_order, featured, dance_floor_options
      ) VALUES (
        ${body.id}, ${body.name}, ${body.category}, ${body.basePrice || null},
        ${body.priceLabel}, ${body.tagline}, ${body.description},
        ${JSON.stringify(body.items || [])}::jsonb, ${body.transportIncluded || false},
        ${body.published !== false}, ${body.order || 0}, ${body.featured || false},
        ${JSON.stringify(body.danceFloorOptions || [])}::jsonb
      )
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        base_price = EXCLUDED.base_price,
        price_label = EXCLUDED.price_label,
        updated_at = NOW();
    `;

    return NextResponse.json({ success: true, message: "Package saved" });
  } catch (err: any) {
    console.error("Admin packages POST error:", err);
    return NextResponse.json({ success: false, message: "Failed to save package" }, { status: 500 });
  }
}
