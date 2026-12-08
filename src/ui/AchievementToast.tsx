import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fx } from '../audio/feedback';
import { useGame } from '../game/GameProvider';
import { t } from '../i18n';
import type { Key } from '../i18n/en';
import { C, F } from './theme';

const SHOW_MS = 3000;

// Étiquette qui glisse du haut de l'écran quand un succès tombe.
export function AchievementToast() {
  const { earned, shiftEarned } = useGame();
  const insets = useSafeAreaInsets();
  const y = useRef(new Animated.Value(-140)).current;
  const id = earned[0];

  useEffect(() => {
    if (!id) return;
    fx('mutation');
    Animated.spring(y, { toValue: 0, friction: 7, useNativeDriver: false }).start();
    const timer = setTimeout(() => {
      Animated.timing(y, { toValue: -140, duration: 250, useNativeDriver: false }).start(() => shiftEarned());
    }, SHOW_MS);
    return () => clearTimeout(timer);
  }, [id]);

  if (!id) return null;
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={[styles.wrap, { top: insets.top + 10, transform: [{ translateY: y }, { rotate: '-1.5deg' }] }]}
    >
      <View style={styles.sticker}>
        <View style={styles.dot} />
        <View style={{ flexShrink: 1 }}>
          <Text style={styles.kicker}>{t('ach.toast').toUpperCase()}</Text>
          <Text style={styles.name}>{t(`ach.${id}.name` as Key)}</Text>
          <Text style={styles.bonus}>{t('ach.bonus')}</Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 18, right: 18, alignItems: 'center', zIndex: 900, elevation: 900 },
  sticker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 3,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderLeftWidth: 6,
    borderLeftColor: '#3F7A5E',
    shadowColor: '#0E1A20',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#5E8F86', borderWidth: 3, borderColor: '#CFE3DA' },
  kicker: { fontFamily: F.uiBold, fontSize: 11, letterSpacing: 1.4, color: '#3F7A5E' },
  name: { fontFamily: F.uiBold, fontSize: 17, color: C.ink },
  bonus: { fontFamily: F.ui, fontSize: 12.5, color: C.inkSoft },
});
