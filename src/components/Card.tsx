import React from 'react';
import { Text, View } from 'react-native';

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <View className={`bg-white rounded-3xl border border-rose-100 p-5 ${className}`}>{children}</View>;
}

export function SectionTitle({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <Text className={`text-base font-bold text-stone-800 mb-3 ${className}`}>{children}</Text>;
}

export function ScreenHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View className="mb-5">
      <Text accessibilityRole="header" className="text-3xl font-bold text-stone-800">
        {title}
      </Text>
      {subtitle ? <Text className="text-base text-stone-500 mt-1">{subtitle}</Text> : null}
    </View>
  );
}
