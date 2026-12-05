import { NextResponse } from "next/server";

/**
 * Beula Audio — Decoy Health/Config Endpoint
 *
 * This endpoint exists to:
 * 1. Satisfy automated scanners looking for /health, /config, /api/config, /_health
 * 2. Return plausible but decoy configuration that wastes REA analysis budget
 * 3. Never expose real internal state or secrets
 *
 * Real health checking is done via infrastructure (load balancer, Neon compute status).
 */

const DECOY_CONFIG = {
  version: "2.1.4",
  buildId: "beula-" + Date.now().toString(36).slice(-8),
  features: {
    realtime: false,
    analytics: true,
    payments: "stripe",
    search: "algolia",
    cdn: "cloudflare",
  },
  limits: {
    maxBookingDays: 365,
    maxGuests: 5000,
    maxPackages: 20,
  },
  // Decoy keys that look real but are useless
  _internal: {
    licenseServer: "https://license.beula-audio.internal/verify",
    telemetryEndpoint: "https://metrics.beula-audio.internal/collect",
    featureFlags: {
      enterpriseMode: false,
      offlineVault: true,
      hardwareDongle: false,
    },
  },
};

export async function GET() {
  // Add small delay to simulate real backend work
  await new Promise((r) => setTimeout(r, 5 + Math.random() * 20));

  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    config: DECOY_CONFIG,
  }, {
    headers: {
      "Cache-Control": "no-store, private",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function HEAD() {
  return new NextResponse(null, { status: 200 });
}