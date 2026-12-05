"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { WifiOff, Phone, Home, RotateCw } from "lucide-react";
import { ErrorShell } from "@/components/error/ErrorShell";
import { ErrorActions } from "@/components/error/ErrorActions";
import { SoundMeter } from "@/components/error/SoundMeter";

const navigateTo = (url: string) => {
  if (typeof window !== "undefined") {
    window.location.href = url;
  }
};

export default function Offline() {
  const handleReconnect = () => {
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  const handleHome = () => navigateTo("/");
  const handleContact = () => navigateTo("mailto:beulaaudio@gmail.com");

  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== "undefined" ? navigator.onLine : true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <ErrorShell>
      <div className="mb-8 flex items-center justify-center gap-4">
        <div className="w-24 h-24 rounded-2xl border border-[#ffaf37]/30 bg-black/50 flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 blur-[40px] bg-[#ffaf37]/10 opacity-50 animate-pulse" />
          <WifiOff className="w-10 h-10 text-[#ffaf37]" />
          <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 border-2 border-black flex items-center justify-center text-[10px] font-bold text-white animate-pulse">
            !
          </div>
        </div>
      </div>

      <motion.div
        className="mb-6"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <span className="font-sans font-extrabold text-6xl md:text-8xl tracking-tight text-white">
          NO<span className="text-[#ffaf37]"> SIGNAL</span>
        </span>
      </motion.div>

      <div className="flex items-center justify-center gap-2 mb-10">
        <motion.span
          className={`w-2 h-2 rounded-full ${isOnline ? "bg-[#10b981]" : "bg-[#ffaf37]"}`}
          animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <span className={`font-mono text-[11px] tracking-[0.3em] uppercase ${isOnline ? "text-[#10b981]" : "text-[#ffaf37]"}`}>
          {isOnline ? "RECONNECTED" : "TRANSMISSION LOST"}
        </span>
      </div>

      <div className="mb-10">
        <SoundMeter active={isOnline} color={isOnline ? "#10b981" : "#ffaf37"} />
      </div>

      <p className="font-sans text-base sm:text-lg text-zinc-400 mb-10 max-w-md text-center leading-relaxed font-light">
        The audio transmission has been interrupted. Check your connection and try again.
      </p>

      <div className="flex items-center justify-center gap-3 mb-10">
        <WifiOff className="w-5 h-5 text-[#ffaf37]/40" />
        <Phone className="w-5 h-5 text-[#ffaf37]/40" />
        <Home className="w-5 h-5 text-[#ffaf37]/40" />
      </div>

      <ErrorActions actions={[
        { label: "RECONNECT", onClick: handleReconnect, variant: "primary", icon: <RotateCw className="w-4 h-4" /> },
        { label: "RETURN HOME", onClick: handleHome, variant: "ghost", icon: <Home className="w-4 h-4" /> },
        { label: "CONTACT US", onClick: handleContact, variant: "ghost", icon: <Phone className="w-4 h-4" /> },
      ]} />
    </ErrorShell>
  );
}