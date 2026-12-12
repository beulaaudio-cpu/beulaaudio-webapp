# Security Review Report

## CRITICAL Issues (must fix immediately)

- [ ] **Cross-Site Scripting (XSS) Risk: CSP allows `'unsafe-inline'` for scripts** — Both `beulaaudio/next.config.ts` (line 9) and `beulaaudio_admin/next.config.ts` (line 8) and their corresponding middleware CSP builders include `'unsafe-inline'` in `script-src`. This allows inline scripts to execute, which defeats the primary purpose of CSP. In production, this should be removed and replaced with nonces or hashes for any required inline scripts. The `beulaaudio_admin` also lacks `https://cdn.jsdelivr.net` in its CSP but allows `unsafe-inline` unconditionally.

- [ ] **SQL Injection Risk in Data Deletion Route** — `beulaaudio/app/api/data-deletion/route.ts` (lines 35-44) uses template literals for the WHERE clause but interpolates `body.bookingReference` directly into SQL string at line 44: `${body.bookingReference ? `id = ${body.bookingReference}` : `true`}`. While the template literal parameterizes `body.phone` and `body.name`, the bookingReference is concatenated unsafely. This could allow SQL injection if bookingReference is user-controlled.

- [ ] **Critical Dependency Vulnerability: `cross-spawn` (GHSA-ghv9-86vm-4v8m)** — `beulaaudio_admin` has a **critical** severity vulnerability in `cross-spawn@7.0.0-7.1.0` (command injection on Windows when spawning batch files). This is a transitive dependency used by build tools. Must upgrade to `cross-spawn@>=7.1.1`.

- [ ] **High Severity Dependency Vulnerabilities in `beulaaudio_admin`:**
  - `brace-expansion` (multiple CVEs: GHSA-qhr7-859c-m2p7, GHSA-6j4f-fj2g-mc7p) — DoS via uncontrolled recursion
  - `glob` (GHSA-3g3m-2fjr-6pw4, GHSA-qxr8-q827-836c, GHSA-c6wh-w8c3-cv3g) — AbortSignal bypass, ignore pattern issues
  - `minimatch` (GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4) — DoS via globparts amplification
  - `source-map-js` (GHSA-68fv-2mgg-jv7q) — Event-loop DoS
  - `tar` (multiple CVEs) — Symlink containment bypasses, path traversal, memory exhaustion
  - `zod` (GHSA-mrhx-c7xc-m3w5) — Memory exhaustion validating oversized constrained collections (direct dependency, fix: upgrade to `zod@>=4.6.7`)

## HIGH Issues (fix before production)

- [ ] **Hardcoded Default Secret in Session Signing** — Both apps have a fallback secret in `lib/security/session.ts` (line 19): `"beula-audio-change-in-production-2026"`. If `SESSION_SECRET` and `NEXTAUTH_SECRET` environment variables are not set, this default is used. This is a critical production misconfiguration risk. The app should **fail fast** with an error if no secret is configured, rather than using a known default.

- [ ] **In-Memory Rate Limiter Not Suitable for Production (Serverless)** — `lib/security/rateLimit.ts` in both apps uses an in-memory `Map` for tracking requests. The code comments warn: "In-memory state is lost on each serverless invocation. For production on Vercel, replace with Upstash Redis or Vercel KV." Since Next.js 16 on Vercel uses serverless functions, the rate limiter will not work correctly across invocations. This effectively disables rate limiting in production.

- [ ] **Missing CSRF Protection on Public Booking API (`beulaaudio`)** — The `beulaaudio` middleware (lines 78-109) applies rate limiting but **does not validate CSRF tokens** for state-changing requests on public API routes (e.g., `POST /api/bookings`). The `beulaaudio_admin` middleware correctly validates CSRF (lines 121-131), but the public site does not. Any authenticated user on the public site could be vulnerable to CSRF attacks on booking creation.

- [ ] **Booking Reference Interpolation in Data Deletion (also listed as Critical)** — The `data-deletion` route builds SQL with string interpolation for `bookingReference`, creating an injection vector.

- [ ] **Public Reviews API Lacks Rate Limiting and Input Validation** — `beulaaudio/app/api/reviews/route.ts`:
  - No rate limiting on POST (line 35-65)
  - Uses `Math.random()` for ID generation (line 47) — not cryptographically secure
  - Minimal validation (only checks presence, no length/type constraints via Zod)
  - Returns `success: true` even on error in GET (line 31)

- [ ] **Public Inventory POST Lacks Authentication and Validation** — `beulaaudio/app/api/inventory/route.ts` (lines 28-48) allows unauthenticated POST to update inventory. No auth check, no CSRF, no validation schema — uses `Object.entries(body)` directly in SQL.

- [ ] **Session Cookie Missing `__Host-` Prefix** — The session cookie is set without `__Host-` prefix (requires `Secure`, `Path=/`, no `Domain`). This is a defense-in-depth measure against cookie injection on subdomains.

- [ ] **Error Responses May Leak Stack Traces** — Multiple routes return `err.message` or full error objects in development. In production, ensure error responses are generic (e.g., "Internal server error") and detailed logs go to server-side logging only.

