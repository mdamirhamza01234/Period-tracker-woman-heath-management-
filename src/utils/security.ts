import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

const KEYS = {
  hash: 'pt_pin_hash',
  salt: 'pt_pin_salt',
  fails: 'pt_pin_fails',
  lockUntil: 'pt_pin_lock_until',
} as const;

const STORE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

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
  const hash = await SecureStore.getItemAsync(KEYS.hash, STORE_OPTIONS);
  return !!hash;
}

export async function createPin(pin: string): Promise<void> {
  if (!isValidPin(pin)) throw new Error('PIN must be 4 digits');
  const bytes = await Crypto.getRandomBytesAsync(16);
  const salt = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  const hash = await hashPin(pin, salt);
  await SecureStore.setItemAsync(KEYS.salt, salt, STORE_OPTIONS);
  await SecureStore.setItemAsync(KEYS.hash, hash, STORE_OPTIONS);
  await resetAttempts();
}

export async function clearPin(): Promise<void> {
  await Promise.all(
    Object.values(KEYS).map((key) => SecureStore.deleteItemAsync(key, STORE_OPTIONS).catch(() => undefined)),
  );
}

async function resetAttempts(): Promise<void> {
  await SecureStore.setItemAsync(KEYS.fails, '0', STORE_OPTIONS);
  await SecureStore.deleteItemAsync(KEYS.lockUntil, STORE_OPTIONS).catch(() => undefined);
}

/** Seconds of lock-out after each full round of wrong attempts: 30s, 60s, 2m, 4m … max 15m. */
export function lockoutSeconds(failedRounds: number): number {
  return Math.min(30 * 2 ** Math.max(0, failedRounds - 1), 900);
}

export async function getLockedUntil(): Promise<number | null> {
  const raw = await SecureStore.getItemAsync(KEYS.lockUntil, STORE_OPTIONS);
  const until = raw ? Number.parseInt(raw, 10) : 0;
  return until > Date.now() ? until : null;
}

export async function verifyPin(pin: string): Promise<VerifyResult> {
  const lockedUntil = await getLockedUntil();
  if (lockedUntil) return { ok: false, attemptsLeft: 0, lockedUntil };

  const [hash, salt, failsRaw] = await Promise.all([
    SecureStore.getItemAsync(KEYS.hash, STORE_OPTIONS),
    SecureStore.getItemAsync(KEYS.salt, STORE_OPTIONS),
    SecureStore.getItemAsync(KEYS.fails, STORE_OPTIONS),
  ]);
  if (!hash || !salt) return { ok: true }; // no PIN set

  const candidate = await hashPin(pin, salt);
  if (candidate === hash) {
    await resetAttempts();
    return { ok: true };
  }

  const fails = (Number.parseInt(failsRaw ?? '0', 10) || 0) + 1;
  await SecureStore.setItemAsync(KEYS.fails, String(fails), STORE_OPTIONS);
  if (fails % MAX_ATTEMPTS_PER_ROUND === 0) {
    const until = Date.now() + lockoutSeconds(fails / MAX_ATTEMPTS_PER_ROUND) * 1000;
    await SecureStore.setItemAsync(KEYS.lockUntil, String(until), STORE_OPTIONS);
    return { ok: false, attemptsLeft: 0, lockedUntil: until };
  }
  return { ok: false, attemptsLeft: MAX_ATTEMPTS_PER_ROUND - (fails % MAX_ATTEMPTS_PER_ROUND), lockedUntil: null };
}

export async function isBiometricAvailable(): Promise<boolean> {
  try {
    const [hardware, enrolled] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
    ]);
    return hardware && enrolled;
  } catch {
    return false;
  }
}

export async function authenticateWithBiometrics(promptMessage: string, cancelLabel: string): Promise<boolean> {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel,
      disableDeviceFallback: true, // the app PIN is the fallback
    });
    return result.success;
  } catch {
    return false;
  }
}
