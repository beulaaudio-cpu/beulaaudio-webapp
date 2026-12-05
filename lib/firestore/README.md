# lib/firestore — Data Access Layer (EGM Contract)

## Interface

Public functions, exports, and API surface:

### settings.ts
- `SiteSettings` interface — site configuration shape (contact, social, stats, sections, blocked dates, etc.). [lib/firestore/settings.ts:SiteSettings]
- `SectionKey` type — `"services" | "packages" | "instruments" | "custom" | "experience" | "reviews" | "tracking"`. [lib/firestore/settings.ts:SectionKey]
- `SECTION_KEYS` — Array of all valid section keys. [lib/firestore/settings.ts:SECTION_KEYS]
- `DEFAULT_SETTINGS` — Default site settings fallback. [lib/firestore/settings.ts:DEFAULT_SETTINGS]
- `getSiteSettings()` — Fetches settings from `/api/settings`, falls back to `DEFAULT_SETTINGS` on error. [lib/firestore/settings.ts:getSiteSettings]
- `subscribeSiteSettings(callback)` — Fetches settings once and invokes callback; returns no-op unsubscriber. [lib/firestore/settings.ts:subscribeSiteSettings]
- `updateSiteSettings(updates)` — POST `/api/settings`; returns `boolean` success. [lib/firestore/settings.ts:updateSiteSettings]

### reviews.ts
- `ReviewDoc` interface — customer review shape (id, userName, rating, comment, approved, etc.). [lib/firestore/reviews.ts:ReviewDoc]
- `FALLBACK_REVIEWS` — Empty array fallback. [lib/firestore/reviews.ts:FALLBACK_REVIEWS]
- `getApprovedReviews()` — Fetches approved reviews from `/api/reviews`; returns `ReviewDoc[]` (empty on error). [lib/firestore/reviews.ts:getApprovedReviews]
- `subscribeApprovedReviews(onReviews)` — Fetches reviews once and invokes callback; returns no-op unsubscriber. [lib/firestore/reviews.ts:subscribeApprovedReviews]
- `submitReview(review)` — POST `/api/reviews`; returns `{ success, id?, message? }`. [lib/firestore/reviews.ts:submitReview]

### packages.ts
- Re-exports `DJ_PACKAGES`, `INSTRUMENT_SETUP`, `ALL_PACKAGES`, `CUSTOM_ITEMS_CATALOG`, `EFFECT_LIGHT_OPTIONS`, `TRANSPORT_DISCLAIMER`, `formatINR` from `../data/packages`. [lib/firestore/packages.ts]
- Exports types `PackageDefinition`, `PackageItem`, `CustomPricedItem`. [lib/firestore/packages.ts]
- `getPublishedPackages()` — Fetches published packages from `/api/packages`, falls back to `ALL_PACKAGES` local catalog. [lib/firestore/packages.ts:getPublishedPackages]

### inventory.ts
- Re-exports `INITIAL_INVENTORY`, `INVENTORY_ITEM_NAMES` from `../data/inventory`. [lib/firestore/inventory.ts]
- Exports type `CurrentInventory`. [lib/firestore/inventory.ts]
- `getCurrentInventory()` — Fetches inventory from `/api/inventory`, falls back to `INITIAL_INVENTORY`. [lib/firestore/inventory.ts:getCurrentInventory]
- `updateInventory(updates)` — POST `/api/inventory`; returns `boolean` success. [lib/firestore/inventory.ts:updateInventory]

### clientBookings.ts
- `OrderStageStatus` type — `"ordered" | "accepted" | "declined" | "shipped" | "on_live" | "completed"`. [lib/firestore/clientBookings.ts]
- `FirestoreBookingDoc` interface — booking document shape. [lib/firestore/clientBookings.ts:FirestoreBookingDoc]
- `saveClientBookingToFirestore(booking)` — Saves a new booking; currently returns success without a real write (stub). [lib/firestore/clientBookings.ts:saveClientBookingToFirestore]
- `fetchUserBookings(userId)` — GET `/api/bookings?userId=...`; returns `FirestoreBookingDoc[]`. [lib/firestore/clientBookings.ts:fetchUserBookings]
- `fetchBookingByTrackingId(trackingId)` — GET `/api/bookings?trackingId=...`; returns `FirestoreBookingDoc | null`. [lib/firestore/clientBookings.ts:fetchBookingByTrackingId]

### bookings.ts
- `BookingRecord` interface — internal booking record shape. [lib/firestore/bookings.ts:BookingRecord]
- `AuditRecord` interface — booking audit trail shape. [lib/firestore/bookings.ts:AuditRecord]
- `getInMemoryBookings()` — Returns the in-memory bookings map (offline/dev only). [lib/firestore/bookings.ts:getInMemoryBookings]
- `getInMemoryAudits()` — Returns the in-memory audits array (offline/dev only). [lib/firestore/bookings.ts:getInMemoryAudits]
- `resetInMemoryStore()` — Clears in-memory bookings and audits. [lib/firestore/bookings.ts:resetInMemoryStore]
- `generateBookingId()` — Generates a `BK-XXXXXX` booking ID. [lib/firestore/bookings.ts:generateBookingId]
- `processBookingSubmission(submission, actor?)` — Authoritative booking creation: price recalculation, inventory check, Neon Postgres insert, audit record, with in-memory fallback. [lib/firestore/bookings.ts:processBookingSubmission]

## Invariants

- `getSiteSettings()` / `getApprovedReviews()` / `getPublishedPackages()` / `getCurrentInventory()` all fall back to local defaults/catalogs on fetch failure. [lib/firestore/*.ts]
- `subscribeSiteSettings` / `subscribeApprovedReviews` are no-op subscriptions (real-time not applicable for serverless Edge API); they fetch once and return `() => {}`. [lib/firestore/settings.ts:subscribeSiteSettings] [lib/firestore/reviews.ts:subscribeApprovedReviews]
- `saveClientBookingToFirestore()` is currently a stub that returns success without persisting (client-side write not implemented). [lib/firestore/clientBookings.ts:saveClientBookingToFirestore]
- `processBookingSubmission()` performs idempotency: checks for existing booking by `request_id` before inserting. [lib/firestore/bookings.ts:processBookingSubmission]
- `processBookingSubmission()` falls back to in-memory store if Neon DB write fails. [lib/firestore/bookings.ts:processBookingSubmission]

## Side Effects

- `getSiteSettings()` / `getApprovedReviews()` / `getPublishedPackages()` / `getCurrentInventory()` perform `fetch()` to `/api/*` endpoints. [lib/firestore/*.ts]
- `updateSiteSettings(updates)` POSTs to `/api/settings`. [lib/firestore/settings.ts:updateSiteSettings]
- `submitReview(review)` POSTs to `/api/reviews`. [lib/firestore/reviews.ts:submitReview]
- `updateInventory(updates)` POSTs to `/api/inventory`. [lib/firestore/inventory.ts:updateInventory]
- `fetchUserBookings(userId)` / `fetchBookingByTrackingId(trackingId)` perform `fetch()` to `/api/bookings`. [lib/firestore/clientBookings.ts]
- `processBookingSubmission()` inserts into Neon Postgres `bookings` and `booking_audit` tables via `getNeonSql()`. [lib/firestore/bookings.ts:processBookingSubmission]
- `processBookingSubmission()` mutates the in-memory `inMemoryBookings` map and `inMemoryAudits` array on fallback. [lib/firestore/bookings.ts:processBookingSubmission]
