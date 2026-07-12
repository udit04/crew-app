import { DarkTheme, DefaultTheme, ThemeProvider, } from 'expo-router';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ChatSessionProvider } from '@/hooks/use-chat-session';
import { PerformanceOverlayProvider } from '@/hooks/use-performance-overlay';

export const unstable_settings = {
  anchor: 'index',
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <PerformanceOverlayProvider>
            <ChatSessionProvider>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="index" />
                <Stack.Screen
                  name="ask-crew"
                  options={{
                    presentation: 'transparentModal',
                    animation: 'fade',
                    headerShown: false,
                  }}
                />
              </Stack>
            </ChatSessionProvider>
          </PerformanceOverlayProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
