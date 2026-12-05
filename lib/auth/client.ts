"use client";

import { createAuthClient } from "@neon/auth/next";

let client: ReturnType<typeof createAuthClient> | null = null;

export function authClient() {
  if (!client) {
    client = createAuthClient();
  }
  return client;
}

export async function signInWithEmail(email: string, password: string) {
  const { error, data } = await authClient().signIn.email({ email, password });
  if (error) return { success: false, error: error.message };
  return { success: true, data };
}

export async function signUpWithEmail(email: string, password: string, name?: string) {
  const payload: Record<string, unknown> = { email, password };
  if (name) payload.name = name;
  const { error, data } = await authClient().signUp.email(payload as never);
  if (error) return { success: false, error: error.message };
  return { success: true, data };
}

export async function signInWithGoogle() {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin || "http://localhost:3000";
  const { error, data } = await authClient().signIn.social({
    provider: "google",
    callbackURL: `${appUrl}/api/auth/callback`,
  });
  if (error) return { success: false, error: error.message };
  if (data?.url) {
    const popup = window.open(data.url, "google-auth", "width=500,height=600");
    if (!popup) {
      return { success: false, error: "Popup blocked. Please allow popups for this site." };
    }
    const checkSession = setInterval(async () => {
      if (popup.closed) {
        clearInterval(checkSession);
        try {
          const { data: sessionData } = await authClient().getSession();
          if (sessionData?.user) {
            return { success: true, data: sessionData };
          }
        } catch {
          // Session not established yet
        }
      }
    }, 1000);
    return { success: true, data };
  }
  return { success: true, data };
}

export async function signOut() {
  await authClient().signOut();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("beula:sign-out"));
  }
}

export async function getSession() {
  const { data, error } = await authClient().getSession();
  if (error) return { user: null, session: null };
  return { user: data?.user ?? null, session: data?.session ?? null };
}
