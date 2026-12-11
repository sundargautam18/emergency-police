import { Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold, useFonts } from '@expo-google-fonts/poppins';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { Font, Palettes } from '@/constants/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const p = Palettes[scheme];
  const [loaded, error] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: p.primary,
      background: p.bg,
      card: p.surface,
      text: p.text,
      border: p.border,
    },
  };

  return (
    <KeyboardProvider>
      <ThemeProvider value={navTheme}>
        <StatusBar style="auto" />
        <Stack
          screenOptions={{
            headerShadowVisible: false,
            headerStyle: { backgroundColor: p.bg },
            headerTitleStyle: {
              fontFamily: Font.semibold,
              fontSize: 18,
              color: p.text,
            },
            headerTintColor: p.text,
            contentStyle: { backgroundColor: p.bg },
            animation: 'slide_from_right',
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="contacts" options={{ title: 'Trusted contacts' }} />
          <Stack.Screen
            name="pick-contact"
            options={{
              title: 'Choose from phone',
              animation: 'slide_from_bottom',
            }}
          />
          <Stack.Screen name="services" options={{ title: 'Complaints & help' }} />
          <Stack.Screen name="report-violence" options={{ title: 'Report violence' }} />
          <Stack.Screen name="gov-form" options={{ title: 'Official form' }} />
          <Stack.Screen name="report-form" options={{ title: 'Missing person report' }} />
          <Stack.Screen name="report-detail" options={{ title: 'Missing person report' }} />
          <Stack.Screen name="assistant" options={{ headerShown: false }} />
          <Stack.Screen
            name="log-entry"
            options={{
              title: 'Add police contact',
              animation: 'slide_from_bottom',
            }}
          />
        </Stack>
      </ThemeProvider>
    </KeyboardProvider>
  );
}
