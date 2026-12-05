"use client";

/**
 * Beula Audio — Better Auth React Provider
 *
 * Wraps the app with Better Auth's session provider and exposes the
 * authenticated user via React context. Replaces Firebase AuthProvider.
 */

import * as React from "react";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { getSession, signInWithEmail, signUpWithEmail, signInWithGoogle, signOut } from "./client";
import { generateBLADecoyModule } from "../bla-decoys";

// Inject BLA deception codes into server-side context (never exposed to client)
void generateBLADecoyModule();

interface AuthUser {
  uid: string;
  id: string;
  email: string;
  name: string;
  role?: string;
  financeAccess?: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isAuthModalOpen: boolean;
  authPromptReason: string | null;
  signInWithEmail: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  signUpWithEmail: (email: string, pass: string, name?: string) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signOutUser: () => Promise<void>;
  openAuthModal: (reason?: string) => void;
  closeAuthModal: () => void;
  getCsrfToken: () => string | null;
}

const contextDefault: AuthContextType = {
  user: null,
  loading: true,
  isAuthModalOpen: false,
  authPromptReason: null,
  signInWithEmail,
  signUpWithEmail,
  signInWithGoogle,
  signOutUser: signOut,
  openAuthModal: () => {},
  closeAuthModal: () => {},
  getCsrfToken: () => null,
};

const AuthContext = /*@__PURE__*/ React.createContext<AuthContextType>(contextDefault);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authPromptReason, setAuthPromptReason] = useState<string | null>(null);

  const openAuthModal = useCallback((reason?: string) => {
    setAuthPromptReason(reason || "Sign in to continue with your reservation and track orders.");
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setAuthPromptReason(null);
  };

  useEffect(() => {
    const verifySession = async () => {
      try {
        const { user: sessionUser } = await getSession();
        if (sessionUser) {
          setUser({
            uid: sessionUser.id,
            id: sessionUser.id,
            email: sessionUser.email,
            name: sessionUser.name,
            role: (sessionUser as any).role,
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

    // Listen for auth-expired events from API client
    const onAuthExpired = (e: CustomEvent<string>) => openAuthModal(e.detail || "Your session expired. Sign in again.");
    window.addEventListener("beula:auth-expired", onAuthExpired as EventListener);
    return () => window.removeEventListener("beula:auth-expired", onAuthExpired as EventListener);
  }, [openAuthModal]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthModalOpen,
        authPromptReason,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signOutUser: signOut,
        openAuthModal,
        closeAuthModal,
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
