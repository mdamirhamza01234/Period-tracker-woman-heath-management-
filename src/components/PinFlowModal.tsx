import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSecurity } from '../context';
import { PinPad } from './PinPad';

export type PinFlowMode = 'setup' | 'change' | 'disable';

type Step = 'current' | 'new' | 'confirm';

interface PinFlowModalProps {
  mode: PinFlowMode | null;
  onClose: () => void;
  onDone: (mode: PinFlowMode) => void;
}

/** Create / change / turn off the PIN, one step at a time. */
export function PinFlowModal({ mode, onClose, onDone }: PinFlowModalProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { checkPin, enablePin, disablePin } = useSecurity();
  const [step, setStep] = useState<Step>('new');
  const [firstPin, setFirstPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mode) {
      setStep(mode === 'setup' ? 'new' : 'current');
      setFirstPin('');
      setError(null);
    }
  }, [mode]);

  const handleComplete = useCallback(
    async (pin: string) => {
      if (!mode) return;
      setError(null);
      try {
        if (step === 'current') {
          const result = await checkPin(pin);
          if (!result.ok) {
            setError(t('pin.wrong'));
            return;
          }
          if (mode === 'disable') {
            await disablePin();
            onDone('disable');
            return;
          }
          setStep('new');
          return;
        }
        if (step === 'new') {
          setFirstPin(pin);
          setStep('confirm');
          return;
        }
        // confirm
        if (pin !== firstPin) {
          setError(t('pin.mismatch'));
          setFirstPin('');
          setStep('new');
          return;
        }
        await enablePin(pin);
        onDone(mode);
      } catch {
        setError(t('pin.error'));
      }
    },
    [mode, step, firstPin, checkPin, enablePin, disablePin, onDone, t],
  );

  const title =
    step === 'current'
      ? mode === 'disable'
        ? t('pin.disableTitle')
        : t('pin.currentTitle')
      : step === 'confirm'
        ? t('pin.confirmTitle')
        : mode === 'change'
          ? t('pin.newTitle')
          : t('pin.createTitle');

  return (
    <Modal visible={mode !== null} animationType="slide" onRequestClose={onClose} transparent={false}>
      <View className="flex-1 bg-rose-50" style={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }}>
        <View className="items-end px-5">
          <Pressable accessibilityRole="button" accessibilityLabel={t('common.cancel')} onPress={onClose} className="px-3 py-2">
            <Text className="text-base font-semibold text-rose-600">{t('common.cancel')}</Text>
          </Pressable>
        </View>
        <View className="flex-1 justify-center">
          <PinPad
            title={title}
            subtitle={step === 'new' && mode === 'setup' ? t('pin.hint') : undefined}
            onComplete={handleComplete}
            errorMessage={error}
            resetKey={`${mode}-${step}`}
          />
        </View>
      </View>
    </Modal>
  );
}
