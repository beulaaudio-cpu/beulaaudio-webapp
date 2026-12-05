# lib/security — Security Module (EGM Contract)

## Interface

Public functions, exports, and API surface:

### validation.ts
- `emailSchema`, `phoneSchema`, `passwordSchema`, `confirmPasswordSchema`, `nameSchema`, `idSchema`, `optionalStringSchema` — Zod field-level schemas. [lib/security/validation.ts]
- `loginSchema`, `registerSchema`, `forgotPasswordSchema`, `resetPasswordSchema` — Zod composite auth schemas. [lib/security/validation.ts]
- `bookingSchema` — Simplified booking submission schema (customer contact + event essentials). [lib/security/validation.ts:bookingSchema]
- `paginationSchema` — Zod schema for paginated list requests (page/limit). [lib/security/validation.ts:paginationSchema]
- `idParamSchema` — Zod schema for ID path parameters. [lib/security/validation.ts:idParamSchema]
- `validateSchema(schema, input)` — Runs a Zod schema safely; returns `{ success, data }` or `{ success, errors }`. [lib/security/validation.ts:validateSchema]

### session.ts
- `SessionData` interface — signed session payload (userId, email, name, role, financeAccess, expiresAt). [lib/security/session.ts:SessionData]
- `createSessionToken(data)` — Creates a signed session cookie value (HMAC-SHA256). [lib/security/session.ts:createSessionToken]
- `parseSessionToken(token)` — Parses and verifies a session cookie; returns `SessionData | null`. [lib/security/session.ts:parseSessionToken]
- `generateCsrfToken()` — Generates a hex-encoded CSRF token (32 random bytes). [lib/security/session.ts:generateCsrfToken]
- `cookieAttrs(isSecure, maxAgeSeconds?)` — Builds cookie attribute string (Path, Max-Age, SameSite=Lax, optional Secure, HttpOnly). [lib/security/session.ts:cookieAttrs]
- `createSessionCookie(userData)` — Alias for `createSessionToken`. [lib/security/session.ts:createSessionCookie]
- `parseSessionCookie(cookie)` — Alias for `parseSessionToken`. [lib/security/session.ts:parseSessionCookie]
- `SESSION_COOKIE_NAME` (`"beula_session"`), `CSRF_COOKIE_NAME` (`"beula_csrf"`) — cookie name constants. [lib/security/session.ts]

### rateLimit.ts
- `RateLimiter` class — sliding-window in-memory rate limiter; `check(key)` returns `{ allowed, remaining, resetAt }`. [lib/security/rateLimit.ts:RateLimiter]
- `clientIp(headers)` — Extracts client IP from `x-forwarded-for` / `x-real-ip` headers. [lib/security/rateLimit.ts:clientIp]
- `authLimiter` — 10 req/min for auth. [lib/security/rateLimit.ts:authLimiter]
- `apiLimiter` — 60 req/min for general API. [lib/security/rateLimit.ts:apiLimiter]
- `bookingLimiter` — 30 req/min for bookings. [lib/security/rateLimit.ts:bookingLimiter]
- `adminLimiter` — 120 req/min for admin. [lib/security/rateLimit.ts:adminLimiter]

### csrf.ts
- `validateCsrfToken(method, headers, cookies)` — Validates double-submit CSRF; exempts GET/HEAD/OPTIONS. [lib/security/csrf.ts:validateCsrfToken]
- `createCsrfCookie(token, isSecure)` — Builds Set-Cookie string for `beula_csrf` (not httpOnly). [lib/security/csrf.ts:createCsrfCookie]

### crypto.ts
- `toHex(bytes)` — Encodes bytes to hex string. [lib/security/crypto.ts:toHex]
- `constantTimeCompare(a, b)` — Constant-time string comparison to prevent timing attacks. [lib/security/crypto.ts:constantTimeCompare]
- `hashPassword(password)` — PBKDF2-SHA256 hash; returns `pbkdf2$sha256$iterations$salt$hash`. [lib/security/crypto.ts:hashPassword]
- `verifyPassword(password, storedHash)` — Verifies password against stored hash (constant-time). [lib/security/crypto.ts:verifyPassword]
- `generateSecureToken(length?)` — Generates cryptographically random hex token. [lib/security/crypto.ts:generateSecureToken]

