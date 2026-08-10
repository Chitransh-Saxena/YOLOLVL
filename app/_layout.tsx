import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAppLifecycle } from '@/hooks/useAppLifecycle';
import { useAppStore } from '@/store/appStore';
import { useAppFonts } from '@/theme/fonts';
import { injectWebStyles } from '@/theme/webStyles';
import { surface } from '@/theme/tokens';

void SplashScreen.preventAutoHideAsync();
// DOM-only and idempotent, so it belongs at module scope rather than in render.
injectWebStyles();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useAppFonts();
  const hydrated = useAppStore((s) => s.hydrated);
  const bootstrap = useAppStore((s) => s.bootstrap);

  useAppLifecycle();

  // A font that fails to load must not wedge the app behind the splash screen.
  const ready = (fontsLoaded || Boolean(fontError)) && hydrated;

  useEffect(() => {
    if (ready) bootstrap();
  }, [ready, bootstrap]);

  const onLayout = useCallback(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return <View style={{ flex: 1, backgroundColor: surface.bg }} />;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: surface.bg }} onLayout={onLayout}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: surface.bg },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="quest/[id]"
            options={{ presentation: 'transparentModal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="log/[questId]"
            options={{ presentation: 'transparentModal', animation: 'fade' }}
          />
          <Stack.Screen name="level-up" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen
            name="end-of-day"
            options={{ presentation: 'transparentModal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen name="paywall" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="habits/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="habits/create" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="settings" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="achievements" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="history" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="backup" options={{ animation: 'slide_from_right' }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
