import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { MODE_EMOJI } from '../constants/modes';
import { useMode } from '../context/ModeContext';

/** Three-line "hamburger" icon drawn with Views (no icon font needed). */
export function MenuButton() {
  const { t: tm } = useTranslation('menu');
  const { openDrawer, theme } = useMode();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={tm('open')}
      onPress={openDrawer}
      hitSlop={8}
      className="h-12 w-12 items-center justify-center rounded-2xl bg-white active:opacity-70"
      style={{ borderWidth: 1, borderColor: theme.border }}
    >
      <View style={{ gap: 5 }}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={{ width: 22, height: 3, borderRadius: 2, backgroundColor: theme.accent }} />
        ))}
      </View>
    </Pressable>
  );
}

/** Top row of every main screen: hamburger on the left, current mode on the right. */
export function TopBar({ back = false, badge }: { back?: boolean; badge?: { emoji: string; text: string } }) {
  const { t } = useTranslation();
  const { t: tm } = useTranslation('menu');
  const router = useRouter();
  const { mode, theme } = useMode();
  return (
    <View className="mb-4 flex-row items-center justify-between">
      <View className="flex-row items-center" style={{ gap: 8 }}>
        {back ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            hitSlop={8}
            className="h-12 w-12 items-center justify-center rounded-2xl bg-white active:opacity-70"
            style={{ borderWidth: 1, borderColor: theme.border }}
          >
            <Text style={{ fontSize: 26, color: theme.accent, marginTop: -3 }}>‹</Text>
          </Pressable>
        ) : null}
        <MenuButton />
      </View>
      <View className="flex-row items-center rounded-full px-4 py-2" style={{ backgroundColor: theme.soft }}>
        <Text className="mr-1.5 text-base">{badge ? badge.emoji : MODE_EMOJI[mode]}</Text>
        <Text className="text-sm font-bold" style={{ color: theme.ink }}>
          {badge ? badge.text : tm(`modes.${mode}.short`)}
        </Text>
      </View>
    </View>
  );
}
