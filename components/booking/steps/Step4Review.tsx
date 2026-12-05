"use client";

import React from "react";
import { ShieldCheck, ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { formatINR, PackageDefinition } from "../../../lib/data/packages";
import { TranslationDictionary } from "../../../lib/i18n/translations";

interface Step4ReviewProps {
  dict: TranslationDictionary;
  category: "dj" | "instrument" | "custom";
  currentPkg?: PackageDefinition;
  eventType: "marriage" | "birthday" | "ear_piercing" | "corporate" | "others";
  customEventType: string;
  customSubtotal: number;
  customerName: string;
  customerPhone: string;
  eventDate: string;
  eventTimingSlot: string;
  eventStartTime: string;
  eventEndTime: string;
  eventDistrict: string;
  eventAddress: string;
  danceFloor: any;
  notes: string;
  isSubmitting: boolean;
  onNotesChange: (val: string) => void;
  onBack: () => void;
  onSubmit: () => void;
}

export function Step4Review({
  dict,
  category,
  currentPkg,
  eventType,
  customEventType,
  customSubtotal,
  customerName,
  customerPhone,
  eventDate,
  eventTimingSlot,
  eventStartTime,
  eventEndTime,
  eventDistrict,
  eventAddress,
  danceFloor,
  notes,
  isSubmitting,
  onNotesChange,
  onBack,
  onSubmit,
}: Step4ReviewProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-sans font-extrabold text-2xl sm:text-3xl normal-case tracking-tight text-white">
          {dict.step04Title}
        </h3>
        <p className="font-sans text-xs text-zinc-400 mt-1 font-light">
          {dict.step04Subtitle}
        </p>
      </div>

      {/* Summary Card */}
      <div className="ticket p-6 space-y-4">
        <div className="hairline-b pb-4 flex justify-between items-start">
          <div>
            <span className="font-mono text-[10px] text-[#ffaf37] font-bold uppercase tracking-[0.18em] block">
              SELECTED CONFIGURATION
            </span>
            <h4 className="font-sans font-bold text-xl text-white">
              {category === "dj"
                ? currentPkg?.name
                : category === "instrument"
                ? dict.instrumentMainTitle
                : dict.customMainTitle}
            </h4>
            <span className="font-sans text-xs text-zinc-400 capitalize font-light">
              Occasion: {eventType === "others" ? customEventType : eventType.replace("_", " ")}
            </span>
          </div>

          <div className="text-right">
            <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-[0.18em] block font-semibold">
              {dict.baseInvestmentLabel}
            </span>
            <span className="font-sans font-bold text-xl text-[#ffaf37]">
              {category === "dj" && currentPkg?.basePrice !== null
                ? formatINR(currentPkg?.basePrice || 0)
                : category === "instrument"
                ? formatINR(10000)
                : category === "custom"
                ? formatINR(customSubtotal)
                : "Contact / Configure"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-[0.18em] block font-semibold">
              CLIENT CONTACT
            </span>
            <p className="font-sans text-zinc-200 font-medium">{customerName}</p>
            <p className="font-mono text-zinc-400">{customerPhone}</p>
          </div>

          <div>
            <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-[0.18em] block font-semibold">
              LOGISTICS & VENUE
            </span>
            <p className="font-sans text-zinc-200 font-medium">
              Date: {eventDate}
            </p>
            <p className="font-mono text-[#ffaf37] text-[11px] font-bold">
              Slot: {eventTimingSlot.toUpperCase()} ({eventStartTime} – {eventEndTime})
            </p>
            <p className="font-sans text-zinc-400 font-light">
              {eventDistrict} — {eventAddress}
            </p>
          </div>
        </div>

        {danceFloor && (
          <div className="pt-2 hairline-t flex justify-between text-xs">
            <span className="text-zinc-300">LED Dance Floor ({danceFloor.size})</span>
            <span className="font-mono text-[#ffaf37] font-bold">
              {formatINR(danceFloor.price)}
            </span>
          </div>
        )}
      </div>

      {/* Additional Operational Notes */}
      <div>
        <label className="block font-mono text-[10px] tracking-[0.18em] text-zinc-500 uppercase mb-1.5 font-semibold">
          {dict.labelNotes}
        </label>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="e.g. Ground floor hall, 3-phase power available"
          className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-[#0e0e12] text-white font-sans text-sm focus:border-[#ffaf37] focus:outline-none transition-colors"
        />
      </div>

      {/* Final Transportation Disclaimer */}
      <div className="ticket p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-[#ffaf37] shrink-0 mt-0.5" />
        <div className="text-xs text-zinc-300 font-sans leading-relaxed">
          <span className="font-mono text-[10px] text-[#ffaf37] font-bold uppercase tracking-[0.18em] block mb-0.5">
            {dict.logisticsNoticeTitle}
          </span>
          {dict.transportDisclaimer}
        </div>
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
          onClick={onSubmit}
          disabled={isSubmitting}
          data-cursor="SUBMIT"
          className="btn-pill disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{dict.btnSubmitting}</span>
            </>
          ) : (
            <>
              <span>{dict.btnSubmitBooking}</span>
              <span className="orb"><ArrowRight className="w-4 h-4" /></span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
