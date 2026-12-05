"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const STAGES = [
  "Building the stage",
  "Connecting XLR cables",
  "Patching the mixer",
  "Tuning the line array",
  "Focusing the lights",
  "Soundcheck, one two",
  "Lights on",
];

interface ModelLoadingScreenProps {
  isLoaded: boolean;
}

const LOADING_PHRASES = [
  "Building stage...",
  "Connecting XLR...",
  "Tuning line arrays...",
  "Lights on...",
  "Powering amplifiers...",
  "Calibrating soundstage...",
];

export function ModelLoadingScreen({ isLoaded }: ModelLoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [show, setShow] = useState(true);
  const [phraseIndex, setPhraseIndex] = useState(0);

  // Rotate stage preparation messages smoothly
  useEffect(() => {
    if (isLoaded) return;
    const phraseInterval = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % LOADING_PHRASES.length);
    }, 1400);
    return () => clearInterval(phraseInterval);
  }, [isLoaded]);

  // Animate a fake progress bar that accelerates then waits for real load
  useEffect(() => {
    if (isLoaded) return;
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 85) { clearInterval(interval); return 85; } // stall at 85% waiting for real load
        return p + Math.random() * 8;
      });
    }, 180);
    return () => clearInterval(interval);
  }, [isLoaded]);

  // Wait for the whole page: scripts/styles (window load), fonts and every image
  const [pageReady, setPageReady] = useState(false);
  const [forceOpen, setForceOpen] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStageIdx((i) => Math.min(i + 1, STAGES.length - 2)), 1400);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    let cancelled = false;
    const imagesDone = () =>
      Promise.all(
        Array.from(document.images)
          // only what is on the first screen: lazy images further down load when scrolled to
          .filter((img) => img.loading !== "lazy" && img.getBoundingClientRect().top < window.innerHeight * 1.5)
          .map((img) =>
          img.complete ? Promise.resolve() : new Promise<void>((res) => { img.addEventListener("load", () => res(), { once: true }); img.addEventListener("error", () => res(), { once: true }); })
        )
      );
    const windowLoaded = () =>
      document.readyState === "complete" ? Promise.resolve() : new Promise<void>((res) => window.addEventListener("load", () => res(), { once: true }));
    const fontsDone = () => (document.fonts?.ready ? document.fonts.ready.then(() => undefined) : Promise.resolve());

    Promise.all([windowLoaded(), fontsDone()])
      .then(() => imagesDone())
      .then(() => new Promise((r) => setTimeout(r, 500))) // let first paint settle
      .then(() => {
        if (!cancelled) setPageReady(true);
      });
    // safety net so a stuck request can never trap the visitor
    const cap = setTimeout(() => {
      setPageReady(true);
      setForceOpen(true);
    }, 3000);
    return () => {
      cancelled = true;
      clearTimeout(cap);
    };
  }, []);

  // Open the home page only when the 3D stage AND the rest of the page are ready
  useEffect(() => {
    if ((!isLoaded && !forceOpen) || !pageReady) return;
    setProgress(100);
    const t = setTimeout(() => setShow(false), 450);
    return () => clearTimeout(t);
  }, [isLoaded, pageReady, forceOpen]);

  // Keep the page still while the loader is up
  useEffect(() => {
    if (!show) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: "easeInOut" }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-(--color-paper-2) select-none"
        >
          {/* Ambient glow */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-amber-500/5 [mask-image:radial-gradient(closest-side,var(--color-ink),transparent)]" />
          </div>

          {/* Logo + Name */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-6 relative z-10"
          >
            {/* Animated ring */}
            <div className="relative w-20 h-20">
              <svg aria-hidden="true"
                viewBox="0 0 80 80"
                className="w-full h-full -rotate-90"
                fill="none"
              >
                {/* Track */}
                <circle cx="40" cy="40" r="34" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
                {/* Animated fill */}
                <motion.circle
                  cx="40"
                  cy="40"
                  r="34"
                  stroke="url(#amberGrad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 34}`}
                  strokeDashoffset={`${2 * Math.PI * 34 * (1 - progress / 100)}`}
                  style={{ transition: "stroke-dashoffset 0.4s ease" }}
                />
                <defs>
                  <linearGradient id="amberGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#fbbf24" />
                  </linearGradient>
                </defs>
              </svg>
              {/* Percent */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className=" text-xs text-amber-300 font-bold">
                  {Math.round(Math.min(progress, 100))}%
                </span>
              </div>
            </div>

            {/* Brand name */}
            <div className="text-center">
              <h1 className="font-serif text-4xl sm:text-5xl   text-white  leading-none ">
                Beula Audio
              </h1>
            </div>

            {/* Changing status text */}
            <div className="h-5 relative w-64 text-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={isLoaded && pageReady ? "ready" : stageIdx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.35 }}
                  className="absolute inset-0 text-sm text-zinc-400"
                >
                  {isLoaded && pageReady ? STAGES[STAGES.length - 1] : STAGES[stageIdx]}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Progress bar */}
            <div className="w-48 h-[2px] rounded-full bg-white/10 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-400"
                style={{ width: `${Math.min(progress, 100)}%`, transition: "width 0.4s ease" }}
              />
            </div>

            {/* Changing status phrase */}
            <div className="h-6 flex items-center justify-center">
              <motion.span
                key={phraseIndex}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className=" text-xs   text-amber-300/80 font-medium"
              >
                {LOADING_PHRASES[phraseIndex]}
              </motion.span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ModelLoadingScreen;
