import * as Crypto from 'expo-crypto';
import { secureStorage } from './secureStorage';

export { authenticateWithBiometrics, isBiometricAvailable } from './biometrics';

const KEYS = {
  hash: 'pt_pin_hash',
  salt: 'pt_pin_salt',
  fails: 'pt_pin_fails',
  lockUntil: 'pt_pin_lock_until',
} as const;

export const PIN_LENGTH = 4;
export const MAX_ATTEMPTS_PER_ROUND = 5;

export type VerifyResult =
  | { ok: true }
  | { ok: false; attemptsLeft: number; lockedUntil: number | null };

async function hashPin(pin: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);
}

export function isValidPin(pin: string): boolean {
  return new RegExp(`^\\d{${PIN_LENGTH}}$`).test(pin);
}

export async function hasPin(): Promise<boolean> {
  const hash = await secureStorage.getItem(KEYS.hash);
  return !!hash;
}

export async function createPin(pin: string): Promise<void> {
  if (!isValidPin(pin)) throw new Error('PIN must be 4 digits');
  const bytes = await Crypto.getRandomBytesAsync(16);
  const salt = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  const hash = await hashPin(pin, salt);
  await secureStorage.setItem(KEYS.salt, salt);
  await secureStorage.setItem(KEYS.hash, hash);
  await resetAttempts();
}

export async function clearPin(): Promise<void> {
  await Promise.all(
    Object.values(KEYS).map((key) => secureStorage.deleteItem(key).catch(() => undefined)),
  );
}

async function resetAttempts(): Promise<void> {
  await secureStorage.setItem(KEYS.fails, '0');
  await secureStorage.deleteItem(KEYS.lockUntil).catch(() => undefined);
}

/** Seconds of lock-out after each full round of wrong attempts: 30s, 60s, 2m, 4m … max 15m. */
export function lockoutSeconds(failedRounds: number): number {
  return Math.min(30 * 2 ** Math.max(0, failedRounds - 1), 900);
}

export async function getLockedUntil(): Promise<number | null> {
  const raw = await secureStorage.getItem(KEYS.lockUntil);
  const until = raw ? Number.parseInt(raw, 10) : 0;
  return until > Date.now() ? until : null;
}

export async function verifyPin(pin: string): Promise<VerifyResult> {
  const lockedUntil = await getLockedUntil();
  if (lockedUntil) return { ok: false, attemptsLeft: 0, lockedUntil };

  const [hash, salt, failsRaw] = await Promise.all([
    secureStorage.getItem(KEYS.hash),
    secureStorage.getItem(KEYS.salt),
    secureStorage.getItem(KEYS.fails),
  ]);
  if (!hash || !salt) return { ok: true }; // no PIN set

  const candidate = await hashPin(pin, salt);
  if (candidate === hash) {
    await resetAttempts();
    return { ok: true };
  }

  const fails = (Number.parseInt(failsRaw ?? '0', 10) || 0) + 1;
  await secureStorage.setItem(KEYS.fails, String(fails));
  if (fails % MAX_ATTEMPTS_PER_ROUND === 0) {
    const until = Date.now() + lockoutSeconds(fails / MAX_ATTEMPTS_PER_ROUND) * 1000;
    await secureStorage.setItem(KEYS.lockUntil, String(until));
    return { ok: false, attemptsLeft: 0, lockedUntil: until };
  }
  return { ok: false, attemptsLeft: MAX_ATTEMPTS_PER_ROUND - (fails % MAX_ATTEMPTS_PER_ROUND), lockedUntil: null };
}
