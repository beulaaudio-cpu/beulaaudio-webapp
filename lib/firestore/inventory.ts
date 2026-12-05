/**
 * lib/firestore/inventory.ts — Neon-backed Edge API service
 */

import { INITIAL_INVENTORY, INVENTORY_ITEM_NAMES } from "../data/inventory";
import type { CurrentInventory } from "../data/inventory";

export { INITIAL_INVENTORY, INVENTORY_ITEM_NAMES };
export type { CurrentInventory };

/**
 * Retrieve current inventory totals from Neon database.
 * Falls back to INITIAL_INVENTORY from ItemQuantity.txt if offline or not seeded.
 */
export async function getCurrentInventory(): Promise<CurrentInventory> {
  try {
    const res = await fetch("/api/inventory");
    const data = await res.json();
    if (data.success && data.inventory) {
      const inventory: Record<string, any> = {};
      for (const item of data.inventory) {
        inventory[item.key] = item.total_stock;
      }
      return { ...INITIAL_INVENTORY, ...inventory } as CurrentInventory;
    }
  } catch (err) {
    console.warn("Failed to fetch inventory from Neon API, using initial inventory fallback:", err);
  }
  return INITIAL_INVENTORY;
}

/**
 * Admin: Update inventory document in Neon database via Edge API.
 */
export async function updateInventory(updates: Partial<CurrentInventory>): Promise<boolean> {
  try {
    const res = await fetch("/api/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    return data.success === true;
  } catch (err) {
    console.error("Error updating inventory:", err);
    return false;
  }
}
