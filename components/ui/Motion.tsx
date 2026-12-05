"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  animate,
} from "framer-motion";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ------------------------------------------------------------------ */
/* Reveal — fade/slide/scale in when scrolled into view                */
/* ------------------------------------------------------------------ */
type Direction = "up" | "down" | "left" | "right" | "zoom" | "blur";

export function Reveal({
  children,
  direction = "up",
  delay = 0,
  duration = 0.8,
  distance = 48,
  className,
  once = true,
}: {
  children: React.ReactNode;
  direction?: Direction;
  delay?: number;
  duration?: number;
  distance?: number;
  className?: string;
  once?: boolean;
}) {
  const from: Record<string, number | string> = { opacity: 0 };
  if (direction === "up") from.y = distance;
  if (direction === "down") from.y = -distance;
  if (direction === "left") from.x = distance;
  if (direction === "right") from.x = -distance;
  if (direction === "zoom") from.scale = 0.88;
  if (direction === "blur") from.filter = "blur(14px)";

  return (
    <motion.div
      className={className}
      initial={from}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, filter: "blur(0px)" }}
      viewport={{ once, margin: "-80px" }}
      transition={{ duration, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Stagger — children animate in sequence                              */
/* ------------------------------------------------------------------ */
export function Stagger({
  children,
  className,
  gap = 0.12,
}: {
  children: React.ReactNode;
  className?: string;
  gap?: number;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 36, scale: 0.97 },
        show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease: EASE } },
      }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* WordReveal — headline words rise one by one                         */
