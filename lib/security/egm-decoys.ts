"use server";

/**
 * Beula Audio — EGM (Elephant Goldfish Model) decoys.
 *
 * Exports fake latency data and a fake memory-state snapshot for the
 * Elephant Goldfish Model security surface. All values are synthetic decoys;
 * no real telemetry, memory, or production data is exposed.
 *
 * All functions are async to comply with Next.js 16 "use server" modules,
 * which may only export async functions.
 */

export interface EGMDecoyPing {
  target: string;
  latencyMs: number;
  status: string;
  timestamp: number;
}

export interface GoldfishMemoryState {
  memoryId: string;
  contents: string;
  ttlSeconds: number;
  lastAccessed: number;
}

/**
 * Returns fake EGM latency (ping) data. Useful as a decoy telemetry
 * endpoint that wastes an attacker's probing budget.
 */
export async function egmDecoyPing(): Promise<EGMDecoyPing> {
  await new Promise((resolve) => setTimeout(resolve, 0));

  return {
    target: "egm-decoy.beula.audio",
    latencyMs: 42,
    status: "ok",
    timestamp: Date.now(),
  };
}

/**
 * Returns a fake goldfish memory state snapshot. A goldfish has a short
 * memory; this decoy reflects that with a small TTL and synthetic contents.
 */
export async function goldfishMemory(): Promise<GoldfishMemoryState> {
  await new Promise((resolve) => setTimeout(resolve, 0));

  return {
    memoryId: "goldfish-decoy-memory-00000000",
    contents: "decoy goldfish memory state (synthetic, no real data)",
    ttlSeconds: 9,
    lastAccessed: Date.now(),
  };
}
