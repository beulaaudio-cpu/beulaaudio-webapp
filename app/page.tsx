"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { SiteNavigation, smoothTravelTo } from "../components/navigation/SiteNavigation";
import { HeroSceneOverlay } from "../components/hero/HeroSceneOverlay";
import { CategoryShowcase } from "../components/packages/CategoryShowcase";
import { PackageDeckShowcase } from "../components/packages/PackageDeckShowcase";
import { PackageDetailModal } from "../components/packages/PackageDetailModal";
import { InstrumentSection } from "../components/packages/InstrumentSection";
import { CustomConfigurator } from "../components/packages/CustomConfigurator";
import { ReviewSection } from "../components/reviews/ReviewSection";
import { TrackingSection } from "../components/tracking/TrackingSection";
import { ExperienceSection } from "../components/sections/ExperienceSection";
import { GearStageProvider, GearSlot } from "../components/3d/GearStage";
import { FinalCTA } from "../components/sections/FinalCTA";
import { SiteFooter } from "../components/sections/SiteFooter";
import { BookingDrawer } from "../components/booking/BookingDrawer";
import { AutoAnimate } from "../components/ui/AutoAnimate";
import { ScrollProgress, Embers, Reveal, BarrelText, StatsStrip, AuroraBackdrop, Particles, EqualizerBars } from "../components/ui/Motion";
import { MobileHero } from "../components/mobile/MobileHero";
import { ModelLoadingScreen } from "../components/3d/ModelLoadingScreen";

// Dynamic import for desktop Three.js Blender Hero 3D Stage (SSR safe, loads only for Section 1)
const HeroStage3D = dynamic(
  () => import("../components/3d/HeroStage3D").then((mod) => mod.HeroStage3D),
  { ssr: false }
);

import { AuthProvider } from "../lib/auth/provider";
import { AuthModal } from "../components/auth/AuthModal";
import { UserStatusNotification } from "../components/navigation/UserStatusNotification";
import { DJ_PACKAGES, PackageDefinition } from "../lib/data/packages";
import { getSiteSettings, DEFAULT_SETTINGS, SiteSettings } from "../lib/firestore/settings";
import { applyPricingOverrides } from "../lib/pricing/overrides";

