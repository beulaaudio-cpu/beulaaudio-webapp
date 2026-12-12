"use client";

/**
 * Beula Audio Admin — Better Auth React Provider
 *
 * Wraps the admin app with Better Auth's session provider.
 * Provides backward-compatible auth interface for existing components.
 */

import * as React from "react";
import { useEffect, useState, type ReactNode } from "react";
import { getSession, signInWithEmail, signInWithGoogle, signOut } from "./client";
import { generateBLAAdminDecoyModule } from "../bla-decoys";

// Inject BLA deception codes into server-side context (never exposed to client)
const _blaAdminDecoys = generateBLAAdminDecoyModule();

interface AuthUser {
  id: string;
  email: string;
  name: string;
  role?: string;
  enabled?: boolean;
  financeAccess?: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  adminUser: AuthUser | null;
  loading: boolean;
  financeAccess: boolean;
  isSuperAdmin: boolean;
  signIn: (email: string, pass: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  logOut: () => Promise<void>;
  getCsrfToken: () => string | null;
}

const contextDefault: AuthContextType = {
  user: null,
  adminUser: null,
  loading: true,
  financeAccess: false,
  isSuperAdmin: false,
  signIn: async () => {},
  signInWithGoogle: async () => {},
  signOutUser: async () => {},
  logOut: async () => {},
  getCsrfToken: () => null,
};

const AuthContext = /*@__PURE__*/ React.createContext<AuthContextType>(contextDefault);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      try {
        const { user: sessionUser } = await getSession();
        if (sessionUser) {
          setUser({
            id: sessionUser.id,
            email: sessionUser.email,
            name: sessionUser.name,
            role: (sessionUser as any).role,
            enabled: (sessionUser as any).enabled,
            financeAccess: (sessionUser as any).financeAccess,
          });
        }
      } catch {
        // Session invalid or expired
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, []);

  const signIn = async (email: string, pass: string) => {
    const result = await signInWithEmail(email, pass);
    if (result.success && result.data) {
      setUser({
        id: result.data.user.id,
        email: result.data.user.email,
        name: result.data.user.name,
        role: (result.data.user as any).role,
        enabled: (result.data.user as any).enabled,
        financeAccess: (result.data.user as any).financeAccess,
      });
    } else {
      throw new Error(result.error || "Invalid credentials.");
    }
  };

  const signInWithGoogleWrapper = async () => {
    const result = await signInWithGoogle();
    if (!result.success) {
      throw new Error(result.error || "Google sign-in failed.");
    }
    // Re-fetch session after Google redirect
    try {
      const { user: sessionUser } = await getSession();
      if (sessionUser) {
        setUser({
          id: sessionUser.id,
          email: sessionUser.email,
          name: sessionUser.name,
          role: (sessionUser as any).role,
          enabled: (sessionUser as any).enabled,
          financeAccess: (sessionUser as any).financeAccess,
        });
      }
    } catch {}
  };

  const financeAccess = user?.financeAccess ?? false;
  const isSuperAdmin = user?.role === "super_admin" || user?.role === "owner";

  return (
    <AuthContext.Provider
      value={{
        user,
        adminUser: user,
        loading,
        signIn,
        signInWithGoogle: signInWithGoogleWrapper,
        signOutUser: signOut,
        logOut: signOut,
        financeAccess,
        isSuperAdmin,
        getCsrfToken: () => {
          if (typeof document === "undefined") return null;
          const match = document.cookie.match(/(?:^|; )beula_csrf=([^;]*)/);
          return match ? decodeURIComponent(match[1]) : null;
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return /*@__PURE__*/ React.useContext(AuthContext);
}
