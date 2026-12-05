"use client";

import { useSyncExternalStore } from "react";
import { getPricingVersion, subscribePricing } from "./overrides";

/** Re-render a component when the admin changes a price. */
export function usePricingVersion() {
  return useSyncExternalStore(subscribePricing, getPricingVersion, () => 0);
}
