# lib/api — API Client Layer (EGM Contract)

## Interface

Public functions, exports, and API surface:

- `publicApi` — Object of public (no-auth-required) API endpoints, all same-origin under `/api`:
  - `packages()` — GET `/packages`, returns `{ success, packages }`. [lib/api/client.ts:publicApi.packages]
  - `inventory()` — GET `/inventory`, returns `{ success, items }`. [lib/api/client.ts:publicApi.inventory]
  - `reviews()` — GET `/reviews`, returns `{ success, reviews }`. [lib/api/client.ts:publicApi.reviews]
  - `availability(date, category, packageId?)` — GET `/availability`, returns availability result. [lib/api/client.ts:publicApi.availability]
  - `createBooking(payload)` — POST `/bookings`, returns `{ success, bookingId, trackingId, totalPrice?, isCustomQuote?, message? }`. [lib/api/client.ts:publicApi.createBooking]
  - `trackBooking(trackingId)` — GET `/bookings?trackingId=...`, returns `{ success, booking }`. [lib/api/client.ts:publicApi.trackBooking]
  - `requestDataDeletion(email, reason?)` — POST `/data-deletion`, returns `{ success, requestId }`. [lib/api/client.ts:publicApi.requestDataDeletion]
- `isAuthError(err)` — Type guard for auth errors (`UNAUTHENTICATED`, `FORBIDDEN`, `CSRF_INVALID`). [lib/api/client.ts:isAuthError]
- `isRateLimited(err)` — Type guard for rate-limited errors (`RATE_LIMITED:...`). [lib/api/client.ts:isRateLimited]

## Invariants

- All requests are same-origin under `API_BASE = "/api"`; no `NEXT_PUBLIC` base URL is used. [lib/api/client.ts:API_BASE]
- CSRF token (`beula_csrf` cookie) is injected as `X-CSRF-Token` header for state-changing methods (POST, PUT, PATCH, DELETE). [lib/api/client.ts:buildHeaders]
- Requests include `credentials: "include"` so session and CSRF cookies are sent. [lib/api/client.ts:apiFetch]
- On 401, dispatches `beula:auth-expired` window event and throws `"UNAUTHENTICATED"`. [lib/api/client.ts:apiFetch]
- On 403 with `CSRF_INVALID` code, dispatches `beula:csrf-failed` window event. [lib/api/client.ts:apiFetch]
- On 429, throws `RATE_LIMITED: retry after <N>s`. [lib/api/client.ts:apiFetch]
- Admin calls are not made from the public site; admin endpoints live in `beulaaudio_admin`. [lib/api/client.ts:119-121]

## Side Effects

- `apiFetch` performs `fetch()` to same-origin `/api/*` endpoints with cookies included. [lib/api/client.ts:apiFetch]
- On 401, dispatches `beula:auth-expired` `CustomEvent` on `window`. [lib/api/client.ts:apiFetch]
- On 403 CSRF_INVALID, dispatches `beula:csrf-failed` `CustomEvent` on `window`. [lib/api/client.ts:apiFetch]
- Reads `beula_csrf` cookie via `document.cookie` for CSRF header injection. [lib/api/client.ts:buildHeaders]
