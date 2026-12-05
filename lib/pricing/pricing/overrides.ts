import {
  ALL_PACKAGES,
  CUSTOM_ITEMS_CATALOG,
  DANCE_FLOOR_PRICES,
  DJ_PACKAGES,
} from "../../data/packages";

/**
 * Prices and availability the admin panel controls. They live in Firestore (`settings/pricing` and
 * the `packages` collection) and are applied on top of the built-in catalog, on the website AND on
 * the server that recalculates every booking price.
 */
export interface PricingOverrides {
  customItems?: Record<string, { unitPrice?: number; enabled?: boolean }>;
  danceFloor?: Partial<Record<"12x12" | "16x16", number>>;
  /** package id -> base price (null = "contact us") */
  packagePrices?: Record<string, number | null>;
}

let version = 0;
const listeners = new Set<() => void>();

export function applyPricingOverrides(o: PricingOverrides) {
  let changed = false;

  if (o.customItems) {
    for (const item of CUSTOM_ITEMS_CATALOG) {
      const ov = o.customItems[item.id];
      if (!ov) continue;
      if (typeof ov.unitPrice === "number" && ov.unitPrice >= 0 && ov.unitPrice !== item.unitPrice) {
        item.unitPrice = ov.unitPrice;
        changed = true;
      }
      if (typeof ov.enabled === "boolean" && ov.enabled !== (item.enabled !== false)) {
        item.enabled = ov.enabled;
        changed = true;
      }
    }
  }

  if (o.danceFloor) {
    (["12x12", "16x16"] as const).forEach((size) => {
      const v = o.danceFloor?.[size];
      if (typeof v === "number" && v >= 0 && v !== DANCE_FLOOR_PRICES[size]) {
        DANCE_FLOOR_PRICES[size] = v;
        changed = true;
      }
    });
    for (const pkg of ALL_PACKAGES) {
      pkg.danceFloorOptions?.forEach((opt) => {
        opt.price = DANCE_FLOOR_PRICES[opt.size];
      });
    }
  }

  if (o.packagePrices) {
    for (const pkg of [...ALL_PACKAGES, ...DJ_PACKAGES]) {
      if (!(pkg.id in o.packagePrices)) continue;
      const v = o.packagePrices[pkg.id];
      if (!(v === null || (typeof v === "number" && Number.isFinite(v) && v >= 0))) continue;
      if (v !== pkg.basePrice) {
        pkg.basePrice = v;
        changed = true;
      }
    }
  }

  if (changed) {
    version++;
    listeners.forEach((l) => l());
  }
}

export function subscribePricing(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function getPricingVersion() {
  return version;
}
