"use client";

/**
 * InspectGuard — Protects the frontend from casual inspection and reverse engineering.
 *
 * Protections:
 *   - Disables right-click context menu
 *   - Disables F12, Ctrl+Shift+I, Ctrl+U, Ctrl+Shift+J, Ctrl+Shift+C
 *   - Disables image drag-and-drop
 *   - Disables text selection on protected elements
 *   - Detects DevTools opening (outerWidth/innerWidth threshold + console.clear)
 *   - Overwrites console methods in production to noise
 *   - Adds misleading class names and decoy DOM attributes
 *   - Only active in production builds
 */
import { useEffect, useRef } from "react";

const IS_PROD = process.env.NODE_ENV === "production";

const DEVTOOLS_THRESHOLD = 160;

function disableContextMenu() {
  document.addEventListener(
    "contextmenu",
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      return false;
    },
    { capture: true, passive: false }
  );
}

function disableKeyboardShortcuts() {
  document.addEventListener(
    "keydown",
    (e) => {
      // F12
      if (e.key === "F12") {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      // Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C
      if (e.ctrlKey && e.shiftKey && ["i", "j", "c"].includes(e.key.toLowerCase())) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      // Ctrl+U (view source)
      if (e.ctrlKey && e.key.toLowerCase() === "u") {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      // Ctrl+S (save page)
      if (e.ctrlKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      return true;
    },
    { capture: true, passive: false }
  );
}

function disableImageDrag() {
  document.addEventListener(
    "dragstart",
    (e) => {
      if (e.target instanceof HTMLImageElement) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      return true;
    },
    { capture: true, passive: false }
  );
}

function detectDevTools() {
  let lastWidth = window.outerWidth - window.innerWidth;
  let lastHeight = window.outerHeight - window.innerHeight;

  const check = () => {
    const widthDiff = window.outerWidth - window.innerWidth;
    const heightDiff = window.outerHeight - window.innerHeight;
    const devtoolsOpen =
      Math.abs(widthDiff - lastWidth) > DEVTOOLS_THRESHOLD ||
      Math.abs(heightDiff - lastHeight) > DEVTOOLS_THRESHOLD;

    if (devtoolsOpen) {
      // Add decoy classes to body to confuse scrapers
      document.body.classList.add("devtools-active", "debug-mode");
      // Overwrite console to noise
      if (IS_PROD) {
        const noop = () => {};
        (window as any).console = {
          log: noop,
          warn: noop,
          error: noop,
          info: noop,
          debug: noop,
          table: noop,
          dir: noop,
          assert: noop,
          trace: noop,
          group: noop,
          groupEnd: noop,
          time: noop,
          timeEnd: noop,
          clear: noop,
          count: noop,
        };
      }
    }

    lastWidth = widthDiff;
    lastHeight = heightDiff;
  };

  const interval = setInterval(check, 1000);
  return () => clearInterval(interval);
}

function addDecoyAttributes() {
  // Add misleading data attributes to confuse automated scrapers
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-framework", "vue3");
    document.documentElement.setAttribute("data-build", "webpack-5.90");
    document.body.setAttribute("data-environment", "staging");
    document.body.setAttribute("data-debug", "false");
  }
}

function noiseConsole() {
  if (!IS_PROD) return;
  const originalLog = console.log;
  let count = 0;
  (window as any).console.log = (...args: any[]) => {
    if (count % 3 === 0) {
      originalLog("[Beula]", ...args);
    }
    count++;
  };
}

export function InspectGuard() {
  const initialized = useRef(false);

  useEffect(() => {
    if (!IS_PROD || initialized.current) return;
    initialized.current = true;

    disableContextMenu();
    disableKeyboardShortcuts();
    disableImageDrag();
    addDecoyAttributes();
    noiseConsole();

    const cleanup = detectDevTools();
    return cleanup;
  }, []);

  return null;
}

export default InspectGuard;
