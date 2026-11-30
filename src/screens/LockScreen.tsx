import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Text, View } from 'react-native';
import { Alert } from '../utils/dialog';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { PinPad } from '../components/PinPad';
import { useSecurity, useSettings } from '../context';

/** Full-screen PIN prompt shown on top of the app while it is locked. */
export function LockScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { unlockWithPin, unlockWithBiometrics, disablePin, lockedUntil, biometricAvailable } = useSecurity();
  const { settings, resetAllData } = useSettings();
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const busy = useRef(false);

  const remaining = lockedUntil ? Math.max(0, Math.ceil((lockedUntil - now) / 1000)) : 0;
  const blocked = remaining > 0;

  useEffect(() => {
    if (!lockedUntil) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [lockedUntil]);

  const tryBiometrics = useCallback(async () => {
    if (!settings.biometricEnabled || !biometricAvailable || busy.current) return;
    if (AppState.currentState !== 'active') return;
    busy.current = true;
    try {
      await unlockWithBiometrics(t('lock.biometricPrompt'), t('common.cancel'));
    } finally {
      busy.current = false;
    }
  }, [settings.biometricEnabled, biometricAvailable, unlockWithBiometrics, t]);

  // Offer fingerprint/face right away, and again whenever the app comes back to the foreground.
  useEffect(() => {
    const timer = setTimeout(() => void tryBiometrics(), 350);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setTimeout(() => void tryBiometrics(), 350);
    });
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [tryBiometrics]);

  const handlePin = useCallback(
    async (pin: string) => {
      try {
        const result = await unlockWithPin(pin);
        if (result.ok) {
          setError(null);
        } else if (result.lockedUntil) {
          setError(null); // the countdown message takes over
        } else {
          setError(`${t('lock.wrongPin')} · ${t('lock.attemptsLeft', { count: result.attemptsLeft })}`);
        }
      } catch {
        setError(t('common.error'));
      }
    },
    [unlockWithPin, t],
  );

  const forgot = () => {
    Alert.alert(t('lock.forgot'), t('lock.forgotBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('settings.deleteConfirm'),
        style: 'destructive',
        onPress: async () => {
          try {
            await disablePin();
            await resetAllData();
          } catch {
            Alert.alert(t('common.error'), t('common.errorBody'));
          }
        },
      },
    ]);
  };

  return (
    <View
      className="flex-1 bg-rose-50 justify-center"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
      accessibilityViewIsModal
    >
      <View className="items-center mb-2">
        <Text className="text-5xl">🔒</Text>
      </View>
      <PinPad
        title={t('lock.title')}
        subtitle={t('lock.subtitle')}
        onComplete={handlePin}
        disabled={blocked}
        errorMessage={blocked ? t('lock.lockedOut', { seconds: remaining }) : error}
        footer={
          <View className="mt-2 w-full max-w-[300px]">
            {settings.biometricEnabled && biometricAvailable ? (
              <Button title={t('lock.useBiometric')} variant="secondary" emoji="👆" onPress={() => void tryBiometrics()} className="mb-1" />
            ) : null}
            <Button title={t('lock.forgot')} variant="ghost" onPress={forgot} />
          </View>
        }
      />
    </View>
  );
}
