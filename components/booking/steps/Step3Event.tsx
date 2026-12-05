"use client";

import React from "react";
import { Calendar, MapPin, Loader2, ShieldCheck, ArrowLeft, ArrowRight } from "lucide-react";
import { TranslationDictionary } from "../../../lib/i18n/translations";

interface Step3EventProps {
  dict: TranslationDictionary;
  eventDate: string;
  eventTimingSlot: "morning" | "evening" | "full_day" | "night" | "custom";
  eventStartTime: string;
  eventEndTime: string;
  eventDistrict: string;
  eventAddress: string;
  isCheckingAvail: boolean;
  availResult: {
    available: boolean;
    status: "AVAILABLE" | "LIMITED" | "UNAVAILABLE";
    message?: string;
  } | null;
  onDateChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSlotChange: (slot: "morning" | "evening" | "full_day") => void;
  onDistrictChange: (val: string) => void;
  onAddressChange: (val: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Step3Event({
  dict,
  eventDate,
  eventTimingSlot,
  eventDistrict,
  eventAddress,
  isCheckingAvail,
  availResult,
  onDateChange,
  onSlotChange,
  onDistrictChange,
  onAddressChange,
  onBack,
  onNext,
}: Step3EventProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-sans font-extrabold text-2xl sm:text-3xl normal-case tracking-tight text-white">
          {dict.step03Title}
        </h3>
        <p className="font-sans text-xs text-zinc-400 mt-1 font-light">
          {dict.step03Subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block font-mono text-[10px] tracking-[0.18em] text-zinc-500 uppercase mb-1.5 font-semibold">
            {dict.labelEventDate}
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              required
              min={new Date().toISOString().split("T")[0]}
              value={eventDate}
              onChange={onDateChange}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-[#0e0e12] text-white font-mono text-sm focus:border-[#ffaf37] focus:outline-none transition-colors"
            />
          </div>

          {/* Real-time availability indicator */}
          {isCheckingAvail && (
            <div className="flex items-center gap-2 text-xs text-zinc-400 mt-2">
              <Loader2 className="w-3 h-3 animate-spin text-amber-400" />
              <span>Checking warehouse equipment inventory...</span>
            </div>
          )}

          {availResult && !isCheckingAvail && (
            <div
              className={`mt-2 p-2.5 rounded-lg border text-xs flex items-center gap-2 ${
                availResult.available
                  ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-300"
                  : "border-red-500/40 bg-red-950/30 text-red-300"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  availResult.available ? "bg-emerald-400" : "bg-red-400"
                }`}
              />
              <span className="font-mono uppercase font-bold tracking-wider">
                {availResult.status}:
              </span>
              <span className="font-sans">{availResult.message}</span>
            </div>
          )}
        </div>

        <div>
          <label className="block font-mono text-[10px] tracking-[0.18em] text-zinc-500 uppercase mb-1.5 font-semibold">
            {dict.labelDistrict}
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              value={eventDistrict}
              onChange={(e) => onDistrictChange(e.target.value)}
              placeholder="e.g. Chennai, Madurai, Coimbatore"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-[#0e0e12] text-white font-sans text-sm focus:border-[#ffaf37] focus:outline-none transition-colors"
            />
          </div>
        </div>
      </div>

      {/* EVENT TIMING & TIME SLOTS */}
      <div>
        <label className="block font-mono text-[10px] tracking-[0.18em] text-zinc-500 uppercase mb-2 font-semibold">
          {dict.labelTimingWindow}
        </label>
        <div className="grid grid-cols-3 gap-2 mb-2">
          {[
            { id: "morning", label: dict.slotMorning || "Morning" },
            { id: "evening", label: dict.slotEvening || "Evening" },
            { id: "full_day", label: dict.slotFullDay || "Full Day" },
          ].map((slot) => (
            <button
              key={slot.id}
              type="button"
              onClick={() => onSlotChange(slot.id as any)}
              className={`py-3 px-2 rounded-xl border text-center transition-[color,background-color,border-color,opacity,transform] ${
                eventTimingSlot === slot.id
                  ? "border-[#ffaf37] bg-[#ffaf37]/15 text-[#ffaf37] font-bold"
                  : "border-white/10 bg-[#0e0e12] text-zinc-400 hover:border-white/30 hover:text-white"
              }`}
            >
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em]">
                {slot.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block font-mono text-[10px] tracking-wider text-zinc-400 uppercase mb-1.5 font-semibold">
          {dict.labelVenueAddress}
        </label>
        <textarea
          rows={2}
          required
          value={eventAddress}
          onChange={(e) => onAddressChange(e.target.value)}
          placeholder="Hall name, door number, street, landmark"
          className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#0e0e12] text-white font-sans text-sm focus:border-[#ffaf37] focus:outline-none transition-colors"
        />
      </div>

      {/* Mandatory Transportation Disclaimer */}
      <div className="ticket p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-[#ffaf37] shrink-0 mt-0.5" />
        <div className="text-xs text-zinc-300 font-sans">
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
          onClick={onNext}
          className="btn-pill"
        >
          <span>{dict.btnNextReview}</span>
          <span className="orb"><ArrowRight className="w-4 h-4" /></span>
        </button>
      </div>
    </div>
  );
}
