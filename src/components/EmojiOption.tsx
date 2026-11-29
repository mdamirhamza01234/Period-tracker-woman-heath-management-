import React from 'react';
import { Pressable, Text } from 'react-native';

interface EmojiOptionProps {
  emoji: string;
  label: string;
  selected: boolean;
  onPress: () => void;
  className?: string;
}

/** Big tappable emoji tile used for flow, mood and cramps. */
export function EmojiOption({ emoji, label, selected, onPress, className = '' }: EmojiOptionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`items-center justify-center rounded-2xl border-2 py-3 px-1 active:opacity-80 ${
        selected ? 'bg-rose-100 border-rose-400' : 'bg-white border-rose-100'
      } ${className}`}
    >
      <Text className="text-3xl">{emoji}</Text>
      <Text className={`mt-1 text-xs font-semibold ${selected ? 'text-rose-700' : 'text-stone-600'}`} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}
