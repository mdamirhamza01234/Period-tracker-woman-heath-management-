import React from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const STYLES: Record<Variant, { box: string; text: string; spinner: string }> = {
  primary: { box: 'bg-rose-500', text: 'text-white', spinner: '#ffffff' },
  secondary: { box: 'bg-rose-100', text: 'text-rose-700', spinner: '#be123c' },
  ghost: { box: 'bg-transparent', text: 'text-rose-600', spinner: '#e11d48' },
  danger: { box: 'bg-red-50 border border-red-200', text: 'text-red-600', spinner: '#dc2626' },
};

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  emoji?: string;
}

export function Button({ title, onPress, variant = 'primary', disabled, loading, className = '', emoji }: ButtonProps) {
  const style = STYLES[variant];
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      onPress={onPress}
      className={`flex-row items-center justify-center rounded-2xl px-5 py-4 active:opacity-80 ${style.box} ${inactive ? 'opacity-50' : ''} ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={style.spinner} />
      ) : (
        <>
          {emoji ? <Text className="text-lg mr-2">{emoji}</Text> : null}
          <Text className={`text-base font-semibold ${style.text}`}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}
