"use client";

import { useEffect, useState } from "react";

export function CookieConsentBanner() {
  const [accepted, setAccepted] = useState<boolean | null>(null);
  const [showCookies, setShowCookies] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("beula_cookie_consent");
    if (stored) setAccepted(stored === "true");
  }, []);

  const accept = () => {
    localStorage.setItem("beula_cookie_consent", "true");
    setAccepted(true);
  };

  if (accepted === true) return null;

  return (
    <>
      {/* Cookie consent banner */}
      <div
        className="fixed bottom-0 left-0 right-0 z-[100] p-4 sm:p-6 bg-[#09090b] border-t border-white/15 animate-in slide-in-from-bottom duration-300"
      >
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-white">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#ffaf37]">
              ✳ Cookies
            </span>
            <div className="flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1 text-sm leading-relaxed">
              <span className="text-zinc-300">
                We use essential cookies to keep your session secure and enable
                bookings. No advertising or tracking cookies are used.
              </span>
              <button
                onClick={() => setShowCookies(true)}
                className="text-xs text-[#ffaf37] hover:underline font-mono shrink-0"
              >
                Cookie Policy
              </button>
              <button
                onClick={() => setShowPrivacy(true)}
                className="text-xs text-[#ffaf37] hover:underline font-mono shrink-0"
              >
                Privacy Policy
              </button>
            </div>
          </div>
          <div className="flex gap-3 sm:justify-end shrink-0">
            <button
              onClick={accept}
              className="btn-pill px-5! py-2.5!"
            >
              <span>I Accept</span>
            </button>
          </div>
        </div>
      </div>

      {/* Cookie Policy Modal */}
      {showCookies && (
        <div
          onClick={() => setShowCookies(false)}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl bg-[#09090b] border border-white/20 rounded-[2rem] p-6 sm:p-8 shadow-2xl text-white max-h-[80vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-2xl text-white">Cookie Policy</h2>
              <button
                onClick={() => setShowCookies(false)}
                className="p-2 rounded-full border border-white/10 text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <p className="text-sm text-zinc-300 mb-4 leading-relaxed">
              Last updated: December 5, 2026
            </p>
            <section className="mb-4">
              <h3 className="font-serif text-lg text-white mb-2">1. What Are Cookies</h3>
              <p className="text-sm text-zinc-300/80 leading-relaxed">
                Cookies are small text files stored on your device when you visit
                a website. They help the site remember your preferences, maintain
                your session, and improve functionality.
              </p>
            </section>
            <section className="mb-4">
              <h3 className="font-serif text-lg text-white mb-2">2. Cookies We Use</h3>
              <p className="text-sm text-zinc-300/80 leading-relaxed">
                We use only essential cookies. We do not use advertising,
                analytics, or third-party tracking cookies.
              </p>
            </section>
            <div className="pt-4">
              <button
                onClick={accept}
                className="px-6 py-2.5 rounded-full bg-amber-400 text-black text-xs font-bold hover:bg-amber-300 transition-colors"
              >
                I Accept
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Privacy Policy Modal */}
      {showPrivacy && (
        <div
          onClick={() => setShowPrivacy(false)}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl bg-[#09090b] border border-white/20 rounded-[2rem] p-6 sm:p-8 shadow-2xl text-white max-h-[80vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-2xl text-white">Privacy Policy</h2>
              <button
                onClick={() => setShowPrivacy(false)}
                className="p-2 rounded-full border border-white/10 text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <p className="text-sm text-zinc-300 mb-4 leading-relaxed">
              Last updated: December 5, 2026
            </p>
            <section className="mb-4">
              <h3 className="font-serif text-lg text-white mb-2">1. Information We Collect</h3>
              <p className="text-sm text-zinc-300/80 leading-relaxed">
                We collect your name, email, phone, and booking details when you
                reserve a stage setup. This information is used solely to confirm
                and manage your event production booking.
              </p>
            </section>
            <section className="mb-4">
              <h3 className="font-serif text-lg text-white mb-2">2. How We Use It</h3>
              <p className="text-sm text-zinc-300/80 leading-relaxed">
                Your details are used to contact you about your booking, send
                invoices, and coordinate event logistics. We never sell or share
                your data with third parties.
              </p>
            </section>
            <section className="mb-4">
              <h3 className="font-serif text-lg text-white mb-2">3. Your Rights</h3>
              <p className="text-sm text-zinc-300/80 leading-relaxed">
                You may request access to, correction of, or deletion of your
                personal data at any time by contacting us.
              </p>
            </section>
            <div className="pt-4">
              <button
                onClick={() => setShowPrivacy(false)}
                className="px-6 py-2.5 rounded-full bg-amber-400 text-black text-xs font-bold hover:bg-amber-300 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
