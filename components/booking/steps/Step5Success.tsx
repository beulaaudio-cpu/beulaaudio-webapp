"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { TranslationDictionary } from "../../../lib/i18n/translations";

interface Step5SuccessProps {
  dict: TranslationDictionary;
  bookingId?: string;
  eventDate: string;
  eventType: string;
  onTrackPackage: () => void;
  onClose: () => void;
}

export function Step5Success({
  dict,
  bookingId,
  eventDate,
  eventType,
  onTrackPackage,
  onClose,
}: Step5SuccessProps) {
  return (
    <div className="py-8 text-center space-y-6 animate-in zoom-in-95 duration-500">
      <div className="w-16 h-16 rounded-full bg-[#ffaf37]/15 border border-[#ffaf37]/40 flex items-center justify-center mx-auto text-[#ffaf37]">
        <Sparkles className="w-8 h-8 animate-pulse" />
      </div>

      <div>
        <span className="font-mono text-[10px] tracking-[0.3em] text-[#ffaf37] font-bold uppercase block mb-2">
          // {dict.step05Success}
        </span>
        <h3 className="font-sans font-extrabold text-3xl sm:text-4xl normal-case tracking-tight text-white">
          RESERVATION RECEIVED
        </h3>
        <p className="font-sans text-sm text-zinc-400 mt-2 max-w-md mx-auto font-light">
          Your Beula Audio event setup request has been recorded in our dispatch queue. Our production engineer will review stage logistics and call you shortly.
        </p>
      </div>

      {/* Receipt Summary Details */}
      <div className="ticket max-w-md mx-auto p-6 text-left space-y-3 font-mono text-xs">
        <div className="flex justify-between hairline-b pb-2">
          <span className="text-zinc-500 uppercase tracking-[0.18em]">REFERENCE ID:</span>
          <span className="text-[#ffaf37] font-bold">{bookingId}</span>
        </div>
        <div className="flex justify-between hairline-b pb-2">
          <span className="text-zinc-500 uppercase tracking-[0.18em]">EVENT DATE:</span>
          <span className="text-white">{eventDate}</span>
        </div>
        <div className="flex justify-between hairline-b pb-2">
          <span className="text-zinc-500 uppercase tracking-[0.18em]">OCCASION:</span>
          <span className="text-white uppercase">{eventType}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500 uppercase tracking-[0.18em]">STATUS:</span>
          <span className="text-[#ffaf37] font-bold uppercase">PENDING ALLOCATION</span>
        </div>
      </div>

      <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          type="button"
          onClick={onTrackPackage}
          className="btn-pill w-full sm:w-auto justify-center"
        >
          <span>TRACK THIS PACKAGE</span>
          <span className="orb"><Sparkles className="w-4 h-4" /></span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="btn-pill btn-pill--ghost w-full sm:w-auto justify-center"
        >
          <span>RETURN TO WEBSITE</span>
        </button>
      </div>
    </div>
  );
}
