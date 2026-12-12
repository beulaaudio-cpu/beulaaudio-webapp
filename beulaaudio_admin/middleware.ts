import { NextResponse, type NextRequest } from "next/server";
import { parseSessionToken } from "@/lib/security/session";
import { apiLimiter, authLimiter, clientIp } from "@/lib/security/rateLimit";
import { validateCsrfToken } from "@/lib/security/csrf";
import { SESSION_COOKIE_NAME, CSRF_COOKIE_NAME } from "@/lib/security/session";

const isSecure = process.env.NODE_ENV === "production";

// Public paths in admin: only login page and all auth API routes (Better Auth catch-all)
const PUBLIC_PATHS = new Set([
  "/login",
  "/_next/static",
  "/_next/image",
  "/favicon.ico",
]);

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.has(pathname)) return true;
  // All /api/auth/* paths are public (Better Auth handles login, logout, session, etc.)
  if (pathname.startsWith("/api/auth")) return true;
  if (pathname.startsWith("/_next")) return true;
  if (pathname.match(/\.(js|css|woff2|png|jpg|jpeg|svg|ico|glb|gltf|json)$/i)) return true;
  return false;
}

function buildCsp(): string {
  const isDev = process.env.NODE_ENV !== "production";
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    `connect-src 'self' https://*.neon.tech https://*.neonauth.c-*.aws.neon.tech${isDev ? " ws://localhost:* http://localhost:*" : ""}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}

function setSecurityHeaders(response: NextResponse): void {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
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

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip = clientIp(request.headers);

  // --- Public paths ---
  if (isPublicPath(pathname)) {
    const response = NextResponse.next();
    setSecurityHeaders(response);
    return response;
  }

  // --- Login page: allow but redirect if already authenticated ---
  if (pathname === "/login") {
    const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME);
    if (sessionCookie) {
      const session = await parseSessionToken(sessionCookie.value);
      if (session) {
        return NextResponse.redirect(new URL("/", request.url));
      }
    }
    const response = NextResponse.next();
    setSecurityHeaders(response);
    return response;
  }

  // --- All other admin routes require authentication ---
  // Rate limit
  const limiter = pathname.startsWith("/api/auth/") ? authLimiter : apiLimiter;
  const rate = limiter.check(`${ip}:${pathname}`);
  if (!rate.allowed) {
    const response = NextResponse.json(
      { success: false, error: "Rate limited", code: "RATE_LIMITED", retryAfter: rate.resetAt },
      { status: 429 }
    );
    setSecurityHeaders(response);
    return response;
  }

  // Session check
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME);
  if (!sessionCookie) {
    if (pathname.startsWith("/api/")) {
      const response = NextResponse.json(
        { success: false, error: "Authentication required", code: "UNAUTHENTICATED" },
        { status: 401 }
      );
      setSecurityHeaders(response);
      return response;
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const session = await parseSessionToken(sessionCookie.value);
  if (!session) {
    if (pathname.startsWith("/api/")) {
      const response = NextResponse.json(
        { success: false, error: "Invalid or expired session", code: "SESSION_INVALID" },
        { status: 401 }
      );
      setSecurityHeaders(response);
      return response;
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // CSRF for state-changing API requests
  if (pathname.startsWith("/api/") && ["POST", "PUT", "PATCH", "DELETE"].includes(request.method)) {
    if (!validateCsrfToken(request.method, request.headers, request.cookies)) {
      const response = NextResponse.json(
        { success: false, error: "CSRF token missing or invalid", code: "CSRF_INVALID" },
        { status: 403 }
      );
      setSecurityHeaders(response);
      return response;
    }
  }

  const response = NextResponse.next();
  setSecurityHeaders(response);
  response.headers.set("X-RateLimit-Remaining", String(rate.remaining));
  response.headers.set("X-RateLimit-Reset", String(Math.ceil(rate.resetAt / 1000)));
  // Inject user info into headers for downstream API routes
  response.headers.set("X-User-Id", session.userId);
  response.headers.set("X-User-Email", session.email);
  response.headers.set("X-User-Role", session.role);
  if (session.financeAccess) response.headers.set("X-User-Finance-Access", "true");

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico|glb|gltf)$).*)",
  ],
};
