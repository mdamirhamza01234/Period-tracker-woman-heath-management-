import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useDateFormat } from '../localization/format';

interface MonthHeaderProps {
  year: number;
  month: number;
  onPrev: () => void;
  onNext: () => void;
  canPrev?: boolean;
  canNext?: boolean;
}

export function MonthHeader({ year, month, onPrev, onNext, canPrev = true, canNext = true }: MonthHeaderProps) {
  const { t } = useTranslation();
  const { monthName } = useDateFormat();
  return (
    <View className="mb-2 flex-row items-center justify-between">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('calendar.prev')}
        disabled={!canPrev}
        onPress={onPrev}
        className={`h-11 w-11 items-center justify-center rounded-full bg-rose-100 active:opacity-70 ${canPrev ? '' : 'opacity-30'}`}
      >
        <Text className="text-xl font-bold text-rose-600">‹</Text>
      </Pressable>
      <Text accessibilityRole="header" className="text-lg font-bold text-stone-800">
        {monthName(month)} {year}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('calendar.next')}
        disabled={!canNext}
        onPress={onNext}
        className={`h-11 w-11 items-center justify-center rounded-full bg-rose-100 active:opacity-70 ${canNext ? '' : 'opacity-30'}`}
      >
        <Text className="text-xl font-bold text-rose-600">›</Text>
      </Pressable>
    </View>
  );
}
