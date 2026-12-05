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
 * For public API routes that need to query bookings by tracking_id,
 * the middleware sets `x-booking-tracking-id` header which we use to
 * set the `app.booking_tracking_id` GUC for the RLS policy.
 */
export function getNeonSql(request?: Request | { headers: Headers }) {
  const url = getDatabaseUrl();
  const sql = neon(url);

  if (!request) return sql;

  const headers = request.headers instanceof Headers ? request.headers : new Headers(request.headers);
  
  // Extract tracking ID for public booking lookup (RLS policy)
  const trackingId = headers.get("x-booking-tracking-id");

  // Validate trackingId against a safe pattern to prevent SQL injection
  // via the SET LOCAL GUC statement. Only allow alphanumeric, dashes, underscores.
  const TRACKING_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
  const isValidTrackingId = trackingId && TRACKING_ID_PATTERN.test(trackingId);

  const originalSql = sql;
  
  return async (strings: TemplateStringsArray, ...values: any[]) => {
    const gucs: string[] = [];
    if (isValidTrackingId && trackingId) gucs.push(`SET LOCAL app.booking_tracking_id = '${trackingId}'`);

    if (gucs.length > 0) {
      await originalSql`${gucs.join("; ")}`;
    }

    return originalSql(strings, ...values);
  };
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
