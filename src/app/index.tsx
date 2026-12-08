import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { audio } from '../audio/audio';
import { ROOMMATE } from '../game/data';
import { useGame } from '../game/GameProvider';
import { t } from '../i18n';
import { useLanguage } from '../i18n/useLanguage';
import { ads } from '../monetization/ads';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { DymoButton } from '../ui/Dymo';
import { Hand, PostIt } from '../ui/Paper';
import { C, F } from '../ui/theme';

// Menu principal : la porte du frigo, vue de l'extérieur.
export default function Menu() {
  useLanguage();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const game = useGame();
  const s = game.state;
  const [confirm, setConfirm] = useState(false);

  // Sur le web, le navigateur n'autorise le son qu'après un premier geste
  const go = (path: '/game' | '/collection' | '/shop' | '/settings' | '/achievements') => {
    audio.startMusic();
    router.push(path);
  };

  const begin = async () => {
    setConfirm(false);
    audio.startMusic();
    // Pas de pub pour un tout premier joueur (runs === 0)
    await ads.showInterstitial('new_game', s?.runs ?? 0);
    game.startNewGame();
    router.push('/game');
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <DoorArt />

      <View style={[styles.freezer, { paddingTop: insets.top + 20 }]}>
        <View style={styles.noteWrap}>
          <PostIt tilt={-4} style={styles.postit}>
            <Hand size={22}>{t('menu.note')}</Hand>
            <Hand size={22}>{t('postit.warning')}</Hand>
            <Hand size={22} style={{ textAlign: 'right' }}>
              {ROOMMATE}
            </Hand>
          </PostIt>
          <Magnet color="#D9452F" style={{ top: -8, left: 60 }} />
        </View>
      </View>

      <View style={[styles.door, { paddingBottom: insets.bottom + 28 }]}>
        <View>
          <Text style={styles.title} accessibilityRole="header">
            FRIDGE{'\n'}FUZZ
          </Text>
          <Text style={styles.tagline}>{t('menu.tagline')}</Text>
        </View>

        <View style={styles.buttons}>
          {s ? (
            <DymoButton
              title={t('menu.continue')}
              sub={t('menu.run', { n: s.runs + 1, dna: s.adnTotal })}
              size="lg"
              tilt={-1.5}
              onPress={() => go('/game')}
            />
          ) : null}
          <DymoButton
            title={t('menu.newGame')}
            tape={s ? 'black' : 'ink'}
            size={s ? 'md' : 'lg'}
            tilt={1}
            onPress={() => (s ? setConfirm(true) : begin())}
          />
          <View style={styles.smallRow}>
            <DymoButton title={t('menu.collection')} tape="green" tilt={-1} onPress={() => go('/collection')} />
            <DymoButton title={t('menu.shop')} tape="red" tilt={1.5} onPress={() => go('/shop')} />
          </View>
          <View style={styles.smallRow}>
            <DymoButton title={t('menu.achievements')} tape="ink" size="sm" tilt={0.8} onPress={() => go('/achievements')} />
            <DymoButton title={t('menu.settings')} tape="blue" size="sm" tilt={-0.5} onPress={() => go('/settings')} />
          </View>
        </View>
      </View>

      <ConfirmDialog
        visible={confirm}
        title={t('confirm.newGame.title')}
        text={t('confirm.newGame.text')}
        confirm={t('confirm.newGame.yes')}
        cancel={t('confirm.cancel')}
        onConfirm={begin}
        onCancel={() => setConfirm(false)}
      />
    </View>
  );
}

function Magnet({ color, style }: { color: string; style: object }) {
  return (
    <View style={[styles.magnet, style]} pointerEvents="none">
      <Svg width={26} height={26} viewBox="0 0 26 26">
        <Circle cx={13} cy={14} r={11} fill="#000" opacity={0.18} />
        <Circle cx={13} cy={12} r={11} fill={color} />
        <Circle cx={9.5} cy={8.5} r={3.5} fill="#FFFFFF" opacity={0.45} />
      </Svg>
    </View>
  );
}

// Émail de la porte, joint entre congélateur et frigo, poignées chromées.
function DoorArt() {
  return (
    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 200" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id="enamel" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#E9EEEC" />
          <Stop offset="0.55" stopColor="#F6F8F6" />
          <Stop offset="1" stopColor="#DCE4E2" />
        </LinearGradient>
        <LinearGradient id="chrome" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#8E9EA3" />
          <Stop offset="0.4" stopColor="#F2F6F7" />
          <Stop offset="1" stopColor="#7E8F94" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100" height="200" fill="url(#enamel)" />
      {/* séparation congélateur / frigo */}
      <Rect x="0" y="52" width="100" height="1.6" fill="#B9C6C7" />
      <Rect x="0" y="53.6" width="100" height="0.6" fill="#FFFFFF" />
      {/* poignées */}
      <Rect x="92" y="34" width="3.2" height="14" rx="1.6" fill="url(#chrome)" />
      <Rect x="92" y="58" width="3.2" height="40" rx="1.6" fill="url(#chrome)" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F2F5F3' },
  freezer: { height: '26%', paddingHorizontal: 24, justifyContent: 'center' },
  noteWrap: { alignSelf: 'flex-start' },
  postit: { width: 190, paddingTop: 16 },
  magnet: { position: 'absolute' },
  door: { flex: 1, paddingHorizontal: 24, paddingTop: 34, justifyContent: 'space-between' },
  title: { fontFamily: F.dots, fontSize: 62, lineHeight: 64, color: C.ink, letterSpacing: 1 },
  tagline: { fontFamily: F.ui, fontSize: 15, color: C.inkSoft, marginTop: 8, maxWidth: 260 },
  buttons: { gap: 16 },
  smallRow: { flexDirection: 'row', gap: 14, flexWrap: 'wrap' },
});
