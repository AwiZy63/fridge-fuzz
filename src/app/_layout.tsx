import { Caveat_500Medium, Caveat_700Bold } from '@expo-google-fonts/caveat';
import { Doto_700Bold, Doto_900Black } from '@expo-google-fonts/doto';
import {
  SchibstedGrotesk_500Medium,
  SchibstedGrotesk_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/schibsted-grotesk';
import { Stack } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { AppState, View } from 'react-native';
import { audio } from '../audio/audio';
import { setHapticsEnabled } from '../audio/feedback';
import { GameProvider, useGame } from '../game/GameProvider';
import { useLanguage } from '../i18n/useLanguage';
import { MockAdOverlay } from '../monetization/MockAdOverlay';
import { purchases } from '../monetization/purchases';
import { SettingsProvider, useSettings } from '../settings/SettingsProvider';
import { AchievementToast } from '../ui/AchievementToast';
import { LoadingScreen } from '../ui/LoadingScreen';
import { C } from '../ui/theme';

export default function RootLayout() {
  return (
    <SettingsProvider>
      <GameProvider>
        <Root />
      </GameProvider>
    </SettingsProvider>
  );
}

function Root() {
  useLanguage();
  const [fontsReady] = useFonts({
    Doto_700Bold,
    Doto_900Black,
    Caveat_500Medium,
    Caveat_700Bold,
    SchibstedGrotesk_500Medium,
    SchibstedGrotesk_800ExtraBold,
  });
  const { ready: settingsReady, settings } = useSettings();
  const { ready: saveReady } = useGame();
  const [audioReady, setAudioReady] = useState(false);

  useEffect(() => {
    Promise.all([audio.preload(), purchases.init().catch(() => {})]).finally(() => setAudioReady(true));
  }, []);

  // Quatre étapes : polices, réglages, sauvegarde, sons (et achats)
  const steps = [fontsReady, settingsReady, saveReady, audioReady].filter(Boolean).length;
  const ready = steps === 4;

  useEffect(() => {
    audio.setSfxEnabled(settings.sfx);
    setHapticsEnabled(settings.haptics);
  }, [settings.sfx, settings.haptics]);

  // La musique démarre une fois tout chargé, et suit le volume réglé
  useEffect(() => {
    if (ready) audio.setMusicVolume(settings.music);
  }, [ready, settings.music]);

  useEffect(() => {
    if (!ready) return;
    const sub = AppState.addEventListener('change', (st) => (st === 'active' ? audio.resume() : audio.pause()));
    return () => sub.remove();
  }, [ready]);

  if (!ready) return <LoadingScreen progress={steps / 4} fontsReady={fontsReady} />;
  return (
    <View style={{ flex: 1, backgroundColor: C.wall }}>
      <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: C.wall } }} />
      <AchievementToast />
      <MockAdOverlay />
    </View>
  );
}
