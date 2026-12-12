import type { CipherBlob, PasswordPlain } from "./types";

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function bytesToB64(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

function b64ToBytes(b64: string): Uint8Array {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i += 1) out[i] = s.charCodeAt(i);
  return out;
}

export async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey("raw", textEncoder.encode(password), "PBKDF2", false, [
    "deriveKey",
  ]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as BufferSource, iterations: 120_000, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function encryptJson(key: CryptoKey, data: unknown): Promise<CipherBlob> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    textEncoder.encode(JSON.stringify(data)),
  );
  return { iv: bytesToB64(iv), ct: bytesToB64(new Uint8Array(ct)) };
}

export async function decryptJson<T>(key: CryptoKey, blob: CipherBlob): Promise<T> {
  const iv = b64ToBytes(blob.iv);
  const ct = b64ToBytes(blob.ct);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: iv as BufferSource }, key, ct as BufferSource);
  return JSON.parse(textDecoder.decode(plain)) as T;
}

export async function makeVault(password: string): Promise<{
  salt: string;
  checkIv: string;
  checkCt: string;
  key: CryptoKey;
}> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveKey(password, salt);
  const check = await encryptJson(key, "vault-ok");
  return { salt: bytesToB64(salt), checkIv: check.iv, checkCt: check.ct, key };
}

export async function openVault(
  password: string,
  vault: { salt: string; checkIv: string; checkCt: string },
): Promise<CryptoKey | null> {
  try {
    const key = await deriveKey(password, b64ToBytes(vault.salt));
    const mark = await decryptJson<string>(key, { iv: vault.checkIv, ct: vault.checkCt });
    return mark === "vault-ok" ? key : null;
  } catch {
    return null;
  }
}

export function isPasswordPlain(value: unknown): value is PasswordPlain {
  if (!value || typeof value !== "object") return false;
  const v = value as PasswordPlain;
  return Array.isArray(v.entries) && Array.isArray(v.blocks) && typeof v.displayName === "string";
}
