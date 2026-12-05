"use client";

import React from "react";
import { motion } from "framer-motion";
import { FanDeck } from "../ui/FanDeck";
import { Check, ArrowRight, Star, AlertCircle, Eye } from "lucide-react";
import { DJ_PACKAGES, PackageDefinition, formatINR } from "../../lib/data/packages";
import { useLanguage } from "../../lib/i18n/LanguageContext";

const PKG_KEY: Record<string, string> = {
  "dj-essential": "pkg01",
  "dj-premium": "pkg02",
  "dj-honeycomb": "pkg03",
  "dj-honeycomb-plus": "pkg04",
  "dj-honeycomb-pro": "pkg05",
};

interface PackageDeckShowcaseProps {
  packages?: PackageDefinition[];
  onSelectPackage: (pkg: PackageDefinition) => void;
  onBookPackage: (pkg: PackageDefinition) => void;
  stockStatus?: Record<string, { isOutOfOrder: boolean; bottleneck?: string }>;
}

const PKG_COLORS: Record<string, string> = {
  "dj-essential": "border-amber-400/70 bg-gradient-to-b from-amber-900/10 to-black",
  "dj-premium": "border-violet-500/70 bg-gradient-to-b from-violet-900/10 to-black",
  "dj-honeycomb": "border-emerald-500/70 bg-gradient-to-b from-emerald-900/10 to-black",
  "dj-honeycomb-plus": "border-rose-500/70 bg-gradient-to-b from-rose-900/10 to-black",
  "dj-honeycomb-pro": "border-amber-500/70 bg-gradient-to-b from-amber-900/20 to-black",
};

