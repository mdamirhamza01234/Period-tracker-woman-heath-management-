import React from 'react';
import { Pressable, Text } from 'react-native';
import { useMode } from '../context/ModeContext';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  emoji?: string;
  className?: string;
}

export function Chip({ label, selected = false, onPress, emoji, className = '' }: ChipProps) {
  const { theme } = useMode();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={selected ? { backgroundColor: theme.accent, borderColor: theme.accent } : { borderColor: theme.border }}
      className={`flex-row items-center rounded-full px-4 py-2 border active:opacity-80 ${selected ? '' : 'bg-white'} ${className}`}
    >
      {emoji ? <Text className="mr-1.5">{emoji}</Text> : null}
      <Text className={`text-sm font-semibold ${selected ? 'text-white' : 'text-stone-700'}`}>{label}</Text>
    </Pressable>
  );
}

/** Small non-interactive label (phase, fertile window, …). */
export function Badge({ label, tone = 'rose' }: { label: string; tone?: 'rose' | 'violet' | 'amber' | 'stone' | 'green' }) {
  const tones = {
    rose: 'bg-rose-100 text-rose-700',
    violet: 'bg-violet-100 text-violet-700',
    amber: 'bg-amber-100 text-amber-700',
    stone: 'bg-stone-100 text-stone-600',
    green: 'bg-emerald-100 text-emerald-700',
  } as const;
  const [bg, fg] = tones[tone].split(' ');
  return (
    <Text className={`self-start overflow-hidden rounded-full px-3 py-1 text-xs font-semibold ${bg} ${fg}`}>{label}</Text>
  );
}
