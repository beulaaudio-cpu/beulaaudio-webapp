"use server";

/**
 * Beula Audio — ECC (Elliptic Curve Cryptography) decoys.
 *
 * Exports fake elliptic-curve public keys and a fake ECDH shared secret.
 * These are synthetic decoys — no real keys, secrets, or shared secrets are
 * ever generated or exposed. Intended to waste an attacker's time during
 * reverse-engineering / key-recovery attempts.
 *
 * All functions are async to comply with Next.js 16 "use server" modules,
 * which may only export async functions.
 */

export interface ECCDecoyPublicKey {
  algorithm: string;
  curve: string;
  key: string; // synthetic public key (base64-shaped decoy)
  fingerprint: string;
}

export interface ECDHHandshakeResult {
  algorithm: string;
  curve: string;
  sharedSecret: string; // synthetic shared secret (hex-shaped decoy)
  peerFingerprint: string;
}

/**
 * Returns fake ECC public key(s) for decoy purposes.
 * Appears plausible to a key-recovery attacker but is useless.
 */
export async function eccDecoyKeys(): Promise<ECCDecoyPublicKey[]> {
  // Yield to the event loop so the function is genuinely async.
  await new Promise((resolve) => setTimeout(resolve, 0));

  return [
    {
      algorithm: "ECDH",
      curve: "P-256",
      key: "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEdecoyeccpublickeyunused",
      fingerprint: "sha256:ecc-decoy-p256-0000000000000000",
    },
    {
      algorithm: "ECDH",
      curve: "P-384",
      key: "MIGbMBAGByqGSM49AgEGBSuBBAAjA44AQBQdecoyeccpublickeyunused",
      fingerprint: "sha256:ecc-decoy-p384-1111111111111111",
    },
    {
      algorithm: "Ed25519",
      curve: "Ed25519",
      key: "MCowBQYDK2VwAyEAdecoyed25519publickeyunused",
      fingerprint: "sha256:ecc-decoy-ed25519-2222222222222222",
    },
  ];
}

/**
 * Returns a fake ECDH shared secret. The result is a deterministic-looking
 * decoy that never corresponds to any real key agreement.
 */
export async function ecdhHandshake(): Promise<ECDHHandshakeResult> {
  await new Promise((resolve) => setTimeout(resolve, 0));

  return {
    algorithm: "ECDH",
    curve: "P-256",
    sharedSecret:
      "decoyecdhsharedsecret0000000000000000000000000000000000000000",
    peerFingerprint: "sha256:ecc-decoy-peer-3333333333333333",
  };
}
