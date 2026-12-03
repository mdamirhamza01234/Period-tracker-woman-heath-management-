import React from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import { useMode } from '../context/ModeContext';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const STYLES: Record<Variant, { box: string; text: string; spinner: string }> = {
  primary: { box: '', text: 'text-white', spinner: '#ffffff' },
  secondary: { box: '', text: '', spinner: '' },
  ghost: { box: 'bg-transparent', text: '', spinner: '' },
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
  const { theme } = useMode();
  const style = STYLES[variant];
  const inactive = disabled || loading;
  // primary / secondary / ghost follow the current mode's colours; danger stays red.
  const boxStyle = variant === 'primary' ? { backgroundColor: theme.accent } : variant === 'secondary' ? { backgroundColor: theme.border } : undefined;
  const textColor = variant === 'secondary' ? theme.ink : variant === 'ghost' ? theme.accent : undefined;
  const spinnerColor = style.spinner || theme.accent;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      onPress={onPress}
      style={boxStyle}
      className={`flex-row items-center justify-center rounded-2xl px-5 py-4 active:opacity-80 ${style.box} ${inactive ? 'opacity-50' : ''} ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={spinnerColor} />
      ) : (
        <>
          {emoji ? <Text className="text-lg mr-2">{emoji}</Text> : null}
          <Text className={`text-base font-semibold ${style.text}`} style={textColor ? { color: textColor } : undefined}>
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}
