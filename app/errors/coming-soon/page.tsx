"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Music, Phone } from "lucide-react";
import { ErrorShell } from "@/components/error/ErrorShell";
import { ErrorActions } from "@/components/error/ErrorActions";
import { SpotlightEffect } from "@/components/error/SpotlightEffect";

const navigateTo = (url: string) => {
  if (typeof window !== "undefined") {
    window.location.href = url;
  }
};

export default function ComingSoon() {
  const handleExplore = () => navigateTo("/");
  const handleContact = () => navigateTo("mailto:beulaaudio@gmail.com");

  const [countdown, setCountdown] = useState<{ days: number; hours: number; minutes: number; seconds: number }>({
    days: 14,
    hours: 12,
    minutes: 34,
    seconds: 56,
  });

  useEffect(() => {
    const targetDate = new Date("2027-01-15T00:00:00").getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance < 0) {
        clearInterval(interval);
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setCountdown({ days, hours, minutes, seconds });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <ErrorShell>
      <SpotlightEffect color="#ffaf37" count={3} />

      <div className="mb-10 relative h-64 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-black via-black/90 to-black" />
        <div className="absolute top-1/4 left-1/4 w-48 h-48 rounded-full blur-[100px] bg-[#ffaf37]/20 animate-pulse" />
        <div className="absolute top-1/2 right-1/4 w-64 h-64 rounded-full blur-[80px] bg-[#ffaf37]/10 animate-pulse" style={{ animationDelay: "2s" }} />
        <div className="relative z-10 flex items-center justify-center">
          <Music className="w-16 h-16 text-white/20" />
        </div>
      </div>

      <motion.div
        className="mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <span className="font-sans font-extrabold text-5xl md:text-7xl tracking-tight text-white">
          COMING<span className="text-[#ffaf37]"> SOON</span>
        </span>
      </motion.div>

      <p className="font-sans text-base sm:text-lg text-zinc-400 mb-8 max-w-md text-center leading-relaxed font-light">
        The stage is being prepared for something extraordinary. A new sound experience is coming to your city.
      </p>

      <div className="flex items-center justify-center gap-4 mb-10">
        {[
          { label: "DAYS", value: countdown.days },
          { label: "HOURS", value: countdown.hours },
          { label: "MINS", value: countdown.minutes },
          { label: "SECS", value: countdown.seconds },
        ].map((item) => (
          <div
            key={item.label}
            className="flex flex-col items-center"
          >
            <span className="font-sans font-extrabold text-2xl sm:text-3xl text-[#ffaf37] monospace">
              {String(item.value).padStart(2, "0")}
            </span>
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-zinc-500">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      <ErrorActions actions={[
        { label: "EXPLORE HOME", onClick: handleExplore, variant: "primary", icon: <ArrowRight className="w-4 h-4" /> },
        { label: "CONTACT US", onClick: handleContact, variant: "ghost", icon: <Phone className="w-4 h-4" /> },
      ]} />
    </ErrorShell>
  );
}