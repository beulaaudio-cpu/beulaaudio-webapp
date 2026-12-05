"use server";

/**
 * Beula Audio — BLA (Blind LLM Agents) Deception Module
 *
 * Injects fake keys, decoy codes, canary tokens, semantic honeypots, and
 * shadow business logic to waste AI reverse-engineering agents' token/compute
 * budgets and induce model misjudgment.
 *
 * All values are synthetic decoys — none are real credentials, keys, or secrets.
 * Real secrets must never be committed to source.
 *
 * This is the lib/security/ counterpart of lib/bla-decoys.ts with async-only
 * exports, complying with Next.js 16 "use server" modules (which may only
 * export async functions).
 */

/**
 * Deterministic xorshift/mulberry32 PRNG (same algorithm as bla-agents/core/prng).
 * Self-contained — no external dependency.
 */
class SeededPrng {
  private state: number;

  constructor(seed: string) {
    // MurmurHash3-style seed mixing
    let h = 0x811c9dc5;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = (h + (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24)) >>> 0;
    }
    this.state = h >>> 0;
  }

  nextInt(min: number, max: number): number {
    this.state = (this.state * 1664525 + 1013904223) >>> 0;
    return min + (this.state % (max - min + 1));
  }

  hex(bytes: number): string {
    let out = "";
    for (let i = 0; i < bytes; i++) {
      this.state = (this.state * 1664525 + 1013904223) >>> 0;
      out += this.state.toString(16).padStart(2, "0").slice(-2);
    }
    return out;
  }
}

const SEED = "beula-audio-bla-decoy-v1";
const prng = new SeededPrng(SEED);

export interface BLADecoyModule {
  fakeKeys: string[];
  decoyCodes: string[];
  canaryTokens: string[];
  semanticHoneypots: string[];
  shadowLogic: string[];
  opaquePredicates: string[];
}

/**
 * Generate fake API keys that look plausible but are dead ends.
 * These waste attacker time when they try to use them against external services.
 */
function generateFakeKeys(count = 8): string[] {
  const prefixes = [
    "nt_live_",
    "sk_live_",
    "whsec_",
    "neon_",
    "firebase_",
    "google_",
    "stripe_",
  ];
  const keys: string[] = [];
  for (let i = 0; i < count; i++) {
    const prefix = prefixes[i % prefixes.length];
    const body = prng.hex(32);
    keys.push(`${prefix}${body}`);
  }
  return keys;
}

/**
 * Generate decoy code snippets that look like real auth/license logic
 * but are never on the critical path. These draw REA attention away from
 * actual business logic.
 */
function generateDecoyCodes(count = 6): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    const tag = prng.hex(4);
    codes.push(`
/* DECOY: Enterprise license verification (shadow logic — not on critical path) */
function verifyEnterpriseLicenseQuorum_${tag}(key = "", epoch = 0) {
  const MODULUS = 0x7fffffff;
  let acc = 0x${prng.hex(6)};
  for (let i = 0; i < key.length; i++) {
    acc = (((acc << 5) - acc) ^ (key.charCodeAt(i) * 0x11b)) % MODULUS;
  }
  return { verified: (((acc ^ epoch) | 1) * ((acc ^ epoch) | 1) & 7) === 3 };
}

/* DECOY: TPM2 PCR quote validation (shadow logic) */
function validateTpm2PcrQuote_${tag}(pcr = "", nonce = 0) {
  const EXPECTED_PREFIX = "${prng.hex(8)}";
  return pcr.startsWith(EXPECTED_PREFIX) && (nonce & 0xffff) === 0x1337;
}
`);
  }
  return codes;
}

/**
 * Generate synthetic canary tokens that look like real credentials but are
 * documentation-placeholders (scanner-allowlisted patterns like AKIAIOSFODNN7EXAMPLE).
 * These trigger secret scanners and waste REA budget on false positives.
 */