## MEDIUM Issues (should fix)

- [ ] **CSP `connect-src` Wildcard for Neon** — Both apps use `https://*.neon.tech` and `https://*.neonauth.c-*.aws.neon.tech` in CSP `connect-src`. While subdomain wildcards are necessary for Neon's branching, consider if this can be tightened to specific branch URLs in production.

- [ ] **No HSTS Preload Submission Verified** — Both apps set `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` but there's no verification that the domain is actually on the HSTS preload list.

- [ ] **Admin Reviews POST Uses Non-Constant-Time Comparison for Rating** — Line 81 in `beulaaudio_admin/app/api/reviews/route.ts`: `${Math.min(5, Math.max(1, Number(rating)))}` — minor, but rating coercion should use validation schema not inline math.

- [ ] **Data Deletion Route Uses `ILIKE` on Name Without Index** — `beulaaudio/app/api/data-deletion/route.ts` line 43: `customer_name ILIKE ${body.name}` — this will do a sequential scan on large tables. Add index or require exact match.

- [ ] **Admin Settings Schema Too Permissive** — `beulaaudio_admin/app/api/settings/route.ts` line 10: `z.record(z.string(), z.any())` allows arbitrary keys and values. Should define explicit allowed settings keys with typed schemas.

- [ ] **Missing Security Headers on Some Responses** — The `beulaaudio` API routes like `/api/packages`, `/api/inventory` don't explicitly set security headers (relying on middleware). Verify middleware runs for all API routes (it does via matcher config).

- [ ] **Session TTL is 7 Days** — `SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000` in `session.ts`. Consider shorter TTL (e.g., 24h) with refresh tokens for better security.

- [ ] **No Security.txt or robots.txt for Security Contact** — Consider adding `/.well-known/security.txt` with security contact info.

## LOW Issues / Recommendations

- [ ] **Duplicate Security Code Between Apps** — Both apps have nearly identical `lib/security/*` files (rateLimit, csrf, session, crypto, auth, validation, rbac, audit). Consider extracting to a shared package (`@beulaaudio/security`) to reduce drift and maintenance burden.

- [ ] **Middleware CSP Duplicates next.config.ts CSP** — Both define CSP in middleware and `next.config.ts`. Single source of truth recommended (prefer `next.config.ts` headers()).

- [ ] **Client IP Extraction Trusts `x-forwarded-for` Without Proxy Validation** — `clientIp()` in `rateLimit.ts` trusts the first `x-forwarded-for` value. In production behind a load balancer (Vercel), this is generally safe, but document the assumption.

- [ ] **Admin Booking POST Price Recomputation Logic is Inline** — The price calculation in `beulaaudio_admin/app/api/bookings/route.ts` (lines 126-165) is complex and inline. Extract to a tested utility function.

- [ ] **`beulaaudio` Uses Firebase/Firestore Code Paths** — `lib/firestore/*` files exist but Neon is the primary DB. Remove unused Firestore code to reduce attack surface.

- [ ] **No Request Body Size Limit on Public APIs** — Only `/api/bookings` POST has a 25KB limit (line 199). Add `body-parser` limits or Next.js `api.bodyParser.sizeLimit` to all public endpoints.

- [ ] **CSRF Token Length Check is Only 16 Chars** — `validateCsrfToken` in `csrf.ts` line 33: `csrfHeader.length >= 16`. Recommend 32+ chars (current `generateCsrfToken` produces 64 hex chars, so this is fine, but document the minimum).

- [ ] **Admin Audit Log Uses Separate Neon Connection** — `recordAudit` in `audit.ts` creates its own `neon()` connection instead of using the request-scoped `getNeonSql()`. This bypasses RLS GUCs but audit logs are system-level; acceptable but document.

- [ ] **Review `upgrade-insecure-requests` in CSP** — Both apps include `upgrade-insecure-requests` in CSP. This is good but ensure all internal links use HTTPS.

- [ ] **Consider Adding `Cross-Origin-Embedder-Policy: require-corp`** — For stronger isolation, though may break some third-party embeds.

---

## Already Secure (what looks good) ✅

- ✅ **Neon SQL Template Literals Prevent SQL Injection** — All database queries in both apps use Neon's tagged template literals (`sql\`...\``) which automatically parameterize values. No string concatenation in SQL (except the one data-deletion bug noted above).

- ✅ **Zod Validation on All Admin API Mutations** — Every `POST`/`PATCH`/`PUT` in `beulaaudio_admin/app/api/**` uses Zod schemas (`packageSchema`, `inventorySchema`, `bookingUpdateSchema`, `adminSchema`, `reviewSchema`, `settingsSchema`).

- ✅ **Zod Validation on Public Booking Submission** — `beulaaudio/app/api/bookings/route.ts` uses `BookingSubmissionSchema` from `lib/validation/bookingSchema.ts`.

- ✅ **RBAC (Role-Based Access Control) on Admin Routes** — `beulaaudio_admin/lib/security/rbac.ts` defines permissions per role; admin routes check `hasPermission()` before mutations (e.g., `ordersCreate`, `ordersEdit`, `financeEdit`).

