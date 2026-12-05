"use client";

import React from "react";
import { Sliders, Plus, Minus, ArrowRight } from "lucide-react";
import {
  ALL_PACKAGES,
  CUSTOM_ITEMS_CATALOG,
  formatINR,
} from "../../../lib/data/packages";
import { TranslationDictionary } from "../../../lib/i18n/translations";

interface Step1PackageProps {
  dict: TranslationDictionary;
  category: "dj" | "instrument" | "custom";
  selectedPackageId: string;
  customItems: { itemId: string; quantity: number }[];
  customSubtotal: number;
  hasAcousticImbalance: boolean;
  onSelectCategory: (cat: "dj" | "instrument" | "custom") => void;
  onSelectPackageId: (id: string) => void;
  onApplyPreset: (preset: "starter" | "full") => void;
  onUpdateCustomItem: (itemId: string, delta: number) => void;
  onNext: () => void;
}

export function Step1Package({
  dict,
  category,
  selectedPackageId,
  customItems,
  customSubtotal,
  hasAcousticImbalance,
  onSelectCategory,
  onSelectPackageId,
  onApplyPreset,
  onUpdateCustomItem,
  onNext,
}: Step1PackageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-sans font-extrabold text-2xl sm:text-3xl normal-case tracking-tight text-white">
          {dict.step01Title}
        </h3>
        <p className="font-sans text-xs text-zinc-400 mt-1 font-light">
          {dict.step01Subtitle}
        </p>
      </div>

      {/* Category Switcher */}
      <div className="grid grid-cols-3 gap-3">
        {(["dj", "instrument", "custom"] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => onSelectCategory(cat)}
            className={`p-3 rounded-xl border font-mono text-[10px] uppercase tracking-[0.18em] transition-[color,background-color,border-color,opacity,transform] ${
              category === cat
                ? "border-[#ffaf37] bg-[#ffaf37]/15 text-[#ffaf37] font-bold"
                : "border-white/10 bg-[#0e0e12] text-zinc-400 hover:border-white/25"
            }`}
          >
            {cat === "dj" ? dict.navSetups : cat === "instrument" ? dict.navInstruments : dict.navCustom}
          </button>
        ))}
      </div>

      {/* If DJ Category, pick from packages */}
      {category === "dj" && (
        <div className="space-y-3">
          <span className="font-mono text-[10px] text-zinc-500 tracking-[0.18em] uppercase block font-semibold">
            AVAILABLE DJ SETUPS:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ALL_PACKAGES.filter((p) => p.category === "dj").map((pkg, pIdx) => (
              <button
                key={pkg.id}
                type="button"
                onClick={() => onSelectPackageId(pkg.id)}
                className={`p-4 rounded-xl border text-left transition-[color,background-color,border-color,opacity,transform] ${
                  selectedPackageId === pkg.id
                    ? "border-[#ffaf37] bg-[#ffaf37]/10 text-white"
                    : "border-white/10 bg-[#0e0e12] text-zinc-400 hover:border-white/30"
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="font-sans font-bold text-sm text-white">
                    {dict[`pkg0${pIdx + 1}Name` as keyof typeof dict] || pkg.name}
                  </span>
                  <span className="font-mono text-xs text-[#ffaf37] font-bold">
                    {pkg.basePrice !== null ? formatINR(pkg.basePrice) : "Contact / Configure"}
                  </span>
                </div>
                <p className="font-sans text-[11px] text-zinc-400 line-clamp-1 font-light">
                  {dict[`pkg0${pIdx + 1}Desc` as keyof typeof dict] || pkg.tagline}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* If Instrument Category */}
      {category === "instrument" && (
        <div className="ticket p-6">
          <div className="flex justify-between items-center mb-2">
            <h4 className="font-sans font-bold text-xl text-white">
              {dict.instrumentMainTitle}
            </h4>
            <span className="font-mono text-sm text-[#ffaf37] font-bold">₹10,000</span>
          </div>
          <p className="font-sans text-xs text-zinc-400 mb-4 font-light leading-relaxed">
            {dict.instrumentSubtitle}
          </p>
        </div>
      )}

      {/* If Custom Category: Full Interactive In-Drawer Configurator */}
      {category === "custom" && (
        <div className="space-y-4">
          {/* Configurator Header & Presets */}
          <div className="ticket p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="font-sans font-bold text-base normal-case tracking-wider flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#ffaf37]" />
                <span>{dict.customMainTitle}</span>
              </h4>
              <p className="font-sans text-[11px] text-zinc-400 mt-0.5 font-light">
                {dict.customSubtitle}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onApplyPreset("starter")}
                className="chip chip-dj"
              >
                {dict.customStandardRigPreset}
              </button>
              <button
                type="button"
                onClick={() => onApplyPreset("full")}
                className="chip chip-custom"
              >
                {dict.customFullStagePreset}
              </button>
            </div>
          </div>

          {/* Acoustic Rule Alert */}
          {hasAcousticImbalance && (
            <div className="p-3 rounded-xl border border-[#ffaf37]/40 bg-[#ffaf37]/[0.07] flex items-center justify-between gap-3 text-xs text-amber-200">
              <span className="font-sans">
                {dict.customVrxWarning}
              </span>
              <button
                type="button"
                onClick={() => onUpdateCustomItem("bass-18", 2)}
                className="px-3 py-1 rounded-md bg-[#ffaf37] hover:bg-[#ffc25e] text-black font-mono text-[10px] font-bold uppercase shrink-0 transition-colors"
              >
                + Add 2 Bass
              </button>
            </div>
          )}

          {/* Equipment Items Grid with +/- Steppers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[320px] overflow-y-auto pr-1">
            {CUSTOM_ITEMS_CATALOG.map((item) => {
              const currentQty =
                customItems.find((ci) => ci.itemId === item.id)?.quantity || 0;
              return (
                <div
                  key={item.id}
                  className={`p-3 rounded-xl border flex items-center justify-between transition-colors ${
                    currentQty > 0
                      ? "border-[#ffaf37]/60 bg-[#ffaf37]/[0.07]"
                      : "border-white/10 bg-[#0e0e12]"
                  }`}
                >
                  <div className="flex-grow mr-2">
                    <span className="font-sans font-bold text-xs text-white block">
                      {item.name}
                    </span>
                    <span className="font-mono text-[10px] text-[#ffaf37] font-semibold">
                      {formatINR(item.unitPrice)} / {item.unitLabel || "unit"}
                    </span>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-1.5 shrink-0 bg-[#09090b] rounded-lg p-1 border border-white/10">
                    <button
                      type="button"
                      onClick={() => onUpdateCustomItem(item.id, -1)}
                      disabled={currentQty === 0}
                      aria-label={`Decrease ${item.name}`}
                      className="w-6 h-6 rounded flex items-center justify-center text-white hover:bg-white/20 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-mono text-xs font-bold text-white w-5 text-center">
                      {currentQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateCustomItem(item.id, 1)}
                      aria-label={`Increase ${item.name}`}
                      className="w-6 h-6 rounded flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                    >
                      <Plus className="w-3 h-3 text-amber-400" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Custom Subtotal Bar */}
          <div className="ticket !border-[#ffaf37]/50 p-4 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-mono text-[9px] tracking-[0.18em] text-zinc-500 uppercase font-semibold">
                {dict.customTotalInvestment}:
              </span>
              <span className="font-sans text-[11px] text-zinc-400">
                {customItems.reduce((sum, ci) => sum + ci.quantity, 0)} {dict.customUnitsSelected}
              </span>
            </div>
            <div className="font-sans font-extrabold text-2xl font-bold text-[#ffaf37]">
              {formatINR(customSubtotal)}
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end pt-4">
        <button
          type="button"
          onClick={onNext}
          className="btn-pill"
        >
          <span>{dict.btnNextDetails}</span>
          <span className="orb"><ArrowRight className="w-4 h-4" /></span>
        </button>
      </div>
    </div>
  );
}
