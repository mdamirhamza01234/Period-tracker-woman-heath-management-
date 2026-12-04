import React, { useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MODE_EMOJI, MODE_IDS, MODE_ROUTE, MODE_THEMES, type ModeId } from '../constants/modes';
import { useMode } from '../context/ModeContext';

/**
 * The hamburger menu: a left-edge drawer with the five tracking modes.
 * Built with the core Animated API on purpose — no extra native modules, so it also works on web.
 */
export function SideDrawer() {
  const { t } = useTranslation();
  const { t: tm } = useTranslation('menu');
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { mode, setMode, drawerOpen, closeDrawer } = useMode();

  const drawerWidth = Math.min(360, Math.round(width * 0.88));
  const progress = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (drawerOpen) {
      setMounted(true);
      Animated.timing(progress, { toValue: 1, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start();
    } else {
      Animated.timing(progress, { toValue: 0, duration: 180, easing: Easing.in(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start(
        ({ finished }) => finished && setMounted(false),
      );
    }
  }, [drawerOpen, progress]);

  // Android back button closes the drawer first.
  useEffect(() => {
    if (!drawerOpen) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      closeDrawer();
      return true;
    });
    return () => sub.remove();
  }, [drawerOpen, closeDrawer]);

  if (!mounted) return null;

  const choose = (id: ModeId) => {
    setMode(id);
    closeDrawer();
    // Already inside a menu screen → swap it, so Back doesn't walk through every mode we visited.
    if (pathname.startsWith('/menu/')) router.replace(MODE_ROUTE(id));
    else router.push(MODE_ROUTE(id));
  };

  const openMtp = () => {
    closeDrawer();
    if (pathname.startsWith('/menu/')) router.replace('/menu/mtp');
    else router.push('/menu/mtp');
  };

  const goHome = () => {
    closeDrawer();
    router.navigate('/');
  };

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#000', opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0, 0.45] }) }]}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={tm('close')} onPress={closeDrawer} />
      </Animated.View>

      <Animated.View
        accessibilityViewIsModal
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          width: drawerWidth,
          backgroundColor: '#fdf2f8',
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 12,
          transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-drawerWidth, 0] }) }],
        }}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 8 }}>
          <View className="mb-1 flex-row items-center justify-between">
            <Text accessibilityRole="header" className="flex-1 pr-3 text-2xl font-bold text-stone-800">
              {t('common.appName')}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={tm('close')}
              onPress={closeDrawer}
              hitSlop={8}
              className="h-11 w-11 items-center justify-center rounded-full bg-white active:opacity-70"
            >
              <Text className="text-xl text-stone-600">✕</Text>
            </Pressable>
          </View>
          <Text className="mb-4 text-lg font-semibold text-stone-700">{tm('drawerTitle')}</Text>

          {MODE_IDS.map((id) => {
            const theme = MODE_THEMES[id];
            const active = id === mode;
            return (
              <Pressable
                key={id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`${tm(`modes.${id}.title`)}. ${tm(`modes.${id}.desc`)}`}
                onPress={() => choose(id)}
                className="mb-3 min-h-[88px] flex-row items-center rounded-3xl px-5 py-4 active:opacity-80"
                style={{ backgroundColor: theme.soft, borderWidth: 2, borderColor: active ? theme.accent : 'transparent' }}
              >
                <View className="flex-1 pr-3">
                  <Text className="text-xl font-bold leading-6" style={{ color: '#1c1917' }}>
                    {tm(`modes.${id}.title`)}
                  </Text>
                  <Text className="mt-1 text-xs leading-4" style={{ color: theme.ink }}>
                    {active ? `✓ ${tm('active')} · ` : ''}
                    {tm(`modes.${id}.desc`)}
                  </Text>
                </View>
                <Text style={{ fontSize: 40 }}>{MODE_EMOJI[id]}</Text>
              </Pressable>
            );
          })}

          <Text className="mt-1 px-1 text-xs leading-4 text-stone-500">{tm('drawerHint')}</Text>

          {/* Information pages: they do not change the mode, theme or home screen. */}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: pathname === '/menu/mtp' }}
            accessibilityLabel={`${tm('mtpMenu.title')}. ${tm('mtpMenu.desc')}`}
            onPress={openMtp}
            className="mt-5 flex-row items-center rounded-2xl px-5 py-4 active:opacity-80"
            style={{ backgroundColor: '#ede9fe', borderWidth: 2, borderColor: pathname === '/menu/mtp' ? '#7c6bb0' : 'transparent' }}
          >
            <Text className="mr-3 text-xl">💜</Text>
            <View className="flex-1">
              <Text className="text-base font-semibold text-stone-800">{tm('mtpMenu.title')}</Text>
              <Text className="text-xs text-stone-600">{tm('mtpMenu.desc')}</Text>
            </View>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={goHome}
            className="mt-3 flex-row items-center rounded-2xl bg-white px-5 py-4 active:opacity-80"
          >
            <Text className="mr-3 text-xl">🏠</Text>
            <Text className="text-base font-semibold text-stone-700">{t('tabs.home')}</Text>
          </Pressable>
        </ScrollView>
      </Animated.View>
    </View>
  );
}
