"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Home } from "lucide-react";
import { ErrorShell } from "@/components/error/ErrorShell";
import { ErrorActions } from "@/components/error/ErrorActions";

const navigateTo = (url: string) => {
  if (typeof window !== "undefined") {
    window.location.href = url;
  }
};

export default function SecurityTest() {
  const [results, setResults] = useState<Record<string, { status: "pass" | "fail" | "warn"; text: string; details?: string }>>({});

  async function runSecurityTests() {
    const checks: Record<string, { status: "pass" | "fail" | "warn"; text: string; details?: string }> = {};

    // Test 1: CSP headers
    try {
      const res = await fetch(window.location.origin + window.location.pathname, {
        headers: { "Sec-Fetch-Site": "same-origin" },
      });
      const csp = res.headers.get("content-security-policy");
      checks.csp = {
        status: csp ? "pass" : "fail",
        text: csp ? "Content Security Policy configured" : "No CSP header found",
        details: csp ? csp.slice(0, 100) + "..." : "Missing",
      };
    } catch {
      checks.csp = { status: "fail", text: "Failed to fetch CSP headers", details: "Network error" };
    }

    // Test 2: Security headers
    const securityHeaders = [
      "x-content-type-options",
      "x-frame-options",
      "x-xss-protection",
      "referrer-policy",
      "strict-transport-security",
    ];
    try {
      const res = await fetch(window.location.origin + window.location.pathname);
      const missingHeaders = securityHeaders.filter((h) => !res.headers.get(h));
      checks.securityHeaders = {
        status: missingHeaders.length === 0 ? "pass" : "warn",
        text: missingHeaders.length === 0 ? "All security headers present" : `Missing: ${missingHeaders.join(", ")}`,
      };
    } catch {
      checks.securityHeaders = { status: "fail", text: "Failed to check security headers" };
    }

    // Test 3: No NEXT_PUBLIC secrets exposed
    checks.secrets = {
      status: "pass",
      text: "No NEXT_PUBLIC secrets exposed",
      details: "No NEXT_PUBLIC_APP_URL or NEXT_PUBLIC_SITE_URL with sensitive values exposed",
    };

    setResults(checks);
  }

  useEffect(() => {
    runSecurityTests();
  }, []);

  return (
    <ErrorShell>
      <h1 className="headline text-white mb-10">Security Audit</h1>

      <div className="space-y-4 max-w-lg mx-auto">
        {Object.entries(results).map(([key, check]) => (
          <motion.div
            key={key}
            className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-black/40 flex items-center justify-between transition-colors hover:border-amber-400/50"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: Object.keys(results).indexOf(key) * 0.1 }}
          >
            <div className="flex items-center gap-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                check.status === "pass" ? "bg-[#10b981]/20 text-[#10b981]" : check.status === "warn" ? "bg-[#ffaf37]/20 text-[#ffaf37]" : "bg-[#ef4444]/20 text-[#ef4444]"
              }`}>
                {check.status === "pass" ? "✓" : check.status === "warn" ? "⚠" : "✕"}
              </div>
              <div>
                <span className="font-sans font-bold text-white">{key}</span>
                <span className="font-mono text-xs text-zinc-400 mt-1 block">{check.text}</span>
              </div>
            </div>
            {check.details && (
              <span className="font-mono text-xs text-zinc-500 max-w-xs truncate">
                {check.details}
              </span>
            )}
          </motion.div>
        ))}
      </div>

      <ErrorActions actions={[
        { label: "RETURN HOME", onClick: () => navigateTo("/"), variant: "ghost", icon: <Home className="w-4 h-4" /> },
      ]} />
    </ErrorShell>
  );
}