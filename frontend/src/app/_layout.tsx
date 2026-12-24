import { Barlow_500Medium } from '@expo-google-fonts/barlow/500Medium';
import { Barlow_600SemiBold } from '@expo-google-fonts/barlow/600SemiBold';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import Head from 'expo-router/head';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';

import { Colors } from '@/constants/theme';
import { LocaleProvider } from '@/i18n/locale';

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Barlow_500Medium,
    Barlow_600SemiBold,
    BarlowCondensed_700Bold,
  });

  // The web page is pre-rendered, so it shows fallback fonts instead of waiting.
  if (!loaded && !error && Platform.OS !== 'web') return null;

  return (
    <LocaleProvider>
      <Head>
        <title>Riichi Mahjong Calculator</title>
        <meta
          name="description"
          content="Scan a riichi mahjong hand and calculate its han, fu and points."
        />
        <meta name="theme-color" content={Colors.felt} />
        {/*
          expo-camera mirrors the preview unless the browser reports a rear camera,
          but never the photo. Tiles have to appear where they will be scanned.
        */}
        <style>{'video { transform: none !important; }'}</style>
      </Head>
      <StatusBar style="light" />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.page } }}
      />
    </LocaleProvider>
  );
}
