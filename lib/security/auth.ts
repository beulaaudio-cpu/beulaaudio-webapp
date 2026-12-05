import { parseSessionToken } from "@/lib/security/session";
import { SESSION_COOKIE_NAME } from "@/lib/security/session";

export interface AuthSession {
  userId: string;
  email: string;
  name: string;
  role: string;
  financeAccess?: boolean;
}

/**
 * Extracts and verifies the session from a NextRequest.
 * Returns the session or null if invalid/missing.
 */
export async function getSession(req: Request): Promise<AuthSession | null> {
  const cookies = (req as any).cookies;
  const sessionCookie = cookies?.get?.(SESSION_COOKIE_NAME);
  const token = sessionCookie?.value;
  if (!token) return null;

  try {
    return await parseSessionToken(token);
  } catch {
    return null;
  }
}

export const STAFF_ROLES = new Set(["owner", "admin", "manager", "staff", "customer"]);

export async function isStaff(session: AuthSession): Promise<boolean> {
  return STAFF_ROLES.has(session.role) && session.role !== "customer";
}

export async function hasFinanceAccess(session: AuthSession): Promise<boolean> {
  return Boolean(session.financeAccess) || session.role === "owner" || session.role === "admin";
}
