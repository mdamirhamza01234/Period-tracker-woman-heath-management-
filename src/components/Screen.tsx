import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ScreenProps {
  children: React.ReactNode;
  /** Wrap in a ScrollView (default). Turn off for screens that manage their own layout. */
  scroll?: boolean;
  /** Also pad the bottom for the home indicator / nav bar (use on screens without a tab bar). */
  padBottom?: boolean;
}

export function Screen({ children, scroll = true, padBottom = false }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-rose-50" style={{ paddingTop: insets.top, paddingBottom: padBottom ? insets.bottom : 0 }}>
      {scroll ? (
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View className="px-5 pt-4 pb-10">{children}</View>
        </ScrollView>
      ) : (
        children
      )}
    </View>
  );
}
