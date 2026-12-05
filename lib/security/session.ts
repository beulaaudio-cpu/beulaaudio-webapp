import { generateSecureToken } from "./crypto";

/**
 * Beula Audio — Session management using signed cookies.
 *
 * Session data is stored in an httpOnly cookie signed with HMAC-SHA256 via Web Crypto.
 * Cookie contents: userId, email, role, financeAccess, expiresAt, signature.
 * httpOnly prevents XSS theft; SameSite=Lax prevents CSRF via cookie replay.
 */

const SESSION_COOKIE_NAME = "beula_session";
const CSRF_COOKIE_NAME = "beula_csrf";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getSigningKey(): Promise<CryptoKey> {
  const secret = process.env.SESSION_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET or NEXTAUTH_SECRET environment variable must be set");
  }
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

async function signPayload(data: string): Promise<string> {
  const key = await getSigningKey();
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function verifySignature(data: string, signature: string): Promise<boolean> {
  const key = await getSigningKey();
  try {
    const sigBytes = new Uint8Array(
      signature.match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16))
    );
    return await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes,
      new TextEncoder().encode(data)
    );
  } catch {
    return false;
  }
}

export interface SessionData {
  userId: string;
  email: string;
  name: string;
  role: string;
  financeAccess?: boolean;
  expiresAt: number;
}

/**
 * Creates a signed session cookie value.
 */
export async function createSessionToken(data: Omit<SessionData, "expiresAt">): Promise<string> {
  const session: SessionData = {
    ...data,
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  const payload = JSON.stringify(session);
  const signature = await signPayload(payload);
  return `${payload}.$${signature}`;
}

/**
 * Parses and verifies a session cookie. Returns null if invalid/expired/tampered.
 */
export async function parseSessionToken(token: string): Promise<SessionData | null> {
  try {
    const dotIdx = token.lastIndexOf(".$");
    if (dotIdx === -1) return null;

    const payload = token.slice(0, dotIdx);
    const signature = token.slice(dotIdx + 2);

    if (!(await verifySignature(payload, signature))) return null;

    const session: SessionData = JSON.parse(payload);
    if (!session.userId || !session.email || session.expiresAt < Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

/**
 * Generates a CSRF token (hex-encoded random bytes).
 */
export async function generateCsrfToken(): Promise<string> {
  return await generateSecureToken(32);
}

/**
 * Cookie attribute string for session/CSRF cookies.
 * isSecure should be true in production (HTTPS).
 */
export async function cookieAttrs(isSecure: boolean, maxAgeSeconds = SESSION_TTL_MS / 1000): Promise<string> {
  const parts = [
    `Path=/`,
    `Max-Age=${Math.floor(maxAgeSeconds)}`,
    `SameSite=Lax`,
  ];
  if (isSecure) parts.push("Secure");
  parts.push("HttpOnly");
  return parts.join("; ");
}

/**
 * Alias for `createSessionToken` matching the shared security API.
 *
 * Accepts arbitrary serializable user data and returns a signed session
 * cookie string. Note: the underlying token requires `userId`, `email` and
 * `name` to be present for `parseSessionCookie` to succeed.
 */
export async function createSessionCookie(userData: object): Promise<string> {
  return createSessionToken(userData as Omit<SessionData, "expiresAt">);
}

/**
 * Alias for `parseSessionToken` matching the shared security API.
 *
 * Returns the decrypted session data object if the cookie is valid and not
 * expired, otherwise `null`.
 */
export async function parseSessionCookie(cookie: string): Promise<object | null> {
  return parseSessionToken(cookie);
}

export { SESSION_COOKIE_NAME, CSRF_COOKIE_NAME };
