import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { PIN_LENGTH } from '../utils/security';

interface PinPadProps {
  title: string;
  subtitle?: string;
  /** Called when all digits are entered. The pad clears itself afterwards. */
  onComplete: (pin: string) => void | Promise<void>;
  errorMessage?: string | null;
  disabled?: boolean;
  /** Changing this value clears the entered digits (e.g. when moving to the next step). */
  resetKey?: string | number;
  footer?: React.ReactNode;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'] as const;

export function PinPad({ title, subtitle, onComplete, errorMessage, disabled, resetKey, footer }: PinPadProps) {
  const { t } = useTranslation();
  const [digits, setDigits] = useState('');

  useEffect(() => setDigits(''), [resetKey]);

  const press = useCallback(
    (key: string) => {
      if (disabled) return;
      if (key === 'del') {
        setDigits((d) => d.slice(0, -1));
        return;
      }
      if (digits.length >= PIN_LENGTH) return;
      const next = digits + key;
      if (next.length === PIN_LENGTH) {
        setDigits(next);
        // Let the last dot render before handing over, then clear for the next attempt.
        setTimeout(async () => {
          try {
            await onComplete(next);
          } finally {
            setDigits('');
          }
        }, 120);
      } else {
        setDigits(next);
      }
    },
    [digits, disabled, onComplete],
  );

  return (
    <View className="items-center px-6">
      <Text accessibilityRole="header" className="text-2xl font-bold text-stone-800 text-center">
        {title}
      </Text>
      {subtitle ? <Text className="mt-1 text-center text-sm text-stone-500">{subtitle}</Text> : null}

      <View className="my-6 flex-row" accessibilityLabel={`${digits.length} / ${PIN_LENGTH}`}>
        {Array.from({ length: PIN_LENGTH }, (_, i) => (
          <View
            key={i}
            className={`mx-2 h-4 w-4 rounded-full border-2 ${i < digits.length ? 'bg-rose-500 border-rose-500' : 'border-rose-300 bg-white'}`}
          />
        ))}
      </View>

      <View className="h-6 mb-2 items-center justify-center">
        {errorMessage ? (
          <Text accessibilityLiveRegion="polite" className="text-sm font-semibold text-red-600 text-center">
            {errorMessage}
          </Text>
        ) : null}
      </View>

      <View className="w-full max-w-[300px] flex-row flex-wrap justify-between">
        {KEYS.map((key, i) =>
          key === '' ? (
            <View key={i} className="w-[30%] aspect-[1.3] mb-3" />
          ) : (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={key === 'del' ? t('pin.delete') : key}
              disabled={disabled}
              onPress={() => press(key)}
              className={`w-[30%] aspect-[1.3] mb-3 items-center justify-center rounded-2xl bg-white border border-rose-100 active:bg-rose-100 ${disabled ? 'opacity-50' : ''}`}
            >
              <Text className="text-2xl font-semibold text-stone-800">{key === 'del' ? '⌫' : key}</Text>
            </Pressable>
          ),
        )}
      </View>
      {footer}
    </View>
  );
}
