import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fx } from '../audio/feedback';
import {
  BALANCE,
  BLACKOUT_MS,
  BLACKOUT_MULT,
  MUTATIONS,
  MUTATION_IDS,
  ROOMMATE,
  mutationName,
} from '../game/data';
import * as E from '../game/engine';
import { FoodId, TIERS } from '../game/foods';
import { useGame } from '../game/GameProvider';
import { fmt, fmtDuration, fmtRate, getLanguage, pct, t } from '../i18n';
import { ads } from '../monetization/ads';
import { useAdShowing } from '../monetization/MockAdOverlay';
import { Backdrop, Drawer, GlassShelf } from './Fridge';
import { FoodSlot } from './FoodSlot';
import { SKINS, Skin } from './skins';
import { DoorSheet, Hand, LabelButton, Popup, PostIt } from './Paper';
import { C, F } from './theme';

type GameApi = ReturnType<typeof useGame>;

export function GameScreen({ game, state: s }: { game: GameApi; state: E.GameState }) {
  const { now } = game;
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const adShowing = useAdShowing();
  const [sheet, setSheet] = useState<'mutations' | 'max' | null>(null);
  const blackout = E.isBlackout(s, now);
  const rate = E.totalRate(s, now);
  const timeLeft = s.runEndsAt - now;
  const runOver = timeLeft <= 0;
  const lang = getLanguage();
  const skin = SKINS[s.skin] ?? SKINS.classic;

  // Bruitages des événements
  const wasBlackout = useRef(blackout);
  useEffect(() => {
    if (blackout && !wasBlackout.current) fx('blackout');
    wasBlackout.current = blackout;
  }, [blackout]);
  useEffect(() => {
    if (runOver) fx('maxBack');
  }, [runOver]);

  const foodsRef = useRef(s.foods);
  foodsRef.current = s.foods;
  const onBuy = useCallback(
    (id: FoodId) => {
      fx(foodsRef.current[id]?.lvl ? 'buy' : 'colonize');
      game.buyFood(id);
    },
    [game.buyFood],
  );
  const onTap = useCallback(() => {
    fx('tap');
    return game.tap();
  }, [game.tap]);

  // Max rentre : nouvelle partie, puis une pub (jamais pendant la première partie)
  const maxBack = () => {
    fx('button');
    game.finishRun(s.runs);
    ads.showInterstitial('max_back', s.runs + 1);
  };

  const doubleAbsence = async () => {
    if (await ads.showRewarded('offline_x2')) game.doubleAbsence();
  };
  const extendBlackout = async () => {
    if (await ads.showRewarded('blackout_extend')) game.extendBlackout();
  };

  const revealed = (id: FoodId) => {
    const tier = s.fridge.indexOf(id);
    if (tier === 0 || s.foods[id].lvl > 0) return true;
    return s.foods[s.fridge[tier - 1]].lvl > 0 || s.spores >= TIERS[tier].cost * E.difficulty(s) * 0.5;
  };

  const slot = (id: FoodId) => {
    const cost = E.foodCost(s, id);
    return (
      <FoodSlot
        key={id}
        id={id}
        lvl={s.foods[id].lvl}
        growth={s.foods[id].growth}
        rate={E.foodRate(s, id, now)}
        cost={cost}
        canAfford={s.spores >= cost}
        revealed={revealed(id)}
        onBuy={onBuy}
        onTap={onTap}
        strain={s.strain}
        lang={lang}
      />
    );
  };

  // Paliers 0 à 5 sur trois clayettes, 6 et 7 dans le bac à légumes
  const shelves = [s.fridge.slice(0, 2), s.fridge.slice(2, 4), s.fridge.slice(4, 6)];
  const drawer = s.fridge.slice(6, 8);
  const blackoutLeft = s.blackoutUntil - now;

  return (
    <View style={styles.root}>
      <StatusBar style={blackout ? 'light' : 'dark'} />
      <Backdrop lightOn={!blackout} skin={skin} />

      <View style={[styles.header, { paddingTop: insets.top + 18 }]}>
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
            <GlassShelf skin={skin} />
          </View>
        ))}
        <Drawer skin={skin}>{drawer.map(slot)}</Drawer>
      </View>

      <View
        style={[
          styles.seal,
          { paddingBottom: Math.max(insets.bottom, 18), backgroundColor: skin.seal, borderTopColor: skin.sealRib },
        ]}
      >
        <SealButton
          title={t('seal.menu')}
          onPress={() => router.navigate('/')}
          narrow
          skin={skin}
        />
        <View style={[styles.sealDivider, { backgroundColor: skin.sealRib }]} />
        <SealButton title={t('seal.mutations')} onPress={() => setSheet('mutations')} skin={skin} />
        <View style={[styles.sealDivider, { backgroundColor: skin.sealRib }]} />
        <SealButton title={t('seal.dna', { n: s.adnTotal })} onPress={() => setSheet('max')} skin={skin} />
      </View>

      <BlackoutLayer
        active={blackout}
        secondsLeft={Math.ceil(blackoutLeft / 1000)}
        canExtend={blackout && blackoutLeft <= BLACKOUT_MS}
        onExtend={extendBlackout}
      />

      <MutationsSheet visible={sheet === 'mutations'} onClose={() => setSheet(null)} s={s} game={game} />
      <MaxSheet
        visible={sheet === 'max'}
        onClose={() => setSheet(null)}
        s={s}
        onCall={() => {
          setSheet(null);
          maxBack();
        }}
      />

      <Popup visible={!!game.absence && !runOver && !adShowing}>
        <PostIt tilt={-2} style={styles.bigPostit}>
          <Hand size={22}>{t('away.title')}</Hand>
          <Hand size={17} style={{ opacity: 0.8 }}>
            ({fmtDuration(game.absence?.elapsed ?? 0)})
          </Hand>
          <Text style={styles.bigNumber}>
            +{fmt((game.absence?.gained ?? 0) * (game.absence?.doubled ? 2 : 1))}
          </Text>
          <Hand size={20}>{game.absence?.doubled ? t('away.doubled') : t('away.text')}</Hand>
        </PostIt>
        <View style={styles.popupAction}>
          {game.absence?.doubled ? null : (
            <View style={{ marginBottom: 12 }}>
              <LabelButton tone="alarm" title={t('away.double')} onPress={doubleAbsence} />
            </View>
          )}
          <LabelButton
            title={t('away.collect')}
            onPress={() => {
              fx('button');
              game.dismissAbsence();
            }}
          />
        </View>
      </Popup>

      <Popup visible={runOver && !adShowing}>
        <PostIt tilt={2} style={styles.bigPostit}>
          <Hand size={26}>{t('back.title')}</Hand>
          <Hand size={22}>{t('back.text')}</Hand>
          <Hand size={22} style={{ textAlign: 'right', marginTop: 6 }}>
            {ROOMMATE}
          </Hand>
        </PostIt>
        <View style={styles.popupAction}>
          <Text style={styles.popupText}>
            {t('back.reward', { n: E.adnForRun(s), pct: pct(BALANCE.adnBonus * 100) })}
          </Text>
          <LabelButton title={t('back.restart')} onPress={maxBack} />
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

