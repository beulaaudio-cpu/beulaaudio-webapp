/**
 * Beula Audio — Password hashing utilities.
 *
 * Uses Web Crypto API (PBKDF2-SHA256) which works in the Next.js Edge
 * runtime. No bcrypt/scrypt native dependency needed. Output format:
 * `pbkdf2$sha256$iterations$salt$hash` (all hex-encoded).
 */

const ALGORITHM = "PBKDF2";
const HASH_ALG = "SHA-256";
const ITERATIONS = 100_000;
const SALT_LEN = 16;
const KEY_LEN = 32;

/**
 * Encodes bytes to hex string.
 */
export async function toHex(bytes: Uint8Array): Promise<string> {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Decodes hex string to Uint8Array.
 */
function fromHex(hex: string): Uint8Array {
  return new Uint8Array(hex.match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16))) as Uint8Array;
}

/**
 * Constant-time string comparison to prevent timing attacks.
 */
export async function constantTimeCompare(a: string, b: string): Promise<boolean> {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Hashes a password using PBKDF2-SHA256.
 * Returns: pbkdf2$sha256$iterations$salt$hash
 */
export async function hashPassword(password: string): Promise<string> {
  if (!password || typeof password !== "string") {
    throw new Error("password must be a non-empty string");
  }
  const salt = crypto.getRandomValues(new Uint8Array(SALT_LEN));
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: ALGORITHM },
    false,
    ["deriveBits"]
  );
  const derived = await crypto.subtle.deriveBits(
    { name: ALGORITHM, salt: salt as unknown as BufferSource, iterations: ITERATIONS, hash: HASH_ALG },
    keyMaterial,
    KEY_LEN * 8
  );
  return `pbkdf2$${HASH_ALG}$${ITERATIONS}$${await toHex(salt)}$${await toHex(new Uint8Array(derived))}`;
}

/**
 * Verifies a password against a stored hash.
 * Only pbkdf2 format is accepted (no legacy plaintext fallback).
 * Uses constant-time comparison internally.
 */
export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  if (!password || typeof password !== "string") return false;
  if (!storedHash || typeof storedHash !== "string") return false;

  const parts = storedHash.split("$");
  if (parts.length !== 5 || parts[0] !== "pbkdf2") return false;

  const [, hashAlg, iterationsStr, saltHex, hashHex] = parts;
  if (hashAlg !== HASH_ALG) return false;

  const iterations = parseInt(iterationsStr, 10);
  if (!iterations || iterations < 10_000) return false;

  try {
    const salt = fromHex(saltHex);
    const expectedHash = fromHex(hashHex);

    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      { name: ALGORITHM },
      false,
      ["deriveBits"]
    );
    const derived = await crypto.subtle.deriveBits(
      { name: ALGORITHM, salt: salt as unknown as BufferSource, iterations, hash: HASH_ALG },
      keyMaterial,
      expectedHash.length * 8
    );
    const actualHash = new Uint8Array(derived);

    if (actualHash.length !== expectedHash.length) return false;
    return await constantTimeCompare(await toHex(actualHash), await toHex(expectedHash));
  } catch {
    return false;
  }
}

/**
 * Generates a cryptographically random token (hex-encoded).
 */
export async function generateSecureToken(length = 32): Promise<string> {
  return toHex(crypto.getRandomValues(new Uint8Array(length)));
}
