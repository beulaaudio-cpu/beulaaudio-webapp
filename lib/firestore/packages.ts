import {
  DJ_PACKAGES,
  INSTRUMENT_SETUP,
  ALL_PACKAGES,
  CUSTOM_ITEMS_CATALOG,
  EFFECT_LIGHT_OPTIONS,
  TRANSPORT_DISCLAIMER,
  formatINR,
} from "../data/packages";
import type { PackageDefinition, PackageItem, CustomPricedItem } from "../data/packages";

export {
  DJ_PACKAGES,
  INSTRUMENT_SETUP,
  ALL_PACKAGES,
  CUSTOM_ITEMS_CATALOG,
  EFFECT_LIGHT_OPTIONS,
  TRANSPORT_DISCLAIMER,
  formatINR,
};
export type { PackageDefinition, PackageItem, CustomPricedItem };

/**
 * Fetch all published packages from Neon database.
 * No hardcoded fallback — prices come only from the database.
 */
export async function getPublishedPackages(): Promise<PackageDefinition[]> {
  try {
    if (typeof window !== "undefined") {
      const res = await fetch("/api/packages");
      const data = await res.json();
      if (data.success && Array.isArray(data.packages)) {
        return data.packages;
      }
    }
  } catch (err) {
    console.warn("Failed to fetch packages from Neon API:", err);
  }
  return [];
}