### auth.ts
- `AuthSession` interface — session shape (userId, email, name, role, financeAccess). [lib/security/auth.ts:AuthSession]
- `getSession(req)` — Extracts and verifies session from a NextRequest; returns `AuthSession | null`. [lib/security/auth.ts:getSession]
- `STAFF_ROLES` — Set of staff roles (`owner`, `admin`, `manager`, `staff`, `customer`; note `customer` excluded by `isStaff`). [lib/security/auth.ts:STAFF_ROLES]
- `isStaff(session)` — Returns true if role is in `STAFF_ROLES` and not `"customer"`. [lib/security/auth.ts:isStaff]
- `hasFinanceAccess(session)` — Returns true if `financeAccess` or role is `owner`/`admin`. [lib/security/auth.ts:hasFinanceAccess]

### egm-decoys.ts
- `EGMDecoyPing`, `GoldfishMemoryState` — decoy interfaces. [lib/security/egm-decoys.ts]
- `egmDecoyPing()` — Returns fake EGM latency data. [lib/security/egm-decoys.ts:egmDecoyPing]
- `goldfishMemory()` — Returns fake goldfish memory state snapshot. [lib/security/egm-decoys.ts:goldfishMemory]

### ecc-decoys.ts
- `ECCDecoyPublicKey`, `ECDHHandshakeResult` — decoy interfaces. [lib/security/ecc-decoys.ts]
- `eccDecoyKeys()` — Returns fake ECC public keys. [lib/security/ecc-decoys.ts:eccDecoyKeys]
- `ecdhHandshake()` — Returns fake ECDH shared secret. [lib/security/ecc-decoys.ts:ecdhHandshake]

### bla-decoys.ts
- `BLADecoyModule` interface — fake keys, codes, canary tokens, honeypots, shadow logic, opaque predicates. [lib/security/bla-decoys.ts:BLADecoyModule]
- `generateBLADecoyModule()` — Assembles all BLA deception modules. [lib/security/bla-decoys.ts:generateBLADecoyModule]
- `getDecoyApiKey()` — Returns a random fake API key. [lib/security/bla-decoys.ts:getDecoyApiKey]
- `getCanaryTokens()` — Returns canary tokens for client-side placement. [lib/security/bla-decoys.ts:getCanaryTokens]

## Invariants

- Session cookies are HMAC-SHA256 signed (`beula_session`), httpOnly, SameSite=Lax, 7-day TTL. [lib/security/session.ts]
- CSRF cookie (`beula_csrf`) is NOT httpOnly so client JS can read it; cross-origin requests cannot set custom headers without CORS preflight. [lib/security/csrf.ts]
- `validateCsrfToken` exempts GET/HEAD/OPTIONS; requires matching cookie + header with header length >= 16. [lib/security/csrf.ts:validateCsrfToken]
- `hashPassword` uses PBKDF2-SHA256 with 100,000 iterations, 16-byte salt, 32-byte key. [lib/security/crypto.ts]
- `verifyPassword` only accepts `pbkdf2` format; no legacy plaintext fallback. [lib/security/crypto.ts:verifyPassword]
- `isStaff` returns false for `"customer"` role even though `"customer"` is in `STAFF_ROLES`. [lib/security/auth.ts:isStaff]
- Rate limiter state is in-memory and lost on each serverless invocation; production should use Upstash Redis or Vercel KV. [lib/security/rateLimit.ts]
- All BLA/ECC/EGM decoy exports are synthetic — no real keys, secrets, or telemetry. [lib/security/bla-decoys.ts] [lib/security/ecc-decoys.ts] [lib/security/egm-decoys.ts]

## Side Effects

- `createSessionToken` / `parseSessionToken` use `crypto.subtle` (Web Crypto) for HMAC-SHA256 signing/verification. [lib/security/session.ts]
- `generateCsrfToken` / `generateSecureToken` use `crypto.getRandomValues`. [lib/security/session.ts] [lib/security/crypto.ts:generateSecureToken]
- `hashPassword` / `verifyPassword` use `crypto.subtle` (PBKDF2) and `crypto.getRandomValues` for salt. [lib/security/crypto.ts]
- `RateLimiter.check()` mutates the in-memory `windows` Map and performs periodic cleanup when size > 5000. [lib/security/rateLimit.ts:RateLimiter.check]
- All `*decoys.ts` modules are `"use server"` and export only async functions. [lib/security/*decoys.ts]