function SealButton({
  title,
  onPress,
  narrow,
  skin,
}: {
  title: string;
  onPress: () => void;
  narrow?: boolean;
  skin: Skin;
}) {
  return (
    <Pressable
      onPress={() => {
        fx('button');
        onPress();
      }}
      accessibilityRole="button"
      style={({ pressed }) => [styles.sealBtn, narrow && { flex: 0.7 }, pressed && { backgroundColor: skin.sealRib }]}
    >
      <Text style={[styles.sealText, { color: skin.sealText }]}>{title}</Text>
    </Pressable>
  );
}

function BlackoutLayer({
  active,
  secondsLeft,
  canExtend,
  onExtend,
}: {
  active: boolean;
  secondsLeft: number;
  canExtend: boolean;
  onExtend: () => void;
}) {
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, { toValue: active ? 1 : 0, duration: active ? 180 : 900, useNativeDriver: false }).start();
  }, [active]);
  return (
    <Animated.View pointerEvents={active ? 'box-none' : 'none'} style={[StyleSheet.absoluteFill, { opacity: fade }]}>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: C.night, opacity: 0.22 }]} />
      <View style={styles.blackoutBanner}>
        <Text style={styles.blackoutTitle}>{t('blackout.title')}</Text>
        <Text style={styles.blackoutText}>
          {t('blackout.text', { mult: BLACKOUT_MULT, s: Math.max(0, secondsLeft) })}
        </Text>
        {canExtend ? (
          <Pressable onPress={onExtend} accessibilityRole="button" hitSlop={8} style={styles.extend}>
            <Text style={styles.extendText}>{t('blackout.extend')}</Text>
          </Pressable>
        ) : null}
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
                onPress={() => {
                  fx('mutation');
                  game.buyMutation(id);
                }}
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
  onCall,
}: {
  visible: boolean;
  onClose: () => void;
  s: E.GameState;
  onCall: () => void;
}) {
  const gain = E.adnForRun(s);
  return (
    <DoorSheet visible={visible} onClose={onClose} title={t('dna.title')}>
      <Text style={styles.sheetIntro}>
        {t('dna.intro', { name: ROOMMATE, pct: pct(BALANCE.adnBonus * 100) })}
      </Text>
      <View style={styles.adnRow}>
        <View>
          <Text style={styles.adnBig}>{s.adnTotal}</Text>
          <Text style={styles.adnCaption}>
            {t('dna.kept', { pct: pct(Math.round(s.adnTotal * BALANCE.adnBonus * 100)) })}
          </Text>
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
        onPress={onCall}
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
  },
  sealBtn: { flex: 1, alignItems: 'center', paddingVertical: 14 },
  sealDivider: { width: 2, backgroundColor: C.sealRib, marginVertical: 10 },
  sealText: { fontFamily: F.uiBold, fontSize: 16, color: C.ink },
  extend: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 3,
    backgroundColor: C.ink,
  },
  extendText: { fontFamily: F.uiBold, fontSize: 13, color: '#FFFFFF' },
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
