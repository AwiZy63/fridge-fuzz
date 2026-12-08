import React, { memo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { G } from 'react-native-svg';
import { StrainId, foodName } from '../game/data';
import type { FoodId } from '../game/foods';
import { fmt, fmtRate, pct, t } from '../i18n';
import { foodArt } from './FoodArt';
import { Mold, moldCount } from './Mold';
import { C, F } from './theme';

type Props = {
  id: FoodId;
  lvl: number;
  growth: number;
  rate: number;
  cost: number;
  canAfford: boolean;
  revealed: boolean;
  onBuy: (id: FoodId) => void;
  onTap: () => number;
  strain: StrainId;
  lang: string; // re-rend l'étiquette quand la langue change
};

type Puff = { key: number; text: string; x: number; anim: Animated.Value };

export const FoodSlot = memo(function FoodSlot(p: Props) {
  const Art = foodArt(p.id);
  const name = foodName(p.id);
  const colonized = p.lvl > 0;
  const [puffs, setPuffs] = useState<Puff[]>([]);
  const squish = useRef(new Animated.Value(1)).current;
  const nextKey = useRef(0);

  const onPressFood = () => {
    if (!colonized) {
      if (p.canAfford) p.onBuy(p.id);
      return;
    }
    const gain = p.onTap();
    const anim = new Animated.Value(0);
    const puff = {
      key: nextKey.current++,
      text: `+${fmt(gain)}`,
      x: (Math.random() - 0.5) * 40,
      anim,
    };
    setPuffs((ps) => [...ps.slice(-5), puff]);
    Animated.timing(anim, {
      toValue: 1,
      duration: 900,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start(() => setPuffs((ps) => ps.filter((x) => x.key !== puff.key)));
    squish.setValue(0.94);
    Animated.spring(squish, { toValue: 1, friction: 3, tension: 220, useNativeDriver: false }).start();
  };

  if (!p.revealed) {
    return (
      <View style={styles.slot}>
        <View style={styles.artBox}>
          <Svg viewBox="0 0 120 100" width="100%" height="100%" style={StyleSheet.absoluteFill}>
            <G opacity={0.12}>
              <Art />
            </G>
          </Svg>
        </View>
        <View style={[styles.sticker, styles.stickerLocked]}>
          <Text style={styles.stickerHint}>{t('food.unknown')}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.slot}>
      <Pressable
        onPress={onPressFood}
        style={styles.artBox}
        accessibilityRole="button"
        accessibilityLabel={
          colonized ? t('food.a11y.tap', { food: name }) : t('food.a11y.colonize', { food: name })
        }
      >
        <Animated.View style={[styles.fill, { transform: [{ scale: squish }] }]}>
          <Svg viewBox="0 0 120 100" width="100%" height="100%" style={StyleSheet.absoluteFill}>
            <G opacity={colonized || p.canAfford ? 1 : 0.55}>
              <Art />
            </G>
            <Mold id={p.id} visible={moldCount(p.growth, p.lvl)} growing={p.growth < 1} strain={p.strain} />
          </Svg>
        </Animated.View>
        {puffs.map((pf) => (
          <Animated.Text
            key={pf.key}
            pointerEvents="none"
            style={[
              styles.puff,
              {
                opacity: pf.anim.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }),
                transform: [
                  { translateX: pf.x },
                  { translateY: pf.anim.interpolate({ inputRange: [0, 1], outputRange: [0, -46] }) },
                ],
              },
            ]}
          >
            {pf.text}
          </Animated.Text>
        ))}
      </Pressable>

      <Pressable
        onPress={() => p.onBuy(p.id)}
        disabled={!p.canAfford}
        style={({ pressed }) => [
          styles.sticker,
          !p.canAfford && styles.stickerOff,
          pressed && styles.stickerPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={t('food.a11y.buy', {
          action: colonized ? t('food.thicken', { lvl: p.lvl }) : t('food.colonize'),
          food: name,
          cost: fmt(p.cost),
        })}
      >
        <View style={styles.stickerRow}>
          <Text style={styles.foodName} numberOfLines={1}>
            {name}
          </Text>
          {colonized ? (
            <Text style={styles.rate}>
              {p.growth < 1 ? pct(Math.floor(p.growth * 100)) : t('food.perSecond', { n: fmtRate(p.rate) })}
            </Text>
          ) : null}
        </View>
        <View style={styles.stickerRow}>
          <Text style={styles.action}>
            {colonized ? t('food.thicken', { lvl: p.lvl }) : t('food.colonize')}
          </Text>
          <Text style={styles.cost}>{fmt(p.cost)}</Text>
        </View>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  slot: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingHorizontal: 4 },
  artBox: { width: '100%', flex: 1, maxHeight: 130, minHeight: 0, marginBottom: -4 },
  fill: { flex: 1 },
  puff: {
    position: 'absolute',
    alignSelf: 'center',
    top: 0,
    fontFamily: F.dots,
    fontSize: 22,
    color: C.ink,
    textShadowColor: '#FFFFFF',
    textShadowRadius: 4,
    textShadowOffset: { width: 0, height: 0 },
  },
  sticker: {
    marginTop: 4,
    backgroundColor: C.label,
    borderRadius: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    minWidth: 140,
    maxWidth: '100%',
    borderWidth: 1,
    borderColor: '#D4DFE0',
    shadowColor: '#1C3038',
    shadowOpacity: 0.12,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  stickerLocked: { backgroundColor: 'transparent', borderStyle: 'dashed', borderColor: C.wallDeep, shadowOpacity: 0 },
  stickerOff: { opacity: 0.55 },
  stickerPressed: { transform: [{ translateY: 1 }], shadowOpacity: 0 },
  stickerHint: { fontFamily: F.ui, fontSize: 11, color: C.inkSoft, textAlign: 'center' },
  foodName: { fontFamily: F.uiBold, fontSize: 12, color: C.ink, flexShrink: 1 },
  stickerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  action: { fontFamily: F.ui, fontSize: 11, color: C.inkSoft },
  cost: { fontFamily: F.dots, fontSize: 15, color: C.ink, marginLeft: 6 },
  rate: { fontFamily: F.uiBold, fontSize: 11, color: '#3F7A5E', marginLeft: 6 },
});
