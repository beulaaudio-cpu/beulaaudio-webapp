import { NextResponse, type NextRequest } from "next/server";
import { apiLimiter, bookingLimiter, clientIp } from "@/lib/security/rateLimit";

const isSecure = process.env.NODE_ENV === "production";

// Paths that are always public (no auth required)
const PUBLIC_PATHS = new Set([
  "/",
  "/api/packages",
  "/api/inventory",
  "/api/reviews",
  "/api/availability",
  "/api/bookings",
  "/track",
  "/auth",
]);

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.has(pathname)) return true;
  if (pathname.startsWith("/_next")) return true;
  if (pathname.startsWith("/api/auth")) return true; // Better Auth handles all /api/auth/* paths
  if (pathname.match(/\.(js|css|woff2|png|jpg|jpeg|svg|ico|glb|gltf|json|wasm)$/i)) return true;
  return false;
}

function buildCsp(): string {
  const isDev = process.env.NODE_ENV !== "production";
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
    `connect-src 'self' https://cdn.jsdelivr.net blob: https://*.neon.tech https://ep-wispy-lake-bd0mk0wk.neonauth.c-8.us-east-2.aws.neon.tech https://accounts.google.com https://www.googleapis.com${isDev ? " ws://localhost:* http://localhost:*" : ""}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}

function setSecurityHeaders(response: NextResponse): void {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  response.headers.set("X-DNS-Prefetch-Control", "off");
  response.headers.set("Content-Security-Policy", buildCsp());
  if (isSecure) {
    response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  }
}

// CSRF validation for state-changing requests
async function validateCsrf(request: NextRequest): Promise<NextResponse | null> {
  // Only protect state-changing methods
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return null;
  // Only protect API routes (not static files or auth routes)
  if (!request.nextUrl.pathname.startsWith("/api/")) return null;
  if (request.nextUrl.pathname.startsWith("/api/auth/")) return null; // Better Auth handles its own CSRF

  const cookies = request.headers.get("cookie") || "";
  const csrfCookieMatch = cookies.match(/(?:^|; )beula_csrf=([^;]+)/);
  const csrfCookie = csrfCookieMatch ? csrfCookieMatch[1] : null;
  const csrfHeader = request.headers.get("x-csrf-token");

  if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader || csrfHeader.length < 16) {
    return NextResponse.json(
      { success: false, error: "CSRF token required", code: "CSRF_REQUIRED" },
      { status: 403 }
    );
  }
  return null;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip = await clientIp(request.headers);

  // --- CSRF validation for state-changing API requests ---
  const csrfError = await validateCsrf(request);
  if (csrfError) return csrfError;

  // --- Public paths: apply headers, allow through ---
  if (isPublicPath(pathname)) {
    const response = NextResponse.next();
    setSecurityHeaders(response);
    
    // Pass tracking ID for public booking lookup (RLS policy)
    if (pathname === "/api/bookings") {
      const { searchParams } = new URL(request.url);
      const trackingId = searchParams.get("trackingId") || searchParams.get("id");
      if (trackingId) {
        response.headers.set("x-booking-tracking-id", trackingId.trim());
      }
    }
    return response;
  }

  // --- API routes: rate limiting ---
  if (pathname.startsWith("/api/")) {
    // Skip rate limiting for auth routes (Better Auth handles its own)
    if (pathname.startsWith("/api/auth/")) {
      const response = NextResponse.next();
      setSecurityHeaders(response);
      return response;
    }

    let limiter;
    if (pathname.startsWith("/api/bookings")) {
      limiter = bookingLimiter;
    } else {
      limiter = apiLimiter;
    }

    const rate = limiter.check(`${ip}:${pathname}`);
    if (!rate.allowed) {
      const response = NextResponse.json(
        { success: false, error: "Rate limited", code: "RATE_LIMITED", retryAfter: rate.resetAt },
        { status: 429 }
      );
      setSecurityHeaders(response);
      return response;
    }

    const response = NextResponse.next();
    setSecurityHeaders(response);
    response.headers.set("X-RateLimit-Remaining", String(rate.remaining));
    response.headers.set("X-RateLimit-Reset", String(Math.ceil(rate.resetAt / 1000)));
    return response;
  }

  // --- All other routes (pages): apply headers, allow through ---
  const response = NextResponse.next();
  setSecurityHeaders(response);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico|glb|gltf|wasm)$).*)",
  ],
};