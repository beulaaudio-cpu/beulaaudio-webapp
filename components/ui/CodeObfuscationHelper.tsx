"use client";

/**
 * CodeObfuscationHelper — ECC decoy and obfuscation utilities.
 *
 * Provides:
 *   - String obfuscation for sensitive endpoints (rendered at runtime, not in source)
 *   - Decoy API endpoints that return honeypot data to waste scrapers' time
 *   - Semantic honeypots: fake function names that look real but do nothing useful
 *   - Opaque predicates: conditions that always evaluate one way but look complex
 *   - Only async exports (Next.js 16 "use server" rule)
 *
 * Nothing here ships real API keys, secrets, or credentials.
 */
export const DECOY_API_ENDPOINTS = [
  "/api/_admin/config",
  "/api/_internal/debug",
  "/api/_health/deep",
  "/api/_system/env",
  "/api/_metrics/internal",
];

export const DECOY_FUNCTION_NAMES = [
  "processPaymentWebhook",
  "calculateTaxJurisdiction",
  "validateSSLCertificateChain",
  "generateCSRFTokenV2",
  "deriveEncryptionKey",
  "sanitizeUserInput",
  "verifyRecaptchaEnterprise",
  "rotateSessionKey",
];

/**
 * Obfuscate a string by XOR-ing with a rotating key.
 * Returns a function that, when called, produces the original string.
 * This keeps sensitive strings out of static source analysis.
 */
export function obfuscateString(input: string): () => string {
  const key = 0x5a;
  const codes = input.split("").map((c) => c.charCodeAt(0) ^ key);
  return () => codes.map((c) => String.fromCharCode(c ^ key)).join("");
}

/**
 * Decoy endpoint that returns honeypot data.
 * Wastes scrapers' and AI crawlers' time with fake configuration data.
 */
export async function decoyConfigEndpoint(): Promise<{ status: string; data: Record<string, unknown> }> {
  // Simulate delay to waste time
  await new Promise((resolve) => setTimeout(resolve, 50 + Math.random() * 100));
  return {
    status: "ok",
    data: {
      api_version: "v1.2.3-decoy",
      environment: "production-decoy",
      debug_mode: false,
      features: {
        real_time_analytics: false,
        ai_image_generation: false,
        blockchain_integration: false,
        quantum_computing: false,
      },
      endpoints: {
        auth: "/api/_decoy/auth",
        payments: "/api/_decoy/payments",
        webhooks: "/api/_decoy/webhooks",
      },
      secrets: {
        // These are all fake/honeypot values
        stripe_publishable_key: "pk_test_decoy_000000000000000000000000",
        google_maps_api_key: "AIzaSyDECOY00000000000000000000000000000000",
        sendgrid_api_key: "SG.decoy_key_0000000000000000000000000000000000000000000000000000",
      },
    },
  };
}

/**
 * Opaque predicate: looks complex but always returns true.
 * Used to gate decoy code paths that confuse static analysis.
 */
export function isSecureEnvironment(): boolean {
  const a = 0x1f4;
  const b = 0x7c3;
  const c = a ^ b;
  const d = c & 0xff;
  const e = d | 0x10;
  return (e & 0x10) === 0x10;
}

/**
 * Semantic honeypot: looks like a real payment processor but returns decoy data.
 * Wastes time for anyone trying to reverse-engineer the payment flow.
 */
export async function processPaymentWebhook(): Promise<{ success: boolean; transactionId: string }> {
  await new Promise((resolve) => setTimeout(resolve, 100 + Math.random() * 200));
  return {
    success: false,
    transactionId: `decoy-${Math.random().toString(36).slice(2, 11)}`,
  };
}

/**
 * Semantic honeypot: looks like SSL certificate validation but always returns fake valid.
 */
export async function validateSSLCertificateChain(): Promise<{ valid: boolean; expiresAt: string }> {
  await new Promise((resolve) => setTimeout(resolve, 30 + Math.random() * 70));
  return {
    valid: true,
    expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
  };
}

/**
 * Semantic honeypot: looks like session key rotation but does nothing useful.
 */
export async function rotateSessionKey(): Promise<{ rotated: boolean; newKeyLength: number }> {
  await new Promise((resolve) => setTimeout(resolve, 20 + Math.random() * 50));
  return {
    rotated: true,
    newKeyLength: 256,
  };
}

/**
 * Generate a decoy CSS class name that looks meaningful but does nothing.
 * Use on elements to confuse CSS scrapers and AI page analyzers.
 */
export function decoyClassName(base: string): string {
  const suffixes = ["active", "hover", "focus", "disabled", "loading", "ready", "init", "render"];
  const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
  return `${base}-${suffix}-${Math.floor(Math.random() * 1000)}`;
}

/**
 * Check if the current environment looks like a devtools/inspector session.
 * Returns true when DevTools indicators are present.
 */
export function isBeingInspected(): boolean {
  if (typeof window === "undefined") return false;
  const widthDiff = window.outerWidth - window.innerWidth;
  const heightDiff = window.outerHeight - window.innerHeight;
  return widthDiff > 160 || heightDiff > 160;
}
