"use server";

/**
 * Beula Audio — Neon Auth Server Instance
 *
 * Provider configuration (email/password, Google OAuth) is managed in the
 * Neon Auth dashboard, not in code. This file only sets up the base URL,
 * cookie secret, and logging.
 */

import { createNeonAuth } from "@neon/auth/next/server";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not configured. Set it in .env.local or Vercel environment variables.`);
  }
  return value;
}

const globalForAuth = globalThis as unknown as {
  __beulaNeonAuth?: ReturnType<typeof createNeonAuth>;
};

function buildAuth() {
  const baseUrl = required("NEON_AUTH_BASE_URL");
  const secret = required("SECRET");
  if (secret.length < 32) {
    throw new Error("SECRET must be at least 32 characters.");
  }

  return createNeonAuth({
    baseUrl,
    cookies: {
      secret,
      sessionDataTtl: 300,
    },
    logLevel: process.env.NODE_ENV === "production" ? "warn" : "debug",
  });
}

export async function getAuth() {
  if (!globalForAuth.__beulaNeonAuth) {
    globalForAuth.__beulaNeonAuth = buildAuth();
  }
  return globalForAuth.__beulaNeonAuth;
}

export type NeonAuth = ReturnType<typeof getAuth>;
