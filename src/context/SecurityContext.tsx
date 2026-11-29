import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import * as ScreenCapture from 'expo-screen-capture';
import {
  authenticateWithBiometrics,
  clearPin,
  createPin,
  getLockedUntil,
  hasPin,
  isBiometricAvailable,
  verifyPin,
  type VerifyResult,
} from '../utils/security';

interface SecurityContextValue {
  /** Finished checking whether a PIN exists. */
  ready: boolean;
  pinEnabled: boolean;
  biometricAvailable: boolean;
  locked: boolean;
  /** Epoch ms until which PIN entry is blocked, if any. */
  lockedUntil: number | null;
  /** Returns true when the PIN is correct. */
  unlockWithPin: (pin: string) => Promise<VerifyResult>;
  unlockWithBiometrics: (prompt: string, cancel: string) => Promise<boolean>;
  /** Checks a PIN without changing the lock state (used before changing/disabling). */
  checkPin: (pin: string) => Promise<VerifyResult>;
  enablePin: (pin: string) => Promise<void>;
  disablePin: () => Promise<void>;
  /** Run something (like the share sheet) that sends the app to the background without re-locking. */
  withLockSuspended: <T>(task: () => Promise<T>) => Promise<T>;
}

const SecurityContext = createContext<SecurityContextValue | null>(null);

export function SecurityProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [pinEnabled, setPinEnabled] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [locked, setLocked] = useState(false);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const suspended = useRef(false);
  const pinEnabledRef = useRef(false);

  useEffect(() => {
    pinEnabledRef.current = pinEnabled;
  }, [pinEnabled]);

  // Initial state: lock immediately if a PIN exists.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [pin, bio, until] = await Promise.all([hasPin(), isBiometricAvailable(), getLockedUntil()]);
        if (cancelled) return;
        setPinEnabled(pin);
        setLocked(pin);
        setBiometricAvailable(bio);
        setLockedUntil(until);
      } catch {
        // If secure storage is unavailable we cannot lock; the app stays usable.
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Re-lock whenever the app goes to the background.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background' && pinEnabledRef.current && !suspended.current) setLocked(true);
    });
    return () => sub.remove();
  }, []);

  // Hide the app from screenshots and the recent-apps preview while a PIN is set.
  useEffect(() => {
    if (!pinEnabled) return;
    ScreenCapture.preventScreenCaptureAsync('period-tracker').catch(() => undefined);
    return () => {
      ScreenCapture.allowScreenCaptureAsync('period-tracker').catch(() => undefined);
    };
  }, [pinEnabled]);

  const checkPin = useCallback(async (pin: string): Promise<VerifyResult> => {
    const result = await verifyPin(pin);
    if (!result.ok) setLockedUntil(result.lockedUntil);
    return result;
  }, []);

  const unlockWithPin = useCallback(
    async (pin: string) => {
      const result = await checkPin(pin);
      if (result.ok) {
        setLockedUntil(null);
        setLocked(false);
      }
      return result;
    },
    [checkPin],
  );

  const unlockWithBiometrics = useCallback(async (prompt: string, cancel: string) => {
    suspended.current = true;
    try {
      const ok = await authenticateWithBiometrics(prompt, cancel);
      if (ok) setLocked(false);
      return ok;
    } finally {
      // Give the OS a moment to bring the app back to the foreground.
      setTimeout(() => {
        suspended.current = false;
      }, 500);
    }
  }, []);

  const enablePin = useCallback(async (pin: string) => {
    await createPin(pin);
    setPinEnabled(true);
    setLocked(false);
  }, []);

  const disablePin = useCallback(async () => {
    await clearPin();
    setPinEnabled(false);
    setLocked(false);
    setLockedUntil(null);
  }, []);

  const withLockSuspended = useCallback(async <T,>(task: () => Promise<T>): Promise<T> => {
    suspended.current = true;
    try {
      return await task();
    } finally {
      setTimeout(() => {
        suspended.current = false;
      }, 800);
    }
  }, []);

  const value = useMemo<SecurityContextValue>(
    () => ({
      ready,
      pinEnabled,
      biometricAvailable,
      locked,
      lockedUntil,
      unlockWithPin,
      unlockWithBiometrics,
      checkPin,
      enablePin,
      disablePin,
      withLockSuspended,
    }),
    [ready, pinEnabled, biometricAvailable, locked, lockedUntil, unlockWithPin, unlockWithBiometrics, checkPin, enablePin, disablePin, withLockSuspended],
  );

  return <SecurityContext.Provider value={value}>{children}</SecurityContext.Provider>;
}

export function useSecurity(): SecurityContextValue {
  const ctx = useContext(SecurityContext);
  if (!ctx) throw new Error('useSecurity must be used inside <SecurityProvider>');
  return ctx;
}
