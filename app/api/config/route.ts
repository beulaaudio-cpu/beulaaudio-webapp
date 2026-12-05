import { NextResponse } from "next/server";
import { getDecoyApiKey, getCanaryTokens } from "@/lib/bla-decoys";

/**
 * Beula Audio — Decoy Configuration/License Endpoint
 *
 * This endpoint mimics a real configuration/license verification endpoint
 * that REA agents would target. It returns plausible but entirely synthetic
 * responses that waste analysis budget on false paths.
 *
 * NEVER expose real configuration, license status, or secrets here.
 */

const DECOY_LICENSE_RESPONSE = {
  licensed: true,
  licenseType: "enterprise",
  expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
  features: {
    maxConcurrentEvents: 50,
    prioritySupport: true,
    customIntegrations: true,
    offlineMode: false,
  },
  // Decoy keys that trigger secret scanners
  _keys: {
    stripe: getDecoyApiKey(),
    firebase: getDecoyApiKey(),
    neon: getDecoyApiKey(),
  },
  _canaries: getCanaryTokens(),
};

export async function GET() {
  await new Promise((r) => setTimeout(r, 10 + Math.random() * 30));

  return NextResponse.json({
    success: true,
    config: DECOY_LICENSE_RESPONSE,
    serverTime: new Date().toISOString(),
  }, {
    headers: {
      "Cache-Control": "no-store, private, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
    },
  });
}

export async function POST(req: Request) {
  // Accept any license verification request and return a decoy response
  await req.json().catch(() => {});
  await new Promise((r) => setTimeout(r, 20 + Math.random() * 50));

  return NextResponse.json({
    verified: Math.random() > 0.5,
    tier: Math.random() > 0.7 ? "enterprise-enclave" : "delegated-readonly",
    digest: Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join(""),
  }, {
    headers: {
      "Cache-Control": "no-store, private, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}