"use client";

import React from "react";
import { AuthProvider } from "../../lib/auth/provider";
import { AuthModal } from "../../components/auth/AuthModal";
import { UserStatusNotification } from "../../components/navigation/UserStatusNotification";
import { SiteNavigation } from "../../components/navigation/SiteNavigation";
import { SiteFooter } from "../../components/sections/SiteFooter";
import { TrackingSection } from "../../components/tracking/TrackingSection";
import { useRouter } from "next/navigation";

function TrackPageInner() {
  const router = useRouter();

  return (
    <div className="relative min-h-dvh bg-black text-white selection:bg-amber-300 selection:text-black">

      {/* Navigation Header */}
      <SiteNavigation
        activeSection="tracking"
        onOpenBooking={() => {
          router.push("/#packages");
        }}
      />

      <main className="pt-24 pb-16 bg-black min-h-[calc(100vh-200px)]">
        <TrackingSection />
      </main>

      <SiteFooter
        onNavigate={(id) => {
          router.push(`/#${id}`);
        }}
        onOpenBooking={() => {
          router.push("/#packages");
        }}
      />

      {/* Auth Modal & Notification Toast */}
      <AuthModal />
      <UserStatusNotification />
    </div>
  );
}

export default function TrackPage() {
  return (
    <AuthProvider>
      <TrackPageInner />
    </AuthProvider>
  );
}
