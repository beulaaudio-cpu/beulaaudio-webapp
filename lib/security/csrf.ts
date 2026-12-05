

import { CSRF_COOKIE_NAME } from "./session";

/**
 * Beula Audio — CSRF protection (double-submit cookie).
 *
 * The CSRF cookie is NOT httpOnly so client JS can read it and include it
 * in an X-CSRF-Token header. Cross-origin requests cannot set custom headers
 * without a CORS preflight, which we don't allow, so this blocks forged
 * cross-origin form/fetch submissions.
 */

/**
 * Validates CSRF for state-changing requests.
 * method: HTTP method (GET/HEAD/OPTIONS are exempt)
 * headers: request headers (for x-csrf-token)
 * cookies: cookie store (for beula_csrf)
 */
export async function validateCsrfToken(
  method: string,
  headers: { get: (name: string) => string | null },
  cookies: { get: (name: string) => { value: string } | undefined }
): Promise<boolean> {
  if (["GET", "HEAD", "OPTIONS"].includes(method.toUpperCase())) {
    return true;
  }

  const csrfCookie = cookies.get(CSRF_COOKIE_NAME);
  const csrfHeader = headers.get("x-csrf-token");

  if (!csrfCookie || !csrfHeader) return false;
  return csrfCookie.value === csrfHeader && csrfHeader.length >= 16;
}

/**
 * Set-Cookie header string for the CSRF token.
 * Not httpOnly — client JS reads it to set the X-CSRF-Token header.
 */
export async function createCsrfCookie(token: string, isSecure: boolean): Promise<string> {
  const parts = [`${CSRF_COOKIE_NAME}=${token}`, "Path=/", "SameSite=Lax"];
  if (isSecure) parts.push("Secure");
  return parts.join("; ");
}