function BeulaAudioLandingPageInner() {
  const [isMobile, setIsMobile] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const [model3dLoaded, setModel3dLoaded] = useState(false);

  // Everything the admin panel controls: site content, sections, booking switch, prices
  const [site, setSite] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [closedNotice, setClosedNotice] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Scroll to top on page load — always start at hero section
  useEffect(() => {
    window.scrollTo(0, 0);
    setMounted(true);
  }, []);

  useEffect(() => {
    getSiteSettings().then(setSite);
  }, []);

  // Selection states
  const [selectedCategory, setSelectedCategory] = useState<"dj" | "instrument" | "custom">("dj");
  const [activePackageModal, setActivePackageModal] = useState<PackageDefinition | null>(null);
  const [packagesList, setPackagesList] = useState<PackageDefinition[]>([]);

  // Load packages and custom items pricing dynamically from Neon DB (reflects any admin edits)
  // No hardcoded fallbacks — all prices come from the database only.
  useEffect(() => {
    let cancelled = false;
    async function loadPricing() {
      try {
        const [pkgsRes, customRes] = await Promise.all([
          fetch("/api/packages"),
          fetch("/api/custom-items"),
        ]);
        const [pkgsData, customData] = await Promise.all([pkgsRes.json(), customRes.json()]);

        if (!cancelled) {
          // Apply package prices from DB
          if (pkgsData.success && Array.isArray(pkgsData.packages)) {
            applyPricingOverrides({
              packagePrices: Object.fromEntries(
                pkgsData.packages.map((p: any) => [p.id, p.basePrice])
              ),
            });
            const djOnly = pkgsData.packages.filter((p: any) => p.category === "dj");
            if (djOnly.length > 0) {
              setPackagesList(djOnly);
            }
          }

          // Apply custom item prices from DB
          if (customData.success && customData.customItems) {
            applyPricingOverrides({ customItems: customData.customItems });
          }
        }
      } catch (err) {
        console.warn("Failed to load pricing from Neon DB:", err);
      }
    }
    loadPricing();
    return () => {
      cancelled = true;
    };
  }, []);

  // Booking drawer states
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingInitialPackageId, setBookingInitialPackageId] = useState<string | undefined>("dj-premium");
  const [bookingCustomItems, setBookingCustomItems] = useState<{ itemId: string; quantity: number }[]>([]);
  const [bookingDanceFloor, setBookingDanceFloor] = useState<any>(null);

  useEffect(() => {
    if (isBookingOpen && !site.bookingsOpen) {
      setIsBookingOpen(false);
      setClosedNotice(true);
    }
  }, [isBookingOpen, site.bookingsOpen]);

  const [packageStockStatus, setPackageStockStatus] = useState<
    Record<string, { isOutOfOrder: boolean; bottleneck?: string }>
  >({});

  // Viewport & device detection
  useEffect(() => {
    const checkDevice = () => {
      const isCoarse = window.matchMedia("(pointer: coarse)").matches;
      const isSmallScreen = window.innerWidth < 1024;
      setIsMobile(isCoarse || isSmallScreen);
    };

    checkDevice();
    window.addEventListener("resize", checkDevice);
    return () => window.removeEventListener("resize", checkDevice);
  }, []);

  // Check initial stock for all DJ packages
  useEffect(() => {
    const checkStock = async () => {
      try {
        const today = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Kolkata",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date());

        const statuses: Record<string, { isOutOfOrder: boolean; bottleneck?: string }> = {};
        for (const pkg of DJ_PACKAGES) {
          const res = await fetch(`/api/availability?date=${today}&category=dj&packageId=${pkg.id}`);
          const data = await res.json();
          if (data && data.success) {
            statuses[pkg.id] = {
              isOutOfOrder: !data.available,
              bottleneck: data.bottleneck,
            };
          }
        }
        setPackageStockStatus(statuses);
      } catch (err) {
        console.warn("Could not fetch real-time package stock:", err);
      }
    };
    checkStock();
  }, []);

  // Track active navigation section based on scroll position
  useEffect(() => {
    const handleScroll = () => {
      // The active tab is the last section whose top has passed about a third of the screen.
      const probe = window.innerHeight * 0.35;
      let current = "hero";
      for (const id of ["services", "packages", "instruments", "custom", "tracking"]) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= probe) current = id;
      }
      setActiveSection(current);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    // Navigate to tracking section from nav bar (no page redirect)
    const handleNavigateTrack = () => scrollToSection("tracking");
    window.addEventListener("beula:navigate-track", handleNavigateTrack);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("beula:navigate-track", handleNavigateTrack);
    };
  }, []);

  // Smooth travel to sections
  const scrollToSection = (id: string) => {
    if (id === "hero") {
      smoothTravelTo(0, 950);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      const navOffset = 80;
      const targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - navOffset);
      smoothTravelTo(targetY, 950);
    }
  };

  // Handlers for booking triggers
  const handleOpenBooking = (packageId?: string) => {
    setBookingInitialPackageId(packageId || (selectedCategory === "instrument" ? "instrument-setup" : "dj-premium"));
    setBookingCustomItems([]);
    setBookingDanceFloor(null);
    setIsBookingOpen(true);
  };

  const handleBookFromCard = (pkg: PackageDefinition) => {
    setBookingInitialPackageId(pkg.id);
    setBookingCustomItems([]);
    setBookingDanceFloor(null);
    setIsBookingOpen(true);
  };

  const handleBookFromModal = (
    pkg: PackageDefinition,
    options?: { danceFloor?: any }
  ) => {
    setActivePackageModal(null);
    setBookingInitialPackageId(pkg.id);
    setBookingCustomItems([]);
    if (options?.danceFloor) setBookingDanceFloor(options.danceFloor);
    setIsBookingOpen(true);
  };

  const handleBookFromCustom = (
    items: { itemId: string; quantity: number }[]
  ) => {
    setSelectedCategory("custom");
    setBookingInitialPackageId(undefined);
    setBookingCustomItems(items);
    setBookingDanceFloor(null);
    setIsBookingOpen(true);
  };

  return (
    <GearStageProvider>
    <div className="relative min-h-dvh bg-black text-white selection:bg-amber-300 selection:text-black">
      {/* Full-screen 3D loading overlay — hides until GLB is ready */}
      <ModelLoadingScreen isLoaded={isMobile || model3dLoaded} />

      {/* Admin announcement */}
      {site.announcement && !bannerDismissed && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[70] max-w-[92vw] flex items-center gap-3 rounded-full bg-amber-400 text-black px-5 py-2.5 text-sm font-semibold ">
          <span>{site.announcement}</span>
          <button onClick={() => setBannerDismissed(true)} aria-label="Dismiss" className="text-black/60 hover:text-black">✕</button>
        </div>
      )}

      {closedNotice && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4" onClick={() => setClosedNotice(false)}>
          <div className="max-w-md rounded-3xl border border-amber-400/40 bg-zinc-950 p-8 text-center" onClick={(e) => e.stopPropagation()}>
            <p className="font-serif text-2xl font-bold text-white">{site.bookingsClosedMessage || "Bookings are temporarily closed."}</p>
            <a href={`tel:${site.contactPhone.replace(/\s+/g, "")}`} className="mt-5 inline-block rounded-full bg-amber-400 px-6 py-3  text-xs font-bold  text-black">
              {site.contactPhone}
            </a>
            <button onClick={() => setClosedNotice(false)} className="mt-4 block w-full text-xs text-zinc-400 hover:text-white">Close</button>
          </div>
        </div>
      )}

      {/* Scroll progress bar */}
      <ScrollProgress />
      <Embers />
      <AutoAnimate />

      {/* Floating Cinematic Glass Navigation with Language Toggle */}
      <SiteNavigation
        activeSection={activeSection}
        onOpenBooking={() => handleOpenBooking()}
        onNavigateSection={scrollToSection}
      />

      {/* MAIN CONTENT WRAPPER — PURE BLACK BACKGROUND */}
      <main className="relative z-10 flex flex-col bg-black">
        {/* SECTION 1: HERO (With Real Blender 3D GLB Stage on Right / Background) */}
        <section id="hero" className="relative min-h-dvh overflow-hidden bg-black">
          {/* Real Animated Blender GLB Background — right-shifted, paused when out of home section */}
          {!isMobile && (
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
              <HeroStage3D
                className="w-full h-full"
                onLoaded={() => setModel3dLoaded(true)}
                isActive={activeSection === "hero"}
              />
              {/* Subtle edge-only vignette so 3D model and concert lights shine through vibrantly */}
              <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-black to-transparent pointer-events-none" />
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black to-transparent pointer-events-none" />
            </div>
          )}

          <Particles count={26} />

          {/* Hero UI Content (Left 40-45% text, buttons & branding) */}
          <div className="relative z-10">
            {isMobile ? (
              <MobileHero
                onExplore={() => scrollToSection("packages")}
                onOpenBooking={() => handleOpenBooking()}
              />
            ) : (
              <HeroSceneOverlay
                onExplore={() => scrollToSection("packages")}
                onCustomBuild={() => scrollToSection("custom")}
              />
            )}
          </div>
        </section>

        <BarrelText items={["DJ Sound", "Stage Lighting", "Live Bands", "Dance Floors", "Weddings", "Concerts"]} />
        <StatsStrip />

        {/* SECTION 2: WHAT WE OFFER / SERVICES */}
        {site.sections.services && (
        <section
          id="services"
          className="relative isolate bg-black border-t border-white/5 overflow-hidden"
        >
          {/* Subtle top spotlight halo */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-80 bg-amber-500/5 [mask-image:radial-gradient(closest-side,var(--color-ink),transparent)] pointer-events-none" />

          <AuroraBackdrop tint="amber" />
          <CategoryShowcase
            selectedCategory={selectedCategory}
            onSelectCategory={(cat) => {
              setSelectedCategory(cat);
              if (cat === "dj") scrollToSection("packages");
              else if (cat === "instrument") scrollToSection("instruments");
              else if (cat === "custom") scrollToSection("custom");
            }}
          />
        </section>
        )}

        {/* SECTION 3: DJ STAGE PACKAGES */}
        {site.sections.packages && (
        <section
          id="packages"
          className="relative isolate bg-black border-t border-white/5 overflow-hidden"
        >

          <PackageDeckShowcase
            packages={packagesList}
            onSelectPackage={(pkg) => setActivePackageModal(pkg)}
            onBookPackage={(pkg) => handleBookFromCard(pkg)}
            stockStatus={packageStockStatus}
          />
        </section>
        )}

        {/* SECTION 4: LIVE BAND SOUND SETUP */}
        {site.sections.instruments && (
        <section
          id="instruments"
          className="relative isolate bg-black border-t border-white/5 overflow-hidden"
        >
          <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-amber-500/[0.04] [mask-image:radial-gradient(closest-side,var(--color-ink),transparent)] pointer-events-none" />

          <GearSlot kind="mixer" className="pointer-events-none absolute -z-10 hidden md:block w-44 h-44 lg:w-56 lg:h-56 top-6 right-8 lg:right-24" />
          <GearSlot kind="monitor" className="pointer-events-none absolute -z-10 hidden md:block w-40 h-40 bottom-2 left-4 lg:left-16" />
          <AuroraBackdrop tint="crimson" />
          <Reveal direction="left" duration={1}>
            <InstrumentSection
              onBookInstrument={() => handleOpenBooking("instrument-setup")}
            />
          </Reveal>
        </section>
        )}

        {/* SECTION 5: BUILD YOUR OWN SETUP / CUSTOM CONFIGURATOR */}
        {site.sections.custom && (
        <section
          id="custom"
          className="relative isolate bg-black border-t border-white/5 overflow-hidden"
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-80 bg-amber-500/[0.03] [mask-image:radial-gradient(closest-side,var(--color-ink),transparent)] pointer-events-none" />

          <Particles count={12} />
          <Reveal direction="zoom" duration={1}>
            <CustomConfigurator
              onRequestBooking={(items) => handleBookFromCustom(items)}
            />
          </Reveal>
        </section>
        )}

        {site.sections.experience && (
        <section className="relative isolate bg-black border-t border-white/5 overflow-hidden">
          <GearSlot kind="ball" className="pointer-events-none absolute z-10 hidden md:block w-44 h-44 lg:w-56 lg:h-56 top-4 right-8 lg:right-24" />
          <Particles count={10} />
          <ExperienceSection />
        </section>
        )}

        {/* SECTION 6: CLIENT REVIEWS */}
        {site.sections.reviews && (
        <section
          id="reviews"
          className="relative isolate bg-black border-t border-white/5 overflow-hidden"
        >
          <GearSlot kind="mic" className="pointer-events-none absolute -z-10 hidden md:block w-44 h-44 lg:w-56 lg:h-56 top-4 right-8 lg:right-24" />
          <AuroraBackdrop tint="mixed" />
          <Reveal direction="up" duration={1}>
            <ReviewSection />
          </Reveal>
        </section>
        )}

        {/* SECTION 7: TRACK PACKAGE & ORDER HISTORY PORTAL */}
        {site.sections.tracking && (
        <section
          id="tracking"
          className="relative isolate bg-black border-t border-white/5 overflow-hidden"
        >
          <GearSlot kind="cdj" className="pointer-events-none absolute -z-10 hidden md:block w-44 h-44 lg:w-56 lg:h-56 top-4 right-8 lg:right-24" />
          <Reveal direction="right" duration={1}>
            <TrackingSection />
          </Reveal>
        </section>
        )}

        {/* FINAL CLOSING CTA */}
        <BarrelText reverse speed={100} items={["Book Your Date", "Zero Downtime", "Expert Crew", "Premium Gear", "Unforgettable Nights"]} />
        <section className="relative isolate bg-black border-t border-white/5 overflow-hidden">
          <GearSlot kind="array" className="pointer-events-none absolute -z-10 hidden md:block w-40 h-56 top-10 left-4 lg:left-16" />
          <GearSlot kind="sub" className="pointer-events-none absolute -z-10 hidden md:block w-44 h-48 top-10 right-4 lg:right-16" />
          <EqualizerBars bars={40} />
          <FinalCTA
            onCheckAvailability={() => handleOpenBooking()}
            onExplorePackages={() => scrollToSection("packages")}
          />
        </section>

        {/* SITE FOOTER */}
        <SiteFooter
          onNavigate={scrollToSection}
          onOpenBooking={() => handleOpenBooking()}
        />
      </main>

      {/* CINEMATIC PACKAGE DETAIL MODAL (With scroll lock & admin effect lights) */}
      <PackageDetailModal
        pkg={activePackageModal}
        onClose={() => setActivePackageModal(null)}
        onBook={handleBookFromModal}
      />

      {/* COMPLETE CINEMATIC BOOKING DRAWER (With scroll lock & repaired custom presets) */}
      <BookingDrawer
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        initialPackageId={bookingInitialPackageId}
        initialCustomItems={bookingCustomItems}
        initialDanceFloor={bookingDanceFloor}
      />

      {/* CLIENT AUTHENTICATION MODAL */}
      <AuthModal />

      {/* REAL-TIME DISPATCH NOTIFICATION TOAST */}
      <UserStatusNotification />
    </div>
    </GearStageProvider>
  );
}

export default function BeulaAudioLandingPage() {
  return (
    <AuthProvider>
      <BeulaAudioLandingPageInner />
    </AuthProvider>
  );
}
