"use client";

import React from "react";
import { motion } from "framer-motion";

interface ErrorActionsProps {
  actions: Array<{
    label: string;
    onClick: () => void;
    variant?: "primary" | "ghost";
    icon?: React.ReactNode;
  }>;
}

/**
 * ErrorActions — Consistent action button group for error pages.
 * Primary button is amber-filled, secondary is ghost style.
 * All buttons are 44px+ touch targets.
 */
export function ErrorActions({ actions }: ErrorActionsProps) {
  return (
    <div
      className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-xs mt-8"
    >
      {actions.map((action, idx) => (
        <button
          key={idx}
          type="button"
          onClick={action.onClick}
          className={`btn-pill ${action.variant === "ghost" ? "btn-pill--ghost" : ""} w-full sm:w-auto flex items-center justify-center gap-2 min-h-[44px]`}
        >
          {action.icon && (
            <span className="w-4 h-4">{action.icon}</span>
          )}
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase">
            {action.label}
          </span>
          <span className="orb">
            {action.icon || (
              <motion.svg
                className="w-4 h-4"
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 2, repeat: Infinity }}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="23 4 23 10 17 10" />
                <polyline points="1 20 1 14 7 14" />
                <path d="M23 1v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V1a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2" />
              </motion.svg>
            )}
          </span>
        </button>
      ))}
    </div>
  );
}

export default ErrorActions;
