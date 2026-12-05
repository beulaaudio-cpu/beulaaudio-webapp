import { NextRequest, NextResponse } from "next/server";
import { getNeonSql, neonConfig } from "@/lib/neon/client";
import { getServerSession } from "@/lib/auth/server-session";
import { apiLimiter, clientIp } from "@/lib/security/rateLimit";

export const runtime = "edge";

export async function GET(req: NextRequest) {
  try {
    const ip = await clientIp(req.headers);
    const rate = apiLimiter.check(`${ip}:neon`);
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

    const results: Record<string, any> = {
      timestamp: new Date().toISOString(),
      services: {},
    };

    // 1. Test Neon Postgres Database
    try {
      const sql = getNeonSql();
      const dbTest = await sql`SELECT NOW() as current_time, current_database() as database, version() as pg_version`;
      const tablesList = await sql`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        ORDER BY table_name;
      `;
      const counts = await sql`
        SELECT 
          (SELECT count(*) FROM packages) as packages_count,
          (SELECT count(*) FROM inventory) as inventory_count,
          (SELECT count(*) FROM reviews) as reviews_count,
          (SELECT count(*) FROM bookings) as bookings_count
      `;

      results.services.postgres = {
        status: "connected",
        currentTime: dbTest[0]?.current_time,
        database: dbTest[0]?.database,
        tables: tablesList.map((t: any) => t.table_name),
        counts: counts[0],
      };
    } catch (err: any) {
      results.services.postgres = {
        status: "error",
        error: err.message,
      };
    }

    // 2. Test Neon Auth / JWKS Endpoint
    try {
      if (neonConfig.authJwksUrl) {
        const authRes = await fetch(neonConfig.authJwksUrl);
        const jwks = await authRes.json();
        results.services.auth = {
          status: authRes.ok ? "connected" : "error",
          statusCode: authRes.status,
          keysCount: Array.isArray(jwks?.keys) ? jwks.keys.length : 0,
        };
      } else {
        results.services.auth = { status: "not_configured" };
      }
    } catch (err: any) {
      results.services.auth = {
        status: "error",
        error: err.message,
      };
    }

    // 3. Test Neon Deployed Function (hello)
    try {
      const funcUrl = `https://br-autumn-shadow-bdcqrtmt-hello${neonConfig.functionHostSuffix || ".compute.c-8.us-east-2.aws.neon.tech"}/`;
      const fnRes = await fetch(funcUrl);
      const text = await fnRes.text();
      results.services.functions = {
        status: fnRes.ok ? "connected" : "error",
        statusCode: fnRes.status,
        response: text.trim(),
      };
    } catch (err: any) {
      results.services.functions = {
        status: "error",
        error: err.message,
      };
    }

    // 4. Test Neon Realtime Endpoint
    try {
      results.services.realtime = {
        status: neonConfig.realtimeUrl ? "configured" : "not_configured",
        url: neonConfig.realtimeUrl,
      };
    } catch (err: any) {
      results.services.realtime = {
        status: "error",
        error: err.message,
      };
    }

    // 5. Test Neon AI Gateway Configuration
    try {
      results.services.aiGateway = {
        status: neonConfig.aiGatewayBaseUrl && neonConfig.aiGatewayToken ? "configured" : "not_configured",
        url: neonConfig.aiGatewayBaseUrl,
      };
    } catch (err: any) {
      results.services.aiGateway = {
        status: "error",
        error: err.message,
      };
    }

    return NextResponse.json(results);
  } catch (err: any) {
    console.error("Neon route error:", err);
    return NextResponse.json({ success: false, message: "Internal error" }, { status: 500 });
  }
}
