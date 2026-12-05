"use server";

/**
 * Beula Audio — API Auth Guard
 *
 * Use this in API routes to enforce authentication and CSRF protection.
 *
 * Usage:
 *   import { requireAuth } from "@/lib/auth/api-guard";
   *
   * export async function GET(req: NextRequest) {
 *   const session = await requireAuth(req);
 *   if (!result.session || result.response) {
 *     return result.response;
 *   }
 *   // ... proceed with authenticated logic using result.session
 * }
 *
 * For POST/PUT/PATCH/DELETE:
 *   const result = await requireAuthWithCsrf(req);
 *   if (!result.session || result.response) {
 *     return result.response;
 *   }
 *   // ... proceed with authenticated + CSRF-validated logic
 */

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/server-session";
import { validateCsrfToken } from "@/lib/security/csrf";

export interface AuthGuardResult {
  session: Awaited<ReturnType<typeof getServerSession>> | null;
  response: Response | undefined;
}

/**
 * Requires authentication for API routes.
 * Returns the session if authenticated, or a NextResponse error if not.
 */
export async function requireAuth(req: Request): Promise<AuthGuardResult> {
  const session = await getServerSession();
  if (!session) {
    return {
      session: null,
      response: NextResponse.json(
        { success: false, error: "Authentication required", code: "UNAUTHENTICATED" },
        { status: 401 },
      ),
    };
  }
  return { session, response: undefined };
}

/**
 * Requires authentication and CSRF token for state-changing requests.
 * Use this for POST, PUT, PATCH, DELETE routes.
 */
export async function requireAuthWithCsrf(req: Request): Promise<AuthGuardResult> {
  const result = await requireAuth(req);
  if (!result.session || result.response) {
    return result;
  }

  const method = req.method.toUpperCase();
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    const cookieStore = await cookies();
    const csrfToken = req.headers.get("x-csrf-token");

    if (!validateCsrfToken(method, { get: (name: string) => cookieStore.get(name)?.value ?? null }, cookieStore)) {
      return {
        session: null,
        response: NextResponse.json(
          { success: false, error: "CSRF token required", code: "CSRF_REQUIRED" },
          { status: 403 },
        ),
      };
    }
  }

  return { session: result.session, response: undefined };
}
