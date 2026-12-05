"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CUSTOM_ITEMS_CATALOG, formatINR } from "../../lib/data/packages";
import { Plus, Minus, ArrowRight, RotateCcw } from "lucide-react";
import { useLanguage } from "../../lib/i18n/LanguageContext";
import { usePricingVersion } from "../../lib/pricing/usePricingVersion";
import { SpotlightCard } from "../ui/SpotlightCard";

interface CustomConfiguratorProps {
  onRequestBooking: (customItems: { itemId: string; quantity: number }[], total: number) => void;
}

export function CustomConfigurator({ onRequestBooking }: CustomConfiguratorProps) {
  const { dict } = useLanguage();
  usePricingVersion();
  const catalog = CUSTOM_ITEMS_CATALOG.filter((i) => i.enabled !== false);

  // Quantities keyed strictly by catalog item IDs
  const [quantities, setQuantities] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    catalog.forEach((item) => {
      initial[item.id] = 0;
    });
    return initial;
  });

  const updateQuantity = (id: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[id] || 0;
      const next = Math.max(0, current + delta);
      const updated = { ...prev, [id]: next };
      // VRX tops always need an 18 Sound — add one automatically.
      if (id === "vrx-top" && next > 0 && !(updated["bass-18"] > 0)) updated["bass-18"] = 1;
      return updated;
    });
  };

  const resetAll = () => {
    const reset: Record<string, number> = {};
    catalog.forEach((item) => {
      reset[item.id] = 0;
    });
    setQuantities(reset);
  };

  // Preset Handlers
  const applyPreset = (preset: "standard" | "full") => {
    const next: Record<string, number> = {};
    catalog.forEach((item) => {
      next[item.id] = 0;
    });

    if (preset === "standard") {
      next["vrx-top"] = 2;
      next["bass-18"] = 2;
      next["cordless-mic-pair"] = 1;
    } else {
      next["vrx-top"] = 4;
      next["bass-18"] = 4;
      next["parcan-unit"] = 8;
      next["sharpy-pair"] = 2;
      next["smoke-package"] = 1;
      next["cordless-mic-pair"] = 1;
    }
    setQuantities(next);
  };

  // Check VRX dependency constraint: VRX Top > 0 requires 18" Bass > 0
  const vrxSelected = (quantities["vrx-top"] || 0) > 0;
  const bass18Selected = (quantities["bass-18"] || 0) > 0;
  const vrxDependencyError = vrxSelected && !bass18Selected; // auto-resolved in updateQuantity

  // Calculate selected count and active items (prices omitted per specification)
  const { selectedCount, activeItems, totalPrice } = useMemo(() => {
    let count = 0;
    let total = 0;
    const active: { itemId: string; quantity: number }[] = [];

    for (const item of catalog) {
      const qty = quantities[item.id] || 0;
      if (qty > 0) {
        count += qty;
        total += item.unitPrice * qty;
        active.push({ itemId: item.id, quantity: qty });
      }
    }

    return { selectedCount: count, activeItems: active, totalPrice: total };
  }, [quantities, catalog]);

  const handleProceed = () => {
    if (selectedCount === 0 || vrxDependencyError) return;
    onRequestBooking(activeItems, totalPrice);
  };

  return (
    <section id="custom" className="relative py-28 px-6 md:px-14 lg:px-16 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 border-b border-white/10 pb-8">
        <div>
          <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl   text-white ">
            {dict.customTitle}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Interactive Catalog Grid with Windows 10 Reveal Highlight */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => applyPreset("standard")}
                className="px-3 py-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 hover:bg-amber-400/20 text-amber-300  text-xs font-semibold  transition-colors"
              >
                {dict.customStandardRigPreset}
              </button>
              <button
                type="button"
                onClick={() => applyPreset("full")}
                className="px-3 py-1.5 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 text-zinc-300  text-xs  transition-colors"
              >
                {dict.customFullStagePreset}
              </button>
            </div>

            <button
              onClick={resetAll}
              className=" text-xs text-zinc-400 hover:text-white   flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{dict.customResetBtn}</span>
            </button>
          </div>

          {/* Catalog Items Grid with Windows 10 Reveal Highlight */}
          <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
            {catalog.map((item, cIdx) => {
              const qty = quantities[item.id] || 0;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5, delay: cIdx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className="h-full"
                >
                  <SpotlightCard
                    className={`transition-[color,background-color,border-color,opacity,transform] duration-300 h-full ${
                      qty > 0 ? " border-amber-400/50" : ""
                    }`}
                    borderGlowColor={qty > 0 ? "rgba(251, 191, 36, 0.85)" : "rgba(251, 191, 36, 0.45)"}
                  >
                    <div className="p-4 flex flex-col justify-between h-full gap-3">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h4 className="font-serif text-sm sm:text-base  text-white leading-snug">
                            {item.name}
                          </h4>
                          <span className=" text-xs font-bold text-amber-300 shrink-0 px-2 py-0.5 rounded bg-amber-400/10 border border-amber-400/20">
                            {formatINR(item.unitPrice)}
                          </span>
                        </div>

                      </div>

                      {/* Quantity Stepper */}
                      <div className="flex items-center justify-between pt-3 border-t border-white/10">
                        <span className=" text-xs font-bold text-amber-400">
                          {qty > 0 ? formatINR(item.unitPrice * qty) : ""}
                        </span>

                        <div className="flex items-center gap-2 bg-black/60 rounded-xl p-1 border border-white/15">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -1)}
                            disabled={qty === 0}
                            aria-label={`Decrease ${item.name}`}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-white hover:bg-white/20 disabled:opacity-30 disabled:hover:bg-transparent transition-[color,background-color,border-color,opacity,transform] active:scale-90"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className=" text-xs font-bold text-white w-6 text-center">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 1)}
                            aria-label={`Increase ${item.name}`}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-white hover:bg-amber-400 hover:text-black transition-[color,background-color,border-color,opacity,transform] active:scale-90"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-4 lg:sticky lg:top-28">
          <SpotlightCard className="shadow-2xl">
            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex items-end justify-between gap-3">
                <span className=" text-xs  text-zinc-400 ">Total</span>
                <motion.span
                  key={totalPrice}
                  initial={{ scale: 1.25, opacity: 0.4 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 18 }}
                  className="font-serif text-4xl sm:text-5xl font-bold text-amber-300"
                >
                  {formatINR(totalPrice)}
                </motion.span>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1 min-h-[2.5rem]">
                <AnimatePresence initial={false}>
                  {activeItems.map((ai) => {
                    const def = catalog.find((c) => c.id === ai.itemId);
                    if (!def) return null;
                    return (
                      <motion.div
                        key={ai.itemId}
                        layout
                        initial={{ opacity: 0, x: 20, height: 0 }}
                        animate={{ opacity: 1, x: 0, height: "auto" }}
                        exit={{ opacity: 0, x: -20, height: 0 }}
                        className="flex items-center justify-between text-xs py-1.5 border-b border-white/5 text-zinc-300"
                      >
                        <span className="truncate pr-2">{def.name} × {ai.quantity}</span>
                        <span className=" text-amber-300 font-semibold shrink-0">
                          {formatINR(def.unitPrice * ai.quantity)}
                        </span>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              <button
                type="button"
                disabled={selectedCount === 0}
                onClick={handleProceed}
                className={`w-full py-4 rounded-full  text-xs font-bold   transition-[color,background-color,border-color,opacity,transform] flex items-center justify-center gap-2 ${
                  selectedCount === 0
                    ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700"
                    : "bg-amber-400 hover:bg-amber-300 text-black  active:scale-95 hover:scale-[1.02]"
                }`}
              >
                <span>{dict.customRequestBookingBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}

export default CustomConfigurator;
