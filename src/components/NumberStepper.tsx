import React from 'react';
import { Pressable, Text, View } from 'react-native';

interface NumberStepperProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  /** How to show the value, e.g. (n) => `${n} days`. Defaults to the plain number. */
  format?: (value: number) => string;
}

export function NumberStepper({ label, value, min, max, onChange, format }: NumberStepperProps) {
  const dec = () => onChange(Math.max(min, value - 1));
  const inc = () => onChange(Math.min(max, value + 1));
  return (
    <View className="flex-row items-center justify-between py-2">
      <Text className="flex-1 pr-3 text-base font-semibold text-stone-800">{label}</Text>
      <View className="flex-row items-center">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label} −`}
          disabled={value <= min}
          onPress={dec}
          className={`h-11 w-11 items-center justify-center rounded-full bg-rose-100 active:opacity-70 ${value <= min ? 'opacity-40' : ''}`}
        >
          <Text className="text-2xl font-bold text-rose-600">−</Text>
        </Pressable>
        <Text className="w-28 text-center text-lg font-bold text-stone-800" accessibilityLiveRegion="polite" numberOfLines={1}>
          {format ? format(value) : value}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label} +`}
          disabled={value >= max}
          onPress={inc}
          className={`h-11 w-11 items-center justify-center rounded-full bg-rose-100 active:opacity-70 ${value >= max ? 'opacity-40' : ''}`}
        >
          <Text className="text-2xl font-bold text-rose-600">+</Text>
        </Pressable>
      </View>
    </View>
  );
}