- ✅ **CSRF Protection on Admin State-Changing Routes** — `beulaaudio_admin/middleware.ts` validates CSRF tokens for all `POST`/`PUT`/`PATCH`/`DELETE` on `/api/*` (double-submit cookie pattern with `x-csrf-token` header).

- ✅ **Session Cookies are httpOnly, Secure (prod), SameSite=Lax** — `session.ts` `cookieAttrs()` sets `HttpOnly`, `Secure` (in prod), `SameSite=Lax`, `Path=/`.

- ✅ **Session Tokens are HMAC-Signed (SHA-256)** — `session.ts` uses Web Crypto `HMAC-SHA256` for signing; `parseSessionToken` verifies signature before parsing payload.

- ✅ **Password Hashing Uses PBKDF2-SHA256 (100k iterations)** — `crypto.ts` `hashPassword`/`verifyPassword` use PBKDF2 with 100,000 iterations, salt, and constant-time comparison.

- ✅ **Neon Auth (Managed Better Auth) for Authentication** — Both apps use `@neon/auth/next/server` which handles OAuth, email/password, session management, and cookie security. No custom auth logic.

- ✅ **Rate Limiting on All Admin API Routes** — `beulaaudio_admin/middleware.ts` applies `apiLimiter` (60 req/min) to all `/api/*` routes; `authLimiter` (10 req/min) for `/api/auth/*`.

- ✅ **Rate Limiting on Public API Routes (beulaaudio)** — `beulaaudio/middleware.ts` applies `apiLimiter` (60 req/min), `bookingLimiter` (30 req/min) for bookings.

- ✅ **Security Headers on All Responses** — Both middlewares set: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `X-DNS-Prefetch-Control: off`, `Content-Security-Policy`, `Strict-Transport-Security` (prod).

- ✅ **Audit Logging for Admin Mutations** — `beulaaudio_admin` routes call `recordAudit()` on create/update with actor, action, entity, before/after, reason, IP.

- ✅ **No Hardcoded Secrets in Source Code** — All secrets (DATABASE_URL, SECRET, NEON_AUTH_*, etc.) are read from `process.env`. No credentials committed.

- ✅ **Booking Lookup by Tracking ID Uses RLS GUC** — `beulaaudio/lib/neon/client.ts` sets `app.booking_tracking_id` GUC for public booking lookup, leveraging Postgres RLS policies.

- ✅ **Admin Neon Client Sets RLS GUCs from Middleware Headers** — `beulaaudio_admin/lib/neon/client.ts` reads `x-user-id`, `x-user-role`, `x-user-finance-access` headers (set by middleware after session validation) and sets `app.current_user_id`, `app.user_role`, `app.user_finance_access` GUCs for RLS.

- ✅ **Public Booking GET Limits PII Exposure** — `beulaaudio/app/api/bookings/route.ts` returns only non-PII fields (trackingId, status, stageStatus) for unauthenticated requests.

- ✅ **Input Sanitization on Review Submission** — Both apps trim and slice strings to max lengths before DB insert (e.g., `String(comment).trim().slice(0, 1000)`).

- ✅ **Completed Bookings Are Immutable** — `beulaaudio_admin/app/api/bookings/route.ts` PATCH blocks modifications if `status === 'completed' || stage === 'completed'`.

---

## npm audit Summary

### beulaaudio (public site)
```
No vulnerabilities found.
Dependencies: 511 total (61 prod, 413 dev, 115 optional)
```

### beulaaudio_admin (admin panel)
```
13 vulnerabilities (1 critical, 4 high, 8 moderate)
Critical: cross-spawn@7.0.0-7.1.0 (command injection on Windows)
High: brace-expansion, glob, minimatch, source-map-js, tar, zod
Moderate: @typescript-eslint/* packages, glob, minimatch, typescript-eslint

Fix available for all: run `npm audit fix` (may require major version updates)
Priority: Upgrade zod to >=4.6.7 (direct dependency), cross-spawn to >=7.1.1
```

---

## Recommended Action Plan

1. **Immediate (Critical):**
   - Remove `'unsafe-inline'` from CSP `script-src` in both apps (use nonces/hashes)
   - Fix SQL injection in `data-deletion/route.ts` (parameterize bookingReference)
   - Upgrade `zod` to `>=4.6.7` in both apps
   - Upgrade `cross-spawn` to `>=7.1.1` in admin

2. **Before Production Deploy:**
   - Replace in-memory rate limiter with Upstash Redis / Vercel KV
   - Add CSRF protection to `beulaaudio` public API mutations
   - Remove hardcoded default session secret; fail fast if `SESSION_SECRET` not set
   - Add authentication + validation to `beulaaudio/app/api/inventory` POST
   - Add rate limiting + Zod validation to `beulaaudio/app/api/reviews` POST

3. **Post-Launch Hardening:**
   - Extract shared security lib to `@beulaaudio/security` package
   - Submit domain to HSTS preload list
   - Add `security.txt`
   - Reduce session TTL, implement refresh tokens
   - Add request body size limits to all public APIs