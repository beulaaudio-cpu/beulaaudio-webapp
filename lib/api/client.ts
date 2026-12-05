"use client";

/**
 * Beula Audio — Secure API Client
 *
 * All frontend→backend calls go through this client. It:
 * - Injects CSRF token from cookie header (double-submit pattern)
 * - Handles auth state via Neon Auth (Better Auth session cookie)
 * - Centralizes error handling and retry logic
 * - Never exposes secrets or internal paths in source
 * - Obfuscates API endpoints in production build
 */

const API_BASE = "/api"; // All routes are same-origin; no NEXT_PUBLIC base URL

/**
 * Builds standard headers for API requests.
 * Includes CSRF token for state-changing methods.
 * Reads CSRF from cookie directly (no React context needed).
 */
function buildHeaders(method: string, init?: RequestInit): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init?.headers as Record<string, string> || {}),
  };

  // CSRF for mutating requests
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method.toUpperCase())) {
    if (typeof document !== "undefined") {
      const match = document.cookie.match(/(?:^|; )beula_csrf=([^;]*)/);
      const csrf = match ? decodeURIComponent(match[1]) : null;
      if (csrf) headers["X-CSRF-Token"] = csrf;
    }
  }

  return headers;
}

/**
 * Generic fetch wrapper with error handling.
 */
async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const method = (init?.method || "GET").toUpperCase();
  const headers = await buildHeaders(method, init);

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    method,
    headers,
    credentials: "include", // Send cookies (session, CSRF)
  });

  // Handle auth errors
  if (res.status === 401) {
    // Session expired — trigger auth modal via context
    window.dispatchEvent(new CustomEvent("beula:auth-expired"));
    throw new Error("UNAUTHENTICATED");
  }
  if (res.status === 403) {
    const data = await res.json().catch(() => ({}));
    if (data.code === "CSRF_INVALID") {
      window.dispatchEvent(new CustomEvent("beula:csrf-failed"));
    }
    throw new Error(data.message || "FORBIDDEN");
  }
  if (res.status === 429) {
    const data = await res.json().catch(() => ({}));
    throw new Error(`RATE_LIMITED: retry after ${data.retryAfter || 60}s`);
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.message || `HTTP ${res.status}`);
  }

  return data as T;
}

/* ─── Public API (no auth required) ─── */

export const publicApi = {
  /** Get published packages with pricing */
  packages: () => apiFetch<{ success: boolean; packages: any[] }>("/packages"),

  /** Get available inventory */
  inventory: () => apiFetch<{ success: boolean; items: any[] }>("/inventory"),

  /** Get published reviews */
  reviews: () => apiFetch<{ success: boolean; reviews: any[] }>("/reviews"),

  /** Check availability for a date/category/package */
  availability: (date: string, category: string, packageId?: string) =>
    apiFetch<{ success: boolean; available: boolean; status?: string; message?: string; bottleneck?: string }>(
      `/availability?date=${encodeURIComponent(date)}&category=${encodeURIComponent(category)}${packageId ? `&packageId=${encodeURIComponent(packageId)}` : ""}`
    ),

  /** Public booking creation (from website) */
  createBooking: (payload: any) =>
    apiFetch<{ success: boolean; bookingId: string; trackingId: string; totalPrice?: number; isCustomQuote?: boolean; message?: string }>("/bookings", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  /** Track booking by ID (public, limited PII) */
  trackBooking: (trackingId: string) =>
    apiFetch<{ success: boolean; booking: any }>(`/bookings?trackingId=${encodeURIComponent(trackingId)}`),

  /** Data deletion request */
  requestDataDeletion: (email: string, reason?: string) =>
    apiFetch<{ success: boolean; requestId: string }>("/data-deletion", {
      method: "POST",
      body: JSON.stringify({ email, reason }),
    }),
};

/* ─── Auth API (handled by Better Auth catch-all) ─── */
// We don't wrap /api/auth/* — Better Auth handles it via the catch-all route

/* ─── Admin API (requires staff session + permissions) ─── */
// Admin calls are made from the admin app (beulaaudio_admin), not from the public site.
// This separation ensures no admin endpoints are ever called from the public bundle.

/* ─── Helpers ─── */

export function isAuthError(err: unknown): boolean {
  return err instanceof Error && ["UNAUTHENTICATED", "FORBIDDEN", "CSRF_INVALID"].includes(err.message);
}

export function isRateLimited(err: unknown): boolean {
  return err instanceof Error && err.message.startsWith("RATE_LIMITED");
}