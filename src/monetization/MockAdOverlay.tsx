import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '../i18n';
import { C, F } from '../ui/theme';
import { AdKind, setAdPresenter } from './ads';

const SECONDS = 3;

// Pub affichée ou non : les pop-ups du jeu se cachent pendant la pub.
let showing = false;
const listeners = new Set<() => void>();
const setShowing = (v: boolean) => {
  showing = v;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
export const useAdShowing = () => useSyncExternalStore(subscribe, () => showing, () => showing);

// Fausse pub plein écran, pour tester le parcours dans Expo Go. Une simple vue
// posée au-dessus de tout (et non une Modal) : iOS refuse d'empiler deux Modal.
export function MockAdOverlay() {
  const [kind, setKind] = useState<AdKind | null>(null);
  const [left, setLeft] = useState(SECONDS);
  const resolver = useRef<((watched: boolean) => void) | null>(null);

  useEffect(() => {
    setAdPresenter(
      (k) =>
        new Promise<boolean>((resolve) => {
          resolver.current = resolve;
          setLeft(SECONDS);
          setKind(k);
          setShowing(true);
        }),
    );
  }, []);

  useEffect(() => {
    if (!kind || left <= 0) return;
    const id = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(id);
  }, [kind, left]);

  const close = (watched: boolean) => {
    setKind(null);
    setShowing(false);
    resolver.current?.(watched);
    resolver.current = null;
  };

  return (
    kind === null ? null : (
      <View style={styles.root}>
        <Text style={styles.title}>{t('ad.test.title')}</Text>
        <Text style={styles.body}>
          {kind === 'rewarded' ? t('ad.test.rewarded') : t('ad.test.interstitial')}
        </Text>
        <Text style={styles.count}>{left > 0 ? left : ''}</Text>
        {left <= 0 ? (
          <Pressable style={styles.btn} onPress={() => close(true)} accessibilityRole="button">
            <Text style={styles.btnText}>{t('close')}</Text>
          </Pressable>
        ) : kind === 'rewarded' ? (
          <Pressable onPress={() => close(false)} accessibilityRole="button" hitSlop={12}>
            <Text style={styles.skip}>{t('ad.skip')}</Text>
          </Pressable>
        ) : null}
      </View>
    )
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1000, elevation: 1000, backgroundColor: C.night, alignItems: 'center', justifyContent: 'center', padding: 32 },
  title: { fontFamily: F.uiBold, fontSize: 24, color: '#FFFFFF' },
  body: { fontFamily: F.ui, fontSize: 15, color: '#B9C6C7', textAlign: 'center', marginTop: 8 },
  count: { fontFamily: F.dots, fontSize: 72, color: '#FFFFFF', marginVertical: 24, minHeight: 80 },
  btn: { backgroundColor: '#FFFFFF', paddingVertical: 12, paddingHorizontal: 28, borderRadius: 4 },
  btnText: { fontFamily: F.uiBold, fontSize: 16, color: C.ink },
  skip: { fontFamily: F.ui, fontSize: 14, color: '#B9C6C7', textDecorationLine: 'underline' },
});
