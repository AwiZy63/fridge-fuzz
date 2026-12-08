import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { t } from '../i18n';
import { C, F } from './theme';

const MOLD = { base: '#5E8F86', light: '#CFE3DA', dark: '#2F5A55' };

// Écran de chargement : la moisissure remplit la jauge à mesure que tout se charge.
// Les polices ne sont peut-être pas encore là : on passe sur la police système.
export function LoadingScreen({ progress, fontsReady }: { progress: number; fontsReady: boolean }) {
  const width = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(width, { toValue: progress, duration: 350, useNativeDriver: false }).start();
  }, [progress]);

  // taches réparties le long de la jauge (viewBox 0 0 300 24)
  const blobs = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => ({
        x: (i / 45) * 300 + Math.sin(i * 7.1) * 4,
        y: 12 + Math.sin(i * 3.3) * 6,
        r: 4 + Math.abs(Math.sin(i * 1.7)) * 5,
      })),
    [],
  );

  const font = (f: string) => (fontsReady ? { fontFamily: f } : { fontWeight: '800' as const });
  return (
    <View style={styles.root} accessibilityLabel={t('loading.text')}>
      <Text style={[styles.title, font(F.dots)]}>FRIDGE{'\n'}FUZZ</Text>
      <View style={styles.track}>
        <Animated.View
          style={[
            styles.fill,
            { width: width.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) },
          ]}
        >
          <Svg width={300} height={24} viewBox="0 0 300 24">
            {blobs.map((b, i) => (
              <React.Fragment key={i}>
                <Circle cx={b.x} cy={b.y} r={b.r * 1.5} fill={MOLD.light} opacity={0.5} />
                <Circle cx={b.x} cy={b.y} r={b.r} fill={MOLD.base} />
                <Circle cx={b.x} cy={b.y} r={b.r * 0.4} fill={MOLD.dark} opacity={0.6} />
              </React.Fragment>
            ))}
          </Svg>
        </Animated.View>
      </View>
      <Text style={[styles.text, font(F.ui)]}>{t('loading.text')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.wall, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 54, lineHeight: 58, color: C.ink, textAlign: 'center', letterSpacing: 2 },
  track: {
    width: 300,
    height: 24,
    marginTop: 34,
    borderRadius: 12,
    backgroundColor: '#F7FCFC',
    borderWidth: 1.5,
    borderColor: C.glassEdge,
    overflow: 'hidden',
  },
  fill: { height: '100%', overflow: 'hidden' },
  text: { marginTop: 14, fontSize: 14, color: C.inkSoft },
});
