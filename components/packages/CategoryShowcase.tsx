"use client";

import React from "react";
import { motion } from "framer-motion";
import { Disc3, Music2, Sliders, ArrowRight } from "lucide-react";
import { useLanguage } from "../../lib/i18n/LanguageContext";
import { FanDeck } from "../ui/FanDeck";

interface CategoryShowcaseProps {
  onSelectCategory: (category: "dj" | "instrument" | "custom") => void;
  selectedCategory: "dj" | "instrument" | "custom";
}

const CATEGORY_COLORS: Record<string, string> = {
  dj: "border-amber-400/70 bg-gradient-to-b from-amber-900/20 to-black",
  instrument: "border-violet-500/70 bg-gradient-to-b from-violet-900/20 to-black",
  custom: "border-emerald-500/70 bg-gradient-to-b from-emerald-900/20 to-black",
};

export function CategoryShowcase({
  onSelectCategory,
  selectedCategory,
}: CategoryShowcaseProps) {
  const { dict } = useLanguage();

  const categories = [
    {
      id: "dj" as const,
      number: "01",
      title: dict.category01Name,
      subtitle: dict.category01Desc,
      priceRange: dict.category01Price,
      desc: dict.category01Detail,
      icon: Disc3,
      tag: dict.category01Tag,
      color: CATEGORY_COLORS.dj,
    },
    {
      id: "instrument" as const,
      number: "02",
      title: dict.category02Name,
      subtitle: dict.category02Desc,
      priceRange: dict.category02Price,
      desc: dict.category02Detail,
      icon: Music2,
      tag: dict.category02Tag,
      color: CATEGORY_COLORS.instrument,
    },
    {
      id: "custom" as const,
      number: "03",
      title: dict.category03Name,
      subtitle: dict.category03Desc,
      priceRange: dict.category03Price,
      desc: dict.category03Detail,
      icon: Sliders,
      tag: dict.category03Tag,
      color: CATEGORY_COLORS.custom,
    },
  ];

  const renderCard = (idx: number, hovered: boolean) => {
    const cat = categories[idx];
    const isSelected = selectedCategory === cat.id;
    const Icon = cat.icon;
    return (
      <div
        onClick={() => onSelectCategory(cat.id)}
        className={`relative rounded-3xl p-[1px] transition-all duration-300 cursor-pointer ${
          hovered || isSelected ? `border ${cat.color}` : "border border-white/10"
        } group`}
      >
        <div
          className={`relative rounded-[calc(1.5rem-1px)] p-6 flex flex-col justify-between min-h-[480px] transition-all duration-300 ${
            hovered
              ? "bg-black/80 backdrop-blur-md shadow-[0_20px_40px_-10px_rgba(0,0,0,0.6)]"
              : "bg-black/60"
          }`}
        >
          {/* Organic top-right accent blob */}
          <div className="absolute top-4 right-4 w-12 h-12 rounded-full bg-white/5 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          <div>
            <div className="flex items-center justify-between mb-6">
              <span className={`text-xs uppercase tracking-widest text-amber-300 font-mono ${cat.color.replace("border", "text")}`}>
                {cat.number}
              </span>
              <Icon className="w-5 h-5 text-zinc-400 group-hover:text-white transition-colors" />
            </div>
            <h3 className="font-serif text-2xl xl:text-3xl text-white mb-2 tracking-tight italic">
              {cat.title}
            </h3>
            <span className="text-xs uppercase tracking-widest text-zinc-500 mb-4 block font-mono">
              {cat.tag}
            </span>
            <p className="text-sm text-zinc-300/80 leading-relaxed font-light max-w-md">
              {cat.desc}
            </p>
          </div>
          <div className="pt-6 mt-auto border-t border-white/10">
            <div className="flex items-baseline gap-2 mb-3">
              <span className="font-serif text-xl text-white">{cat.priceRange}</span>
              <span className="text-xs text-zinc-500">/night</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-400/80">{dict.exploreSectionBtn}</span>
              <span className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center bg-white/5 group-hover:bg-amber-400 group-hover:border-amber-400 transition-all">
                <ArrowRight className="w-4 h-4 text-white group-hover:text-black" />
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section id="services" className="relative py-28 px-6 md:px-14 lg:px-16 max-w-7xl mx-auto overflow-hidden">
      {/* Organic gradient glow behind cards */}
      <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-amber-500/10 blur-[100px] rounded-full -z-10" />
      <div className="absolute bottom-1/4 right-1/8 w-80 h-80 bg-violet-500/10 blur-[100px] rounded-full -z-10" />

      <div className="relative z-10 mb-14 border-b border-white/10 pb-8 flex flex-col items-start gap-2">
        <span className="text-xs uppercase tracking-widest text-amber-400/70 font-mono">Our Expertise</span>
        <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl text-white leading-tight">
          {dict.servicesTitle}
        </h2>
      </div>

      <div className="hidden xl:block py-6">
        <FanDeck count={categories.length} minHeight={520} renderCard={renderCard} />
      </div>

      <div className="xl:hidden grid grid-cols-1 md:grid-cols-3 gap-6">
        {categories.map((cat, idx) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 40, rotate: -2 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderCard(idx, false)}
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export default CategoryShowcase;
