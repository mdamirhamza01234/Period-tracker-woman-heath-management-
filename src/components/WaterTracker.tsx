import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { WATER_TARGET } from '../constants/options';

interface WaterTrackerProps {
  glasses: number;
  onChange: (glasses: number) => void;
}

export function WaterTracker({ glasses, onChange }: WaterTrackerProps) {
  const { t } = useTranslation();
  const slots = Math.max(WATER_TARGET, glasses);
  return (
    <View>
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-sm font-semibold text-sky-700">{t('common.glasses', { count: glasses, total: WATER_TARGET })}</Text>
        <View className="flex-row">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('log.removeGlass')}
            disabled={glasses <= 0}
            onPress={() => onChange(Math.max(0, glasses - 1))}
            className={`h-10 w-10 items-center justify-center rounded-full bg-sky-100 mr-2 active:opacity-70 ${glasses <= 0 ? 'opacity-40' : ''}`}
          >
            <Text className="text-xl font-bold text-sky-700">−</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('log.addGlass')}
            disabled={glasses >= 30}
            onPress={() => onChange(Math.min(30, glasses + 1))}
            className="h-10 w-10 items-center justify-center rounded-full bg-sky-500 active:opacity-70"
          >
            <Text className="text-xl font-bold text-white">+</Text>
          </Pressable>
        </View>
      </View>
      <View className="flex-row flex-wrap">
        {Array.from({ length: slots }, (_, i) => {
          const filled = i < glasses;
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={`${i + 1}`}
              onPress={() => onChange(i + 1 === glasses ? i : i + 1)}
              className="w-1/4 items-center py-1"
            >
              <Text className={`text-3xl ${filled ? '' : 'opacity-25'}`}>💧</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
