"use server";

/**
 * Beula Audio — Server-side Session Validation
 *
 * Used by Server Actions and API routes that need to verify the current user
 * without going through the full Better Auth handler (which is for the catch-all
 * /api/auth/* routes). This reads the session cookie directly.
 */

import { cookies } from "next/headers";
import { parseSessionToken, SESSION_COOKIE_NAME } from "@/lib/security/session";
import { AuthSession } from "@/lib/security/auth";

/**
 * Gets the current user's session from the cookie.
 * Returns null if no valid session exists.
 * Use this in Server Actions and API routes that need user identity.
 */
export async function getServerSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);
  if (!sessionCookie?.value) return null;

  try {
    return await parseSessionToken(sessionCookie.value);
  } catch {
    return null;
  }
}

/**
 * Requires a valid session. Throws if not authenticated.
 * Use this in Server Actions that must have a logged-in user.
 */
export async function requireServerSession(): Promise<AuthSession> {
  const session = await getServerSession();
  if (!session) {
    throw new Error("UNAUTHENTICATED");
  }
  return session;
}

/**
 * Requires a staff session (admin/manager/staff). Throws if not authorized.
 */
export async function requireStaffSession(): Promise<AuthSession> {
  const session = await requireServerSession();
  const { isStaff } = await import("@/lib/security/auth");
  if (!(await isStaff(session))) {
    throw new Error("FORBIDDEN");
  }
  return session;
}