/* ------------------------------------------------------------------ */
export function WordReveal({
  text,
  className,
  delay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  const words = text.split(" ");
  return (
    <motion.span
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: delay } } }}
      style={{ display: "inline-block" }}
    >
      {words.map((w, i) => (
        <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top" }}>
          <motion.span
            style={{ display: "inline-block" }}
            variants={{
              hidden: { y: "110%", opacity: 0 },
              show: { y: "0%", opacity: 1, transition: { duration: 0.8, ease: EASE } },
            }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

/* ------------------------------------------------------------------ */
/* ScrollProgress — gold bar pinned to the top of the viewport         */
/* ------------------------------------------------------------------ */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.3 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-[100] origin-left bg-amber-400 "
      style={{ scaleX }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* CountUp — number ticks up when visible                              */
/* ------------------------------------------------------------------ */
export function CountUp({
  to,
  suffix = "",
  duration = 2.2,
}: {
  to: number;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, {
      duration,
      ease: "easeOut",
      onUpdate: (v) => setVal(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, to, duration]);

  return (
    <span ref={ref}>
      {val.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Marquee — infinite scrolling ribbon                                 */
/* ------------------------------------------------------------------ */
export function Marquee({
  items,
  reverse = false,
  speed = 90,
}: {
  items: string[];
  reverse?: boolean;
  speed?: number;
}) {
  const row = (
    <div className="flex shrink-0 items-center gap-10 pr-10">
      {items.map((t, i) => (
        <span key={i} className="flex items-center gap-10 whitespace-nowrap">
          <span className="font-serif text-2xl sm:text-4xl font-bold   text-transparent  hover:text-amber-300 transition-colors">
            {t}
          </span>
          <span className="text-amber-400 text-xl">✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className="relative overflow-hidden py-6 border-y border-white/5 bg-black [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
      <div
        className="flex w-max animate-marquee"
        style={{
          animationDuration: `${speed}s`,
          animationDirection: reverse ? "reverse" : "normal",
        }}
      >
        {row}
        {row}
        {row}
        {row}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* BarrelText — words wrapped on a rotating 3D cylinder                */
/* ------------------------------------------------------------------ */
export function BarrelText({
  items,
  reverse = false,
  speed = 70,
}: {
  items: string[];
  reverse?: boolean;
  speed?: number;
}) {
  const n = items.length;
  const hostRef = useRef<HTMLDivElement>(null);
  const [r, setR] = useState(420);
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const fit = () => setR(Math.round(Math.min(720, Math.max(280, el.clientWidth * 0.5))));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="relative overflow-hidden bg-black border-y border-white/5 py-5 sm:py-6 [mask-image:linear-gradient(90deg,transparent,black_14%,black_86%,transparent)]"
      style={{ perspective: "1000px" }}
    >
      {/* static pull-back so the front face sits at z=0 (true size), spinning layer inside */}
      <div className="relative mx-auto h-[clamp(36px,5vw,64px)] w-full" style={{ transformStyle: "preserve-3d", transform: `translateZ(${-r}px)` }}>
        <div
          className="absolute inset-0 animate-barrel keep-motion"
          style={{
            transformStyle: "preserve-3d",
            animationDuration: `${speed}s`,
            animationDirection: reverse ? "reverse" : "normal",
          }}
        >
          {items.map((t, i) => (
            <div
              key={t + i}
              className="absolute inset-0 flex items-center justify-center whitespace-nowrap font-serif font-bold   text-[clamp(18px,2.8vw,38px)]"
              style={{
                transform: `rotateY(${(360 / n) * i}deg) translateZ(${r}px)`,
                backfaceVisibility: "hidden",
              }}
            >
              <span className="text-amber-300">{t}</span>
              <span className="mx-[0.7em] text-amber-400 text-[0.5em]">✦</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Backdrops — aurora orbs, rising particles, equalizer bars           */
/* ------------------------------------------------------------------ */
export function AuroraBackdrop({ tint = "amber" }: { tint?: "amber" | "crimson" | "mixed" }) {
  const a = tint === "crimson" ? "bg-red-600/15" : "bg-amber-500/15";
  const b = tint === "amber" ? "bg-yellow-400/10" : "bg-red-600/12";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className={`absolute -top-24 -left-24 h-[28rem] w-[28rem] rounded-full [mask-image:radial-gradient(closest-side,var(--color-ink),transparent)] animate-drift-a keep-motion ${a}`} />
      <div className={`absolute -bottom-32 -right-24 h-[32rem] w-[32rem] rounded-full [mask-image:radial-gradient(closest-side,var(--color-ink),transparent)] animate-drift-b keep-motion ${b}`} />
    </div>
  );
}

// Deterministic pseudo-random so SSR and client markup match.
function seeded(i: number, salt: number) {
  const x = Math.sin(i * 9301 + salt * 49297) * 233280;
  // Rounded so server and client serialize identical style strings.
  return Math.round((x - Math.floor(x)) * 1000) / 1000;
}

export function Particles({ count = 22 }: { count?: number }) {
  const dots = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.round(seeded(i, 1) * 1000) / 10,
        size: Math.round((2 + seeded(i, 2) * 4) * 10) / 10,
        dur: Math.round((26 + seeded(i, 3) * 26) * 10) / 10,
        delay: -Math.round(seeded(i, 4) * 200) / 10,
        drift: Math.round((seeded(i, 5) - 0.5) * 80),
      })),
    [count]
  );
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {dots.map((d, i) => (
        <span
          key={i}
          className="absolute bottom-0 rounded-full bg-amber-300/80 shadow-[0_0_10px_rgba(251,146,60,0.9)] animate-rise keep-motion"
          style={
            {
              left: `${d.left}%`,
              width: d.size,
              height: d.size,
              animationDuration: `${d.dur}s`,
              animationDelay: `${d.delay}s`,
              "--drift": `${d.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function EqualizerBars({ bars = 40, className = "h-44" }: { bars?: number; className?: string }) {
  const list = useMemo(
    () =>
      Array.from({ length: bars }, (_, i) => ({
        dur: Math.round((5 + seeded(i, 7) * 3) * 100) / 100,
        // Neighbouring bars share a phase so the motion ripples like a real spectrum.
        delay: -Math.round(((i * 0.45) % 6 + seeded(i, 8) * 1.2) * 100) / 100,
      })),
    [bars]
  );
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-0 flex items-end gap-[3px] px-1 [mask-image:linear-gradient(to_top,black_30%,transparent)] ${className}`}
    >
      {list.map((b, i) => (
        <span
          key={i}
          className="flex-1 h-full rounded-t-[3px] bg-gradient-to-t from-amber-600 via-amber-400 to-yellow-200 origin-bottom animate-equalize keep-motion"
          style={
            {
              animationDuration: `${b.dur}s`,
              animationDelay: `${b.delay}s`,
              opacity: 0.38,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Parallax — element drifts at a different speed than the scroll      */
/* ------------------------------------------------------------------ */
export function Parallax({
  children,
  offset = 60,
  className,
}: {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Tilt — 3D mouse-follow tilt                                         */
/* ------------------------------------------------------------------ */
export function Tilt({
  children,
  className,
  max = 8,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
}) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 18 });
  const sry = useSpring(ry, { stiffness: 200, damping: 18 });
  return (
    <motion.div
      className={className}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 900 }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * max * 2);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * max * 2);
      }}
      onMouseLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* StatsStrip — animated numbers                                       */
/* ------------------------------------------------------------------ */
export function StatsStrip() {
  const stats = [
    { n: 9, s: "+", label: "Years on stage" },
    { n: 1500, s: "+", label: "Events powered" },
    { n: 100, s: "%", label: "Fail-safe backup" },
    { n: 24, s: "/7", label: "Crew on call" },
  ];
  return (
    <section className="relative overflow-hidden bg-black border-t border-white/5 py-20 px-6">
      <AuroraBackdrop tint="mixed" />
      <Stagger className="relative z-10 max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6" gap={0.15}>
        {stats.map((s) => (
          <StaggerItem key={s.label}>
            <Tilt className="h-full">
              <div className="h-full rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-sm p-8 text-center group hover:border-amber-400/50 transition-all duration-300">
                <div className="absolute top-4 left-4 w-8 h-8 rounded-full bg-amber-400/10 group-hover:bg-amber-400/20 transition-colors" />
                <div className="font-serif text-4xl sm:text-5xl font-bold text-white italic animate-shimmer-text relative z-10">
                  <CountUp to={s.n} suffix={s.s} />
                </div>
                <div className="mt-4 text-xs uppercase tracking-widest text-zinc-500 font-mono">
                  {s.label}
                </div>
              </div>
            </Tilt>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

/* Embers rising from the bottom edge of the screen */
export function Embers({ count = 22 }: { count?: number }) {
  const list = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.round(seeded(i, 11) * 1000) / 10,
        size: Math.round((2 + seeded(i, 12) * 4) * 10) / 10,
        dur: Math.round((9 + seeded(i, 13) * 12) * 10) / 10,
        delay: -Math.round(seeded(i, 14) * 200) / 10,
        drift: Math.round((seeded(i, 15) - 0.5) * 120),
        hot: seeded(i, 16) > 0.5,
      })),
    [count]
  );
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 bottom-0 z-[15] h-[70vh] overflow-hidden">
      {list.map((e, i) => (
        <span
          key={i}
          className="absolute bottom-0 rounded-full animate-rise keep-motion"
          style={
            {
              left: `${e.left}%`,
              width: e.size,
              height: e.size,
              background: e.hot ? "#fb923c" : "#fbbf24",
              boxShadow: `0 0 ${e.size * 3}px ${e.hot ? "rgba(239,68,68,0.8)" : "rgba(251,191,36,0.9)"}`,
              animationDuration: `${e.dur}s`,
              animationDelay: `${e.delay}s`,
              "--drift": `${e.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
