import { neon } from "@neondatabase/serverless";

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL || process.env.DATABASE_URL_UNPOOLED;
  if (!url) {
    throw new Error("Neon DATABASE_URL is not configured.");
  }
  return url;
}

/**
 * Creates a Neon SQL client with RLS session GUCs set from request context.
 * 
 * The RLS policies in rls_enable.sql depend on these GUCs:
 * - app.current_user_id (uuid)
 * - app.user_role (text)
 * - app.user_finance_access (boolean)
 * - app.booking_tracking_id (text) — for public booking lookup
 * - app.system_mode (boolean) — for audit log inserts
 * 
 * Usage:
 *   const sql = getNeonSql(request);
 *   const rows = await sql`SELECT * FROM bookings`;
 * 
 * Or for manual control:
 *   const sql = getNeonSql();
 *   await sql`SET LOCAL app.current_user_id = 'uuid'`;
 */
export function getNeonSql(request?: Request | { headers: Headers }) {
  const url = getDatabaseUrl();
  const sql = neon(url);

  if (!request) return sql;

  const headers = request.headers instanceof Headers ? request.headers : new Headers(request.headers);
  
  // Extract session context from middleware headers
  const userId = headers.get("x-user-id");
  const userRole = headers.get("x-user-role");
  const financeAccess = headers.get("x-user-finance-access");
  const trackingId = headers.get("x-booking-tracking-id");
  const systemMode = headers.get("x-system-mode");

  // Apply GUCs before any query on this connection
  // Note: neon() creates a new connection per query, so we wrap the query function
  const originalSql = sql;
  
  return async (strings: TemplateStringsArray, ...values: any[]) => {
    // Build SET LOCAL commands for the session
    const gucs: string[] = [];
    if (userId) gucs.push(`SET LOCAL app.current_user_id = '${userId}'`);
    if (userRole) gucs.push(`SET LOCAL app.user_role = '${userRole}'`);
    if (financeAccess) gucs.push(`SET LOCAL app.user_finance_access = '${financeAccess}'`);
    if (trackingId) gucs.push(`SET LOCAL app.booking_tracking_id = '${trackingId}'`);
    if (systemMode) gucs.push(`SET LOCAL app.system_mode = '${systemMode}'`);

    if (gucs.length > 0) {
      // Execute GUCs then the actual query in one round trip
      await originalSql`${gucs.join("; ")}`;
    }

    return originalSql(strings, ...values);
  };
}

/**
 * Creates a raw Neon SQL client without RLS GUCs (for admin tasks, migrations, etc.)
 * Use sparingly — bypasses row-level security.
 */
export function getRawNeonSql() {
  return neon(getDatabaseUrl());
}

export const neonConfig = {
  authBaseUrl: process.env.NEON_AUTH_BASE_URL,
  authJwksUrl: process.env.NEON_AUTH_JWKS_URL,
  realtimeUrl: process.env.NEON_REALTIME_URL,
  realtimeSecret: process.env.NEON_REALTIME_SECRET,
  aiGatewayBaseUrl: process.env.NEON_AI_GATEWAY_BASE_URL,
  aiGatewayToken: process.env.NEON_AI_GATEWAY_TOKEN,
  functionHostSuffix: process.env.NEON_FUNCTION_HOST_SUFFIX,
};