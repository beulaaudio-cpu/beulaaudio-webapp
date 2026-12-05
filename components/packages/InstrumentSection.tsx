"use client";

import React from "react";
import { motion } from "framer-motion";
import { INSTRUMENT_SETUP, formatINR } from "../../lib/data/packages";
import { Mic2, Radio, SlidersHorizontal, Volume2, ArrowRight, Music } from "lucide-react";
import { useLanguage } from "../../lib/i18n/LanguageContext";
import { SpotlightCard } from "../ui/SpotlightCard";

interface InstrumentSectionProps {
  onBookInstrument: () => void;
}

export function InstrumentSection({ onBookInstrument }: InstrumentSectionProps) {
  const { dict } = useLanguage();

  const highlightIcons: Record<string, any> = {
    "VRX Top speaker": Volume2,
    "18 Sound speaker": Volume2,
    "Digital Mixer (UI16 / SI3 / Midas M32)": SlidersHorizontal,
    "Monitor (QSC K12)": Radio,
    "Instrument Cable - Mono, Stereo": Music,
    "Mic, Cord, Stand": Mic2,
  };

  return (
    <section id="instruments" className="relative py-28 px-6 md:px-14 lg:px-16 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 border-b border-white/10 pb-8">
        <div>
          <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl   text-white ">
            {dict.instrumentTitle}
          </h2>
        </div>
      </div>

      {/* Main Feature Showcase Grid with Windows 10 Reveal Highlight Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        {/* Left Specification Card */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 h-full"
        >
          <SpotlightCard className="h-full shadow-2xl" spotlightColor="rgba(251, 191, 36, 0.12)" borderGlowColor="rgba(251, 191, 36, 0.65)">
            <div className="p-6 sm:p-10 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className=" text-xs  text-amber-300 font-bold  px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30">
                    {dict.instrumentBadge}
                  </span>
                </div>

                <h3 className="font-serif text-3xl sm:text-4xl  text-white  mb-3">
                  {dict.instrumentMainTitle}
                </h3>

                {/* Equipment Highlights Grid with micro-glow tiles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
                  {INSTRUMENT_SETUP.items.map((item, idx) => {
                    const IconComponent = highlightIcons[item.name] || Volume2;
                    return (
                      <motion.div
                        key={idx}
                        whileHover={{ scale: 1.03, y: -2 }}
                        transition={{ duration: 0.2 }}
                        className="p-4 rounded-2xl border border-white/10 bg-white/[0.03] hover:border-amber-400/40 hover:bg-white/[0.06] transition-[color,background-color,border-color,opacity,transform] flex items-center gap-4 group shadow-sm"
                      >
                        <div className="p-3 rounded-xl bg-amber-400/10 border border-amber-400/30 text-amber-300 shrink-0 group-hover:rotate-6 transition-transform duration-300 ">
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-serif text-sm font-bold text-white block group-hover:text-amber-300 transition-colors">
                            {item.name}
                          </span>
                          <span className=" text-xs text-amber-300 font-semibold">
                            {item.quantity} {item.unit || "Units"}
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Pricing & Reservation Action */}
              <div className="pt-8 border-t border-white/10 mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <span className=" text-xs  text-zinc-400  block font-semibold">
                    {dict.instrumentPriceLabel}
                  </span>
                  <div className="font-serif text-4xl font-bold text-white  mt-0.5">
                    {INSTRUMENT_SETUP.basePrice ? formatINR(INSTRUMENT_SETUP.basePrice) : "₹10,000"}
                  </div>
                </div>

                <button
                  onClick={onBookInstrument}
                  className="px-8 py-4 rounded-full bg-amber-400 text-black  text-xs font-bold   transition-[color,background-color,border-color,opacity,transform]  flex items-center justify-center gap-2 active:scale-95 hover:scale-[1.04]"
                >
                  <span>{dict.instrumentBookBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* Right Architectural Breakdown Card */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 h-full"
        >
          <SpotlightCard className="h-full shadow-2xl" spotlightColor="rgba(251, 191, 36, 0.12)" borderGlowColor="rgba(251, 191, 36, 0.65)">
            <div className="p-6 sm:p-8 flex flex-col justify-between h-full">
              <div>
                <span className=" text-xs  text-amber-300  block mb-3 font-semibold px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 w-fit">
                  {dict.instrumentFeaturesTitle}
                </span>
                <h4 className="font-serif text-2xl  text-white  mb-4">
                  {dict.instrumentFeature2Title}
                </h4>
                <p className="font-sans text-sm text-zinc-400 leading-relaxed font-light mb-6">
                  {dict.instrumentFeature2Desc}
                </p>

                <div className="space-y-4 pt-2">
                  <div className="p-4 rounded-2xl border border-white/10 bg-white/[0.02] hover:border-amber-400/30 transition-colors">
                    <div className="font-serif text-sm font-bold text-white mb-1">
                      {dict.instrumentFeature1Title}
                    </div>
                    <div className="font-sans text-xs text-zinc-400 font-light">
                      {dict.instrumentFeature1Desc}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl border border-white/10 bg-white/[0.02] hover:border-amber-400/30 transition-colors">
                    <div className="font-serif text-sm font-bold text-white mb-1">
                      {dict.instrumentFeature3Title}
                    </div>
                    <div className="font-sans text-xs text-zinc-400 font-light">
                      {dict.instrumentFeature3Desc}
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </SpotlightCard>
        </motion.div>
      </div>
    </section>
  );
}

export default InstrumentSection;
