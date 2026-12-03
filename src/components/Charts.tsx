import React from 'react';
import { Text, View } from 'react-native';

interface BarChartProps {
  values: number[];
  /** Optional label under each bar. */
  labels?: string[];
  color: string;
  /** Colour of the last bar (e.g. "this week"). Defaults to `color`. */
  lastColor?: string;
  height?: number;
  accessibilityLabel: string;
}

/** Tiny dependency-free bar chart. */
export function BarChart({ values, labels, color, lastColor, height = 110, accessibilityLabel }: BarChartProps) {
  const max = Math.max(1, ...values);
  return (
    <View accessible accessibilityLabel={`${accessibilityLabel}: ${values.join(', ')}`}>
      <View className="flex-row items-end justify-between" style={{ height: height + 18 }}>
        {values.map((v, i) => (
          <View key={i} className="flex-1 items-center justify-end px-0.5">
            <Text className="mb-0.5 text-[10px] font-semibold text-stone-500">{v > 0 ? v : ''}</Text>
            <View
              style={{
                width: '70%',
                height: Math.max(4, Math.round((v / max) * height)),
                borderRadius: 6,
                backgroundColor: i === values.length - 1 && lastColor ? lastColor : color,
                opacity: v === 0 ? 0.25 : 1,
              }}
            />
          </View>
        ))}
      </View>
      {labels ? (
        <View className="mt-1 flex-row">
          {labels.map((l, i) => (
            <Text key={i} className="flex-1 text-center text-[10px] text-stone-400" numberOfLines={1}>
              {l}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** Three-step meter (low / high / peak). */
export function LevelMeter({ label, level, valueLabel, color }: { label: string; level: 1 | 2 | 3; valueLabel: string; color: string }) {
  return (
    <View className="mb-3" accessible accessibilityLabel={`${label}: ${valueLabel}`}>
      <View className="mb-1 flex-row items-center justify-between">
        <Text className="text-sm font-semibold text-stone-700">{label}</Text>
        <Text className="text-sm font-bold" style={{ color }}>
          {valueLabel}
        </Text>
      </View>
      <View className="flex-row" style={{ gap: 6 }}>
        {[1, 2, 3].map((i) => (
          <View key={i} style={{ flex: 1, height: 12, borderRadius: 6, backgroundColor: i <= level ? color : '#e7e5e4' }} />
        ))}
      </View>
    </View>
  );
}
