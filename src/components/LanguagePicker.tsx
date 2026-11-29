import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { LANGUAGE_NAMES, SUPPORTED_LANGUAGES } from '../constants/languages';
import type { LanguageCode } from '../types';

interface LanguagePickerProps {
  value: LanguageCode;
  onChange: (language: LanguageCode) => void;
}

export function LanguagePicker({ value, onChange }: LanguagePickerProps) {
  return (
    <View className="flex-row flex-wrap" style={{ gap: 8 }}>
      {SUPPORTED_LANGUAGES.map((code) => {
        const selected = code === value;
        return (
          <Pressable
            key={code}
            accessibilityRole="button"
            accessibilityLabel={LANGUAGE_NAMES[code].english}
            accessibilityState={{ selected }}
            onPress={() => onChange(code)}
            className={`rounded-2xl border-2 px-4 py-3 active:opacity-80 ${
              selected ? 'bg-rose-100 border-rose-400' : 'bg-white border-rose-100'
            }`}
          >
            <Text className={`text-base font-semibold ${selected ? 'text-rose-700' : 'text-stone-700'}`}>
              {LANGUAGE_NAMES[code].native}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
