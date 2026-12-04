import '../global.css';
import '../src/localization';

import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorBoundary, FatalError } from '../src/components/ErrorBoundary';
import { AppProviders, useCycle, useMode, useSecurity, useSettings } from '../src/context';
import { SideDrawer } from '../src/components/SideDrawer';
import { LockScreen } from '../src/screens/LockScreen';
import { UpdatePrompt } from '../src/components/UpdatePrompt';

function Gate() {
  const { loading: settingsLoading, error: settingsError, reload: reloadSettings } = useSettings();
  const { error: cycleError, loading: cycleLoading, reload: reloadCycle } = useCycle();
  const { ready, locked } = useSecurity();
  const { theme } = useMode();

  if (settingsError || cycleError) {
    return <FatalError message={(settingsError ?? cycleError)?.message} onRetry={() => void Promise.all([reloadSettings(), reloadCycle()])} />;
  }

  if (settingsLoading || cycleLoading || !ready) {
    return (
      <View className="flex-1 items-center justify-center bg-rose-50">
        <ActivityIndicator size="large" color="#f43f5e" />
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: theme.bg }}>
      {/* While locked the app stays mounted (so you return to where you were) but is hidden from screen readers. */}
      <View className="flex-1" importantForAccessibility={locked ? 'no-hide-descendants' : 'auto'} accessibilityElementsHidden={locked}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.bg } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
          <Stack.Screen name="log" options={{ presentation: 'modal' }} />
          <Stack.Screen name="menu/[mode]" />
          <Stack.Screen name="menu/mtp" />
        </Stack>
      </View>
      {/* Hamburger menu — above the app, below the PIN lock screen. */}
      {!locked ? <SideDrawer /> : null}
      {locked ? (
        <View className="absolute inset-0">
          <LockScreen />
        </View>
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  return (
    <>
      <ErrorBoundary>
        <SafeAreaProvider>
          <StatusBar style="dark" />
          <AppProviders>
            <Gate />
          </AppProviders>
        </SafeAreaProvider>
      </ErrorBoundary>
      {/* Outside the boundary on purpose: if a bad build crashes the UI, the update popup can still fix it. */}
      <UpdatePrompt />
    </>
  );
}
