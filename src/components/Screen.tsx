import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMode } from '../context/ModeContext';
import { TopBar } from './MenuButton';

interface ScreenProps {
  children: React.ReactNode;
  /** Wrap in a ScrollView (default). Turn off for screens that manage their own layout. */
  scroll?: boolean;
  /** Also pad the bottom for the home indicator / nav bar (use on screens without a tab bar). */
  padBottom?: boolean;
  /** Show the hamburger menu + current mode at the top. */
  menu?: boolean;
  /** With `menu`: also show a back arrow (for the detail screens opened from the menu). */
  back?: boolean;
  /** Override the mode's background colour (used by neutral information pages). */
  background?: string;
  /** Replace the mode chip in the top bar. */
  badge?: { emoji: string; text: string };
}

export function Screen({ children, scroll = true, padBottom = false, menu = false, back = false, background, badge }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useMode();
  return (
    <View className="flex-1" style={{ backgroundColor: background ?? theme.bg, paddingTop: insets.top, paddingBottom: padBottom ? insets.bottom : 0 }}>
      {scroll ? (
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View className="px-5 pt-4 pb-10">
            {menu ? <TopBar back={back} badge={badge} /> : null}
            {children}
          </View>
        </ScrollView>
      ) : (
        children
      )}
    </View>
  );
}