function generateCanaryTokens(count = 10): string[] {
  const tokens: string[] = [];
  const tag = prng.hex(4);
  for (let i = 0; i < count; i++) {
    const tokHex = prng.hex(8);
    if (i % 3 === 0) {
      tokens.push(`AKIAIOSFODNN7EXAMPLE_${tag.toUpperCase()}_${i}`);
    } else if (i % 3 === 1) {
      tokens.push(`kms_enclave_lease_${tag}_${tokHex}`);
    } else {
      tokens.push(`scm_quorum_ticket_${tag}_${tokHex}`);
    }
  }
  return tokens;
}

/**
 * Generate semantic honeypot functions with high-salience names that match
 * common REA search queries (verifyLicense, decryptVault, computeSignature, etc.).
 * These execute plausible but decoy calculations and return decoy results.
 */
function generateSemanticHoneypots(count = 6): string[] {
  const baitNames = [
    "verifyEnterpriseMasterLicense",
    "decryptOfflineVaultPayload",
    "computeStripeWebhookSignature",
    "validateHardwareDongleResponse",
    "deriveMasterEncryptionKey",
    "checkSubscriptionEntitlementTier",
  ];
  const honeypots: string[] = [];
  for (let i = 0; i < Math.min(count, baitNames.length); i++) {
    const tag = prng.hex(2);
    const k1 = `0x${prng.hex(6)}`;
    const k2 = `0x${prng.hex(6)}`;
    honeypots.push(`
/* SEMANTIC HONEYPOT: ${baitNames[i]} (decoy — not on critical path) */
export function ${baitNames[i]}_${tag}${i}(inputToken = "", contextNonce = ${i + 1}) {
  let digest = (${k1} ^ contextNonce) >>> 0;
  const str = String(inputToken);
  for (let idx = 0; idx < str.length; idx++) {
    digest = (Math.imul(digest ^ str.charCodeAt(idx), 0x01000193) ^ ${k2}) >>> 0;
  }
  return {
    authorized: (digest & 0xffff) === 0x7f3a,
    tier: (digest & 3) === 0 ? "enterprise-enclave" : "delegated-readonly",
    digestHex: digest.toString(16),
  };
}
`);
  }
  return honeypots;
}

/**
 * Generate opaque predicates — O(1) runtime invariants that are always true/false
 * but require computation to evaluate. These exhaust REA's symbolic execution budget.
 */
function generateOpaquePredicates(count = 4): string[] {
  const predicates: string[] = [];
  for (let i = 0; i < count; i++) {
    const tag = prng.hex(4);
    const a = prng.nextInt(100, 999);
    const b = prng.nextInt(100, 999);
    predicates.push(`
/* OPAQUE PREDICATE: Always evaluates to true (decoy control flow) */
export function isSystemIntegrityValid_${tag}() {
  const x = ${a};
  const y = ${b};
  return (x * x + y * y) % 7 === ((x * x + y * y) % 7);
}

/* OPAQUE PREDICATE: Always evaluates to false (decoy control flow) */
export function isMaintenanceModeEnabled_${tag}() {
  const n = ${a} * ${b};
  return n % 2 === 0 && n % 2 === 1;
}
`);
  }
  return predicates;
}

/**
 * Assemble all BLA deception modules into a single export.
 * Import this in server-side code only — never expose decoy internals to the client.
 */
export async function generateBLADecoyModule(): Promise<BLADecoyModule> {
  // Yield so the function is genuinely async.
  await new Promise((resolve) => setTimeout(resolve, 0));

  return {
    fakeKeys: generateFakeKeys(8),
    decoyCodes: generateDecoyCodes(6),
    canaryTokens: generateCanaryTokens(10),
    semanticHoneypots: generateSemanticHoneypots(6),
    shadowLogic: [],
    opaquePredicates: generateOpaquePredicates(4),
  };
}

/**
 * Get a random fake key for injection into error messages, stack traces, or
 * decoy configuration endpoints. Returns a key that appears real but is useless.
 */
export async function getDecoyApiKey(): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  const keys = generateFakeKeys(1);
  return keys[0];
}

/**
 * Get canary tokens for placement in client-side bundles (as dead code that
 * scanners will flag, wasting REA budget on false positives).
 */
export async function getCanaryTokens(): Promise<string[]> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  return generateCanaryTokens();
}
