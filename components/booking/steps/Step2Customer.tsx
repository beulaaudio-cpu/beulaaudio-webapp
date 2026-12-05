"use client";

import React, { useState } from "react";
import { User, Phone, ArrowLeft, ArrowRight } from "lucide-react";
import { TranslationDictionary } from "../../../lib/i18n/translations";

interface Step2CustomerProps {
  dict: TranslationDictionary;
  customerName: string;
  customerPhone: string;
  eventType: "marriage" | "birthday" | "ear_piercing" | "corporate" | "others";
  customEventType: string;
  privacyConsent: boolean;
  marketingConsent: boolean;
  onCustomerNameChange: (val: string) => void;
  onCustomerPhoneChange: (val: string) => void;
  onEventTypeChange: (val: "marriage" | "birthday" | "ear_piercing" | "corporate" | "others") => void;
  onCustomEventTypeChange: (val: string) => void;
  onPrivacyConsentChange: (val: boolean) => void;
  onMarketingConsentChange: (val: boolean) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Step2Customer({
  dict,
  customerName,
  customerPhone,
  eventType,
  customEventType,
  privacyConsent,
  marketingConsent,
  onCustomerNameChange,
  onCustomerPhoneChange,
  onEventTypeChange,
  onCustomEventTypeChange,
  onPrivacyConsentChange,
  onMarketingConsentChange,
  onBack,
  onNext,
}: Step2CustomerProps) {
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-sans font-extrabold text-2xl sm:text-3xl normal-case tracking-tight text-white">
          {dict.step02Title}
        </h3>
        <p className="font-sans text-xs text-zinc-400 mt-1 font-light">
          {dict.step02Subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block font-mono text-[10px] tracking-[0.18em] text-zinc-500 uppercase mb-1.5 font-semibold">
            {dict.labelClientName}
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => onCustomerNameChange(e.target.value)}
              placeholder="e.g. Suresh Kumar"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-[#0e0e12] text-white font-sans text-sm focus:border-[#ffaf37] focus:outline-none transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block font-mono text-[10px] tracking-[0.18em] text-zinc-500 uppercase mb-1.5 font-semibold">
            {dict.labelPhoneNumber}
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="tel"
              required
              inputMode="numeric"
              value={customerPhone}
              onChange={(e) => {
                const cleaned = e.target.value.replace(/[^\d+]/g, "").slice(0, 13);
                onCustomerPhoneChange(cleaned);
              }}
              placeholder="e.g. 9876543210"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-[#0e0e12] text-white font-sans text-sm focus:border-[#ffaf37] focus:outline-none transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Event Category Options */}
      <div>
        <label className="block font-mono text-[10px] tracking-[0.18em] text-zinc-500 uppercase mb-2 font-semibold">
          {dict.labelOccasionType}
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {[
            { id: "marriage", label: dict.occasionMarriage },
            { id: "birthday", label: dict.occasionBirthday },
            { id: "ear_piercing", label: dict.occasionEarPiercing },
            { id: "corporate", label: dict.occasionCorporate },
            { id: "others", label: dict.occasionOthers },
          ].map((ev) => (
            <button
              key={ev.id}
              type="button"
              onClick={() => onEventTypeChange(ev.id as any)}
              className={`p-3 rounded-xl border font-mono text-[10px] uppercase tracking-[0.14em] transition-[color,background-color,border-color,opacity,transform] ${
                eventType === ev.id
                  ? "border-[#ffaf37] bg-[#ffaf37] text-black font-bold"
                  : "border-white/10 bg-[#0e0e12] text-zinc-300 hover:border-white/30"
              }`}
            >
              {ev.label}
            </button>
          ))}
        </div>

        {eventType === "others" && (
          <div className="mt-3 animate-in fade-in duration-200">
            <input
              type="text"
              required
              value={customEventType}
              onChange={(e) => onCustomEventTypeChange(e.target.value)}
              placeholder={dict.specifyOccasion}
              className="w-full px-4 py-3 rounded-xl border border-[#ffaf37]/50 bg-[#0e0e12] text-white font-sans text-sm focus:border-[#ffaf37] focus:outline-none transition-colors"
            />
          </div>
        )}
      </div>

      {/* Consent Checkboxes */}
      <div className="ticket p-4 space-y-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#ffaf37] font-semibold block">
          ✳ Consent — required / optional
        </span>
        <label className="flex items-start gap-2.5 text-xs text-zinc-300 cursor-pointer">
          <input
            type="checkbox"
            checked={privacyConsent}
            onChange={(e) => onPrivacyConsentChange(e.target.checked)}
            className="mt-0.5 w-4 h-4 shrink-0 rounded border-white/30 bg-[#09090b] accent-[#ffaf37]"
          />
          <span className="leading-relaxed">
            <span className="font-mono text-[9px] uppercase tracking-wider text-[#ffaf37] mr-1">REQUIRED</span>
            I have read and agree to the <button
              onClick={() => setShowPrivacyModal(true)}
              className="text-[#ffaf37] hover:underline font-mono text-xs underline decoration-amber-400/30 decoration-underline-from-font"
            >
              Privacy Policy
            </button> and consent to the processing of my personal data for booking coordination.
          </span>
        </label>
        <label className="flex items-start gap-2.5 text-xs text-zinc-300 cursor-pointer">
          <input
            type="checkbox"
            checked={marketingConsent}
            onChange={(e) => onMarketingConsentChange(e.target.checked)}
            className="mt-0.5 w-4 h-4 shrink-0 rounded border-white/30 bg-[#09090b] accent-[#ffaf37]"
          />
          <span className="leading-relaxed">
            <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-500 mr-1">OPTIONAL</span>
            I would like to receive occasional updates about new packages and offers (optional).
          </span>
        </label>
      </div>

      <div className="flex justify-between items-center pt-4">
        <button
          type="button"
          onClick={onBack}
          className="btn-pill btn-pill--ghost"
        >
          <span className="orb"><ArrowLeft className="w-3.5 h-3.5" /></span>
          <span>{dict.btnBack}</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="btn-pill"
        >
          <span>{dict.btnNextDate}</span>
          <span className="orb"><ArrowRight className="w-4 h-4" /></span>
        </button>
      </div>

      {/* Privacy Policy Modal */}
      {showPrivacyModal && (
        <div
          onClick={() => setShowPrivacyModal(false)}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl bg-[#09090b] border border-white/20 rounded-[2rem] p-6 sm:p-8 shadow-2xl text-white max-h-[80vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-2xl text-white">Privacy Policy</h2>
              <button
                onClick={() => setShowPrivacyModal(false)}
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
                onClick={() => setShowPrivacyModal(false)}
                className="px-6 py-2.5 rounded-full bg-amber-400 text-black text-xs font-bold hover:bg-amber-300 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
