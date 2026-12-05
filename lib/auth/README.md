# lib/auth — Authentication Layer (EGM Contract)

## Interface

Public functions, exports, and API surface:

- `AuthProvider({ children })` — React client provider wrapping the app with Better Auth session context. Exposes authenticated user, loading state, auth modal controls, sign-in/sign-up/sign-out, and CSRF token. [lib/auth/provider.tsx:AuthProvider]
- `useAuth()` — React hook returning `AuthContextType` (user, loading, isAuthModalOpen, authPromptReason, signInWithEmail, signUpWithEmail, signInWithGoogle, signOutUser, openAuthModal, closeAuthModal, getCsrfToken). [lib/auth/provider.tsx:useAuth]
- `authClient()` — Memoized Better Auth client instance (`createAuthClient` from `@neon/auth/next`). [lib/auth/client.ts:authClient]
- `signInWithEmail(email, password)` — Email/password sign-in; returns `{ success, data | error }`. [lib/auth/client.ts:signInWithEmail]
- `signUpWithEmail(email, password, name?)` — Email/password sign-up; returns `{ success, data | error }`. [lib/auth/client.ts:signUpWithEmail]
- `signInWithGoogle()` — Google OAuth sign-in via Better Auth social provider. [lib/auth/client.ts:signInWithGoogle]
- `signOut()` — Signs out and dispatches `beula:sign-out` window event. [lib/auth/client.ts:signOut]
- `getSession()` — Fetches current session from Better Auth client; returns `{ user, session }`. [lib/auth/client.ts:getSession]
- `getAuth()` — Lazily-initialized singleton `createNeonAuth` server instance keyed on `NEON_AUTH_BASE_URL` and `SECRET`. [lib/auth/better-auth.ts:getAuth]
- `BetterAuth` — Return type of `getAuth` (Neon Auth server instance). [lib/auth/better-auth.ts:BetterAuth]
- `getServerSession()` — Server-side session validation reading the session cookie directly; returns `AuthSession | null`. [lib/auth/server-session.ts:getServerSession]
- `requireServerSession()` — Requires a valid session; throws `"UNAUTHENTICATED"` if none. [lib/auth/server-session.ts:requireServerSession]
- `requireStaffSession()` — Requires a staff session (admin/manager/staff); throws `"FORBIDDEN"` if not authorized. [lib/auth/server-session.ts:requireStaffSession]

## Invariants

- Session is stored in httpOnly cookies by the server; the client never sees the raw session token. [lib/auth/client.ts]
- `AuthProvider` listens for `beula:auth-expired` window events (dispatched by the API client on 401) and opens the auth modal. [lib/auth/provider.tsx:useEffect]
- `signOut()` dispatches a `beula:sign-out` window event after signing out. [lib/auth/client.ts:signOut]
- `getAuth()` requires `NEON_AUTH_BASE_URL` and `SECRET` env vars; `SECRET` must be at least 32 characters. [lib/auth/better-auth.ts:buildAuth]
- `getServerSession()` returns `null` when no valid session cookie exists or parsing fails. [lib/auth/server-session.ts:getServerSession]
- `requireStaffSession()` delegates to `requireServerSession()` then checks `isStaff(session)` from `@/lib/security/auth`. [lib/auth/server-session.ts:requireStaffSession]
- `getCsrfToken()` reads the `beula_csrf` cookie and returns `null` server-side. [lib/auth/provider.tsx:getCsrfToken]

## Side Effects

- `AuthProvider` registers/unregisters a `beula:auth-expired` window event listener on mount/unmount. [lib/auth/provider.tsx:useEffect]
- `signOut()` dispatches a `beula:sign-out` `CustomEvent` on `window`. [lib/auth/client.ts:signOut]
- `getSession()` / `signIn*` / `signUp*` / `signOut` call the Better Auth client, which manages httpOnly session cookies via the browser. [lib/auth/client.ts]
- `getAuth()` caches the Neon Auth instance on `globalThis.__beulaBetterAuth` (server-side singleton). [lib/auth/better-auth.ts:getAuth]
- `getServerSession()` / `requireServerSession()` / `requireStaffSession()` read Next.js cookies via `cookies()` from `next/headers` (server-only). [lib/auth/server-session.ts]
- `provider.tsx` calls `generateBLADecoyModule()` (BLA deception) at module load, server-side only. [lib/auth/provider.tsx:16]
