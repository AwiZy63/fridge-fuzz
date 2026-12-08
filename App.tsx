import {
  Doto_700Bold,
  Doto_900Black,
} from '@expo-google-fonts/doto';
import { Caveat_500Medium, Caveat_700Bold } from '@expo-google-fonts/caveat';
import {
  SchibstedGrotesk_500Medium,
  SchibstedGrotesk_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/schibsted-grotesk';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  FOODS,
  FOOD_IDS,
  FoodId,
  MUTATIONS,
  MUTATION_IDS,
  ROOMMATE,
  SHELVES,
  BLACKOUT_MULT,
  BALANCE,
  mutationName,
} from './src/game/data';
import * as E from './src/game/engine';
import { useGame } from './src/game/useGame';
import { fmt, fmtDuration, fmtRate, pct, t } from './src/i18n';
import { Backdrop, Drawer, GlassShelf } from './src/ui/Fridge';
import { FoodSlot } from './src/ui/FoodSlot';
import { DoorSheet, Hand, LabelButton, Popup, PostIt } from './src/ui/Paper';
import { C, F } from './src/ui/theme';

export default function App() {
  const [fontsLoaded] = useFonts({
    Doto_700Bold,
    Doto_900Black,
    Caveat_500Medium,
    Caveat_700Bold,
    SchibstedGrotesk_500Medium,
    SchibstedGrotesk_800ExtraBold,
  });
  const game = useGame();
  if (!fontsLoaded || !game.state) return <View style={{ flex: 1, backgroundColor: C.wall }} />;
  return <Game game={game} state={game.state} />;
}

type GameApi = ReturnType<typeof useGame>;

function Game({ game, state: s }: { game: GameApi; state: E.GameState }) {
  const { now } = game;
  const [sheet, setSheet] = useState<'mutations' | 'max' | null>(null);
  const blackout = E.isBlackout(s, now);
  const rate = E.totalRate(s, now);
  const timeLeft = s.runEndsAt - now;
  const runOver = timeLeft <= 0;

  const onBuy = useCallback((id: FoodId) => game.buyFood(id), [game.buyFood]);
  const onTap = useCallback(() => game.tap(), [game.tap]);

  const revealed = (id: FoodId) => {
    const i = FOOD_IDS.indexOf(id);
    if (i === 0 || s.foods[id].lvl > 0) return true;
    return s.foods[FOOD_IDS[i - 1]].lvl > 0 || s.spores >= FOODS[id].cost * 0.5;
  };

  const slot = (id: FoodId) => (
    <FoodSlot
      key={id}
      id={id}
      lvl={s.foods[id].lvl}
      growth={s.foods[id].growth}
      rate={E.foodRate(s, id, now)}
      cost={E.foodCost(s, id)}
      canAfford={s.spores >= E.foodCost(s, id)}
      revealed={revealed(id)}
      onBuy={onBuy}
      onTap={onTap}
    />
  );

  const shelves = SHELVES.slice(0, 3);
  const drawer = SHELVES[3];

  return (
    <View style={styles.root}>
      <StatusBar style={blackout ? 'light' : 'dark'} />
      <Backdrop lightOn={!blackout} />

      <View style={styles.header}>
        <View style={styles.counter}>
          <Text style={[styles.spores, counterSize(fmt(s.spores))]} numberOfLines={1} adjustsFontSizeToFit>
            {fmt(s.spores)}
          </Text>
          <Text style={styles.rate}>
            {t('hud.spores')}
            <Text style={styles.rateStrong}>+{fmtRate(rate)}</Text>
            {t('hud.perSecond')}
          </Text>
        </View>
        <PostIt tilt={4} onPress={() => setSheet('max')} label={t('postit.label', { name: ROOMMATE })} style={styles.postitSmall}>
          <Hand size={19}>{t('postit.title')}</Hand>
          <Hand size={27} style={{ marginVertical: 1 }}>
            {fmtDuration(timeLeft)}
          </Hand>
          <Hand size={19}>{t('postit.warning')}</Hand>
          <Hand size={19} style={{ textAlign: 'right' }}>
            {ROOMMATE}
          </Hand>
        </PostIt>
      </View>

      <View style={styles.fridge}>
        {shelves.map((row, i) => (
          <View key={i} style={styles.row}>
            <View style={styles.rowFoods}>{row.map(slot)}</View>
            <GlassShelf />
          </View>
        ))}
        <Drawer>{drawer.map(slot)}</Drawer>
      </View>

      <View style={styles.seal}>
        <SealButton title={t('seal.mutations')} onPress={() => setSheet('mutations')} />
        <View style={styles.sealDivider} />
        <SealButton title={t('seal.dna', { n: s.adn })} onPress={() => setSheet('max')} />
      </View>

      <BlackoutLayer active={blackout} secondsLeft={Math.ceil((s.blackoutUntil - now) / 1000)} />

      <MutationsSheet visible={sheet === 'mutations'} onClose={() => setSheet(null)} s={s} game={game} />
      <MaxSheet visible={sheet === 'max'} onClose={() => setSheet(null)} s={s} game={game} />

      <Popup visible={!!game.absence && !runOver}>
        <PostIt tilt={-2} style={styles.bigPostit}>
          <Hand size={22}>{t('away.title')}</Hand>
          <Hand size={17} style={{ opacity: 0.8 }}>
            ({fmtDuration(game.absence?.elapsed ?? 0)})
          </Hand>
          <Text style={styles.bigNumber}>+{fmt(game.absence?.gained ?? 0)}</Text>
          <Hand size={20}>{t('away.text')}</Hand>
        </PostIt>
        <View style={styles.popupAction}>
          <LabelButton title={t('away.collect')} onPress={game.dismissAbsence} />
        </View>
      </Popup>

      <Popup visible={runOver}>
        <PostIt tilt={2} style={styles.bigPostit}>
          <Hand size={26}>{t('back.title')}</Hand>
          <Hand size={22}>{t('back.text')}</Hand>
          <Hand size={22} style={{ textAlign: 'right', marginTop: 6 }}>
            {ROOMMATE}
          </Hand>
        </PostIt>
        <View style={styles.popupAction}>
          <Text style={styles.popupText}>
            {t('back.reward', { n: E.adnForRun(s), pct: pct(10) })}
          </Text>
          <LabelButton title={t('back.restart')} onPress={game.cleanUp} />
        </View>
      </Popup>
    </View>
  );
}