export function PackageDeckShowcase({
  packages,
  onSelectPackage,
  onBookPackage,
  stockStatus = {},
}: PackageDeckShowcaseProps) {
  const displayedPackages = packages && packages.length > 0 ? packages : DJ_PACKAGES;
  const { dict } = useLanguage();

  const renderCard = (pkg: PackageDefinition, idx: number, hovered: boolean) => {
    const isPopular = pkg.id === "dj-premium";
    const isFlagship = pkg.id === "dj-honeycomb-pro";
    const stock = stockStatus[pkg.id];
    const isOutOfOrder = stock?.isOutOfOrder || false;
    const items = pkg.items || [];
    const color = PKG_COLORS[pkg.id];
    const borderClass = hovered
      ? `border ${color}`
      : isPopular
      ? "border border-amber-400/40"
      : "border border-white/10 hover:border-white/25";

    return (
      <div
        className={`relative rounded-3xl p-[1px] transition-all duration-300 ${borderClass} group`}
      >
        <div
          className={`relative rounded-[calc(1.5rem-1px)] p-6 flex flex-col justify-between min-h-[600px] transition-all duration-300 ${
            hovered
              ? "bg-black/80 backdrop-blur-md shadow-[0_20px_40px_-10px_rgba(0,0,0,0.6)]"
              : "bg-black/60"
          }`}
        >
          {/* Organic accent blob top-right */}
          <div className="absolute top-4 right-4 w-14 h-14 rounded-full bg-white/5 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          <div>
            <div className="flex items-center justify-between gap-2 mb-5 min-h-[24px]">
              <span className={`text-xs uppercase tracking-widest text-amber-300/80 font-mono ${color.replace("border", "text")}`}>
                0{idx + 1}
              </span>
              {isPopular && (
                <span className="px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-400/60 text-amber-300 text-xs font-bold flex items-center gap-1.5">
                  <Star className="w-2.5 h-2.5 fill-amber-400" />
                  <span>{dict.mostPopularBadge}</span>
                </span>
              )}
              {isFlagship && (
                <span className="px-2.5 py-1 rounded-full bg-amber-400/10 border border-white/30 text-white text-xs font-bold italic">
                  {dict.flagshipBadge}
                </span>
              )}
            </div>

            <h3 className="font-serif text-xl xl:text-2xl text-white mb-1.5 tracking-tight italic">
              {dict[`${PKG_KEY[pkg.id] || "pkgX"}Name` as keyof typeof dict] || pkg.name}
            </h3>
            <span className="text-xs uppercase tracking-widest text-zinc-500 mb-3 block font-mono">
              {pkg.category.replace("_", " ")}
            </span>
            <p className="font-sans text-sm text-zinc-300/80 leading-relaxed font-light max-w-md">
              {dict[`${PKG_KEY[pkg.id] || "pkgX"}Desc` as keyof typeof dict] || pkg.tagline}
            </p>
          </div>

          <div className="pt-4 border-t border-white/10 mt-auto">
            <div className="flex items-baseline gap-1 mb-3">
              <span className="font-serif text-3xl font-bold text-white italic">
                {pkg.basePrice !== null ? formatINR(pkg.basePrice) : "Contact"}
              </span>
              {pkg.basePrice === null && <span className="text-xs text-amber-300">/configure</span>}
            </div>
            <ul className="space-y-1.5 mb-4">
              {items.slice(0, 5).map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-xs text-zinc-300/90">
                  <span className="w-3.5 h-3.5 rounded-full bg-amber-400/10 border border-amber-400/30 flex items-center justify-center shrink-0">
                    <Check className="w-2 h-2 text-amber-400 stroke-[3]" />
                  </span>
                  <span className="truncate font-light">{item.name} × {item.quantity}</span>
                </li>
              ))}
            </ul>
          </div>

          {isOutOfOrder && (
            <div className="mb-3 p-2.5 rounded-xl border border-red-500/40 bg-red-950/30 text-red-300 flex items-center gap-2 text-xs">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{stock?.bottleneck ? `Booked out: ${stock.bottleneck}` : dict.outOfOrderBadge}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelectPackage(pkg);
              }}
              className="relative px-3 py-2 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 text-white text-xs font-medium transition-all group-hover:border-amber-400/60 italic flex items-center justify-center gap-1.5"
            >
              <Eye className="w-3 h-3 text-zinc-400" />
              <span>{dict.viewDetailsBtn}</span>
            </button>
            <button
              disabled={isOutOfOrder}
              onClick={(e) => {
                e.stopPropagation();
                onBookPackage(pkg);
              }}
              className={`relative px-3 py-2 rounded-full text-xs font-bold italic transition-all duration-300 flex items-center justify-center gap-1.5 ${
                isOutOfOrder
                  ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700"
                  : "bg-amber-400 text-black hover:bg-amber-300 active:scale-95 shadow-[0_0_15px_rgba(245,158,11,0.35)]"
              }`}
            >
              <span>{isOutOfOrder ? dict.outOfOrderBtn : dict.reserveBtn}</span>
              {!isOutOfOrder && <ArrowRight className="w-3 h-3" />}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section id="packages" className="py-28 px-6 md:px-14 lg:px-16 max-w-7xl mx-auto w-full relative overflow-hidden">
      {/* Organic ambient glows */}
      <div className="absolute top-1/5 left-0 w-72 h-72 bg-amber-500/8 blur-[100px] rounded-full -z-10" />
      <div className="absolute bottom-1/5 right-0 w-80 h-80 bg-violet-500/8 blur-[100px] rounded-full -z-10" />

      <div className="relative z-10 mb-14 border-b border-white/10 pb-8 flex flex-col items-start gap-2">
        <span className="text-xs uppercase tracking-widest text-amber-400/70 font-mono">Available Setups</span>
        <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl text-white leading-tight">
          {dict.djSectionTitle}
        </h2>
      </div>

      {/* Desktop: fanned 3D deck */}
      <div className="hidden xl:block w-full py-8">
        <FanDeck count={displayedPackages.length} renderCard={(i, h) => renderCard(displayedPackages[i], i, h)} />
      </div>

      {/* Mobile & tablet grid */}
      <div className="xl:hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayedPackages.map((pkg, idx) => (
          <motion.div
            key={pkg.id}
            initial={{ opacity: 0, y: 40, rotate: -1 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: (idx % 2) * 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderCard(pkg, idx, false)}
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export default PackageDeckShowcase;
