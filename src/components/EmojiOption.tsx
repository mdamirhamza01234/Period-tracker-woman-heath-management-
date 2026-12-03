import React from 'react';
import { Pressable, Text } from 'react-native';
import { useMode } from '../context/ModeContext';

interface EmojiOptionProps {
  emoji: string;
  label: string;
  selected: boolean;
  onPress: () => void;
  className?: string;
}

/** Big tappable emoji tile used for flow, mood and cramps. */
export function EmojiOption({ emoji, label, selected, onPress, className = '' }: EmojiOptionProps) {
  const { theme } = useMode();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={selected ? { backgroundColor: theme.soft, borderColor: theme.accent } : { borderColor: theme.border }}
      className={`items-center justify-center rounded-2xl border-2 py-3 px-1 active:opacity-80 ${selected ? '' : 'bg-white'} ${className}`}
    >
      <Text className="text-3xl">{emoji}</Text>
      <Text className="mt-1 text-xs font-semibold text-stone-700" style={selected ? { color: theme.ink } : undefined} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}