// Le compteur rétrécit quand le nombre s'allonge (unités plus longues selon la langue)
const counterSize = (text: string) => {
  const fontSize = text.length <= 6 ? 48 : text.length <= 8 ? 40 : 34;
  return { fontSize, lineHeight: fontSize + 4 };
};

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

function SealButton({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.sealBtn, pressed && { backgroundColor: C.sealRib }]}
    >
      <Text style={styles.sealText}>{title}</Text>
    </Pressable>
  );
}

function BlackoutLayer({ active, secondsLeft }: { active: boolean; secondsLeft: number }) {
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, { toValue: active ? 1 : 0, duration: active ? 180 : 900, useNativeDriver: false }).start();
  }, [active]);
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: fade }]}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: C.night, opacity: 0.22 }]} />
      <View style={styles.blackoutBanner}>
        <Text style={styles.blackoutTitle}>{t('blackout.title')}</Text>
        <Text style={styles.blackoutText}>
          {t('blackout.text', { mult: BLACKOUT_MULT, s: Math.max(0, secondsLeft) })}
        </Text>
      </View>
    </Animated.View>
  );
}

function MutationsSheet({
  visible,
  onClose,
  s,
  game,
}: {
  visible: boolean;
  onClose: () => void;
  s: E.GameState;
  game: GameApi;
}) {
  return (
    <DoorSheet visible={visible} onClose={onClose} title={t('mut.title')}>
      <Text style={styles.sheetIntro}>
        {t('mut.intro', { spores: fmt(s.spores), name: ROOMMATE })}
      </Text>
      <ScrollView>
        {MUTATION_IDS.map((id) => {
          const m = MUTATIONS[id];
          const lvl = s.mutations[id];
          const maxed = lvl >= m.max;
          const cost = E.mutationCost(s, id);
          return (
            <View key={id} style={styles.compartment}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={styles.mutName}>
                  {mutationName(id)}
                  {m.max > 1 ? <Text style={styles.mutLvl}>{`  ${lvl}/${m.max}`}</Text> : null}
                </Text>
                <Text style={styles.mutEffect}>
                  {lvl === 0 || maxed ? cap(m.effect(Math.max(lvl, 1))) : t('mut.next', { effect: m.effect(lvl + 1) })}
                </Text>
              </View>
              <Pressable
                disabled={maxed || s.spores < cost}
                onPress={() => game.buyMutation(id)}
                accessibilityRole="button"
                accessibilityLabel={t('mut.a11y.buy', { name: mutationName(id), cost: fmt(cost) })}
                style={({ pressed }) => [
                  styles.mutBuy,
                  (maxed || s.spores < cost) && { opacity: 0.4 },
                  pressed && { transform: [{ translateY: 1 }] },
                ]}
              >
                <Text style={styles.mutBuyCost}>{maxed ? t('mut.max') : fmt(cost)}</Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </DoorSheet>
  );
}

function MaxSheet({
  visible,
  onClose,
  s,
  game,
}: {
  visible: boolean;
  onClose: () => void;
  s: E.GameState;
  game: GameApi;
}) {
  const gain = E.adnForRun(s);
  return (
    <DoorSheet visible={visible} onClose={onClose} title={t('dna.title')}>
      <Text style={styles.sheetIntro}>
        {t('dna.intro', { name: ROOMMATE, pct: pct(10) })}
      </Text>
      <View style={styles.adnRow}>
        <View>
          <Text style={styles.adnBig}>{s.adn}</Text>
          <Text style={styles.adnCaption}>{t('dna.kept', { pct: pct(s.adn * 10) })}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.adnBig}>+{gain}</Text>
          <Text style={styles.adnCaption}>{t('dna.ifNow', { name: ROOMMATE })}</Text>
        </View>
      </View>
      <Text style={styles.sheetIntro}>
        {t('dna.callIntro')}
      </Text>
      <LabelButton
        tone="alarm"
        title={t('dna.call', { name: ROOMMATE })}
        disabled={gain === 0}
        onPress={() => {
          onClose();
          game.cleanUp();
        }}
      />
      {gain === 0 ? (
        <Text style={[styles.adnCaption, { marginTop: 8 }]}>
          {t('dna.needMore', { n: fmt(BALANCE.adnPerSporesCube) })}
        </Text>
      ) : null}
    </DoorSheet>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.wall },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: 46,
    paddingHorizontal: 22,
  },
  counter: { flex: 1, paddingTop: 6, paddingRight: 8 },
  spores: { fontFamily: F.dots, fontSize: 48, lineHeight: 52, color: C.ink, letterSpacing: -1 },
  rate: { fontFamily: F.ui, fontSize: 14, color: C.inkSoft, marginTop: 2 },
  rateStrong: { fontFamily: F.uiBold, color: C.ink },
  postitSmall: { width: 132, marginTop: -6, paddingTop: 12, paddingBottom: 8 },
  fridge: { flex: 1, paddingTop: 0 },
  row: { flex: 1, justifyContent: 'flex-end' },
  rowFoods: { flex: 1, flexDirection: 'row', paddingHorizontal: 14, alignItems: 'stretch' },
  seal: {
    flexDirection: 'row',
    backgroundColor: C.seal,
    borderTopWidth: 3,
    borderTopColor: C.sealRib,
    paddingBottom: 18,
  },
  sealBtn: { flex: 1, alignItems: 'center', paddingVertical: 14 },
  sealDivider: { width: 2, backgroundColor: C.sealRib, marginVertical: 10 },
  sealText: { fontFamily: F.uiBold, fontSize: 16, color: C.ink },
  blackoutBanner: {
    position: 'absolute',
    bottom: 96,
    left: 18,
    right: 18,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    borderLeftWidth: 6,
    borderLeftColor: C.alarm,
  },
  blackoutTitle: { fontFamily: F.uiBold, fontSize: 17, color: C.ink },
  blackoutText: { fontFamily: F.ui, fontSize: 14, color: C.inkSoft, marginTop: 2 },
  bigPostit: { width: 280, paddingHorizontal: 20, paddingTop: 22, paddingBottom: 20 },
  bigNumber: { fontFamily: F.dots, fontSize: 44, color: C.ink, marginVertical: 6 },
  popupAction: { width: 300, marginTop: 22 },
  popupText: { fontFamily: F.ui, fontSize: 15, lineHeight: 21, color: '#FFFFFF', marginBottom: 14 },
  sheetIntro: { fontFamily: F.ui, fontSize: 14, lineHeight: 20, color: C.inkSoft, marginBottom: 12 },
  compartment: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 6,
    borderBottomColor: 'rgba(160,196,198,0.45)',
  },
  mutName: { fontFamily: F.uiBold, fontSize: 16, color: C.ink },
  mutLvl: { fontFamily: F.ui, fontSize: 14, color: C.inkSoft },
  mutEffect: { fontFamily: F.ui, fontSize: 13.5, lineHeight: 18, color: C.inkSoft, marginTop: 2 },
  mutBuy: {
    minWidth: 84,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 3,
    borderWidth: 1,
    borderColor: '#CBD8D9',
  },
  mutBuyCost: { fontFamily: F.dots, fontSize: 18, color: C.ink },
  adnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
    marginBottom: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#D4DFE0',
  },
  adnBig: { fontFamily: F.dots, fontSize: 40, color: C.ink },
  adnCaption: { fontFamily: F.ui, fontSize: 12.5, color: C.inkSoft },
});
