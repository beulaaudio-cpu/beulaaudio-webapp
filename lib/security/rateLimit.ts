/**
 * Beula Audio — Rate limiting.
 *
 * In-memory rate limiter keyed by identifier (IP, user ID, etc.).
 * WARNING: In-memory state is lost on each serverless invocation.
 * For production on Vercel, replace with Upstash Redis or Vercel KV.
 *
 * Each tracker maintains a sliding window of timestamps.
 */

interface WindowEntry {
  timestamps: number[];
}

class RateLimiter {
  private windows = new Map<string, WindowEntry>();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests: number, windowMs: number) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  /**
   * Checks if the request is allowed. Returns { allowed, remaining, resetAt }.
   * Increments the counter if allowed.
   */
  check(key: string): { allowed: boolean; remaining: number; resetAt: number } {
    const now = Date.now();
    const entry = this.windows.get(key) || { timestamps: [] };

    // Remove timestamps outside the window
    entry.timestamps = entry.timestamps.filter((t) => now - t < this.windowMs);

    const resetAt = entry.timestamps.length > 0
      ? entry.timestamps[0] + this.windowMs
      : now + this.windowMs;

    if (entry.timestamps.length >= this.maxRequests) {
      return { allowed: false, remaining: 0, resetAt };
    }

    entry.timestamps.push(now);
    this.windows.set(key, entry);

    // Periodic cleanup to prevent memory growth
    if (this.windows.size > 5000) {
      const oldest = Math.max(0, now - this.windowMs * 2);
      for (const [k, v] of this.windows.entries()) {
        v.timestamps = v.timestamps.filter((t) => t > oldest);
        if (v.timestamps.length === 0) this.windows.delete(k);
      }
    }

    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - entry.timestamps.length),
      resetAt,
    };
  }
}

/**
 * Extract client IP from request headers.
 */
export async function clientIp(headers: { get: (name: string) => string | null }): Promise<string> {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return headers.get("x-real-ip") ?? "unknown";
}

/**
 * Pre-configured rate limiters for common use cases.
 */
export const authLimiter = new RateLimiter(10, 60_000);      // 10 req/min for auth
export const apiLimiter = new RateLimiter(60, 60_000);       // 60 req/min for general API
export const bookingLimiter = new RateLimiter(30, 60_000);   // 30 req/min for bookings
export const adminLimiter = new RateLimiter(120, 60_000);    // 120 req/min for admin
