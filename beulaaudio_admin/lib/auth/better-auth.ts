"use server";

/**
 * Beula Audio Admin — Better Auth (Neon Auth / Managed Better Auth) Server Instance
 *
 * Same configuration as the website auth, but scoped to admin operations.
 * Shares the same Neon database and session cookies.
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
  __beulaAdminBetterAuth?: ReturnType<typeof createNeonAuth>;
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
  if (!globalForAuth.__beulaAdminBetterAuth) {
    globalForAuth.__beulaAdminBetterAuth = buildAuth();
  }
  return globalForAuth.__beulaAdminBetterAuth;
}

export type BetterAuth = ReturnType<typeof getAuth>;
