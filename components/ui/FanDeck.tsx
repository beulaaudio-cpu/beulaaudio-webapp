"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const OVERLAP = 0.36;

interface FanDeckProps {
  count: number;
  maxCardWidth?: number;
  minHeight?: number;
  renderCard: (index: number, hovered: boolean) => React.ReactNode;
}

export function FanDeck({ count, maxCardWidth = 290, minHeight = 620, renderCard }: FanDeckProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [cardW, setCardW] = useState(maxCardWidth);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const w = Math.floor(el.clientWidth / (1 + (1 - OVERLAP) * (count - 1) + 1.0));
      setCardW(Math.max(190, Math.min(maxCardWidth, w)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [count, maxCardWidth]);

  const mid = (count - 1) / 2;
  const k = cardW / 320;

  return (
    <div
      ref={ref}
      className="relative mx-auto flex items-center justify-center"
      style={{ perspective: "1600px", minHeight }}
      onMouseLeave={() => setHovered(null)}
    >
      {Array.from({ length: count }, (_, i) => {
        const off = i - mid;
        const isHover = hovered === i;
        const anyHover = hovered !== null;
        const base = { x: off * 35, y: Math.abs(off) * 9, rotateY: -off * 7.5, rotateZ: off * 3 };

        return (
          <motion.div
            key={i}
            onMouseEnter={() => setHovered(i)}
            animate={{
              x: (isHover ? base.x * 0.65 : base.x) * k,
              y: isHover ? -16 : base.y,
              rotateY: isHover ? 0 : base.rotateY,
              rotateZ: isHover ? 0 : base.rotateZ,
              scale: isHover ? 1.03 : anyHover ? 0.98 : 1,
              // Side cards stay fully visible — only slight dim on hover of neighbor
              opacity: anyHover && !isHover ? 0.9 : 1,
            }}
            transition={{ type: "spring", stiffness: 300, damping: 30, mass: 0.7 }}
            style={{
              transformOrigin: "bottom center",
              width: cardW,
              marginLeft: i === 0 ? 0 : -Math.round(cardW * OVERLAP),
              zIndex: isHover ? 60 : 30 - Math.round(Math.abs(off) * 5),
              willChange: "transform",
            }}
            className="relative shrink-0 cursor-pointer select-none"
          >
            {renderCard(i, isHover)}
          </motion.div>
        );
      })}
    </div>
  );
}
