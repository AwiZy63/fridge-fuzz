import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Rect } from 'react-native-svg';
import { fx } from '../audio/feedback';
import { COSMETICS, Cosmetic, SkinId, StrainId } from '../game/data';
import { getFood } from '../game/foods';
import { useGame } from '../game/GameProvider';
import { t } from '../i18n';
import type { Key } from '../i18n/en';
import { useLanguage } from '../i18n/useLanguage';
import { DymoButton } from '../ui/Dymo';
import { Row, Screen, Section, screenText } from '../ui/Screen';
import { SKINS, STRAINS } from '../ui/skins';
import { C, F } from '../ui/theme';

// Frigos et souches de moisissure, achetés avec l'ADN disponible.
export default function CollectionScreen() {
  useLanguage();
  const game = useGame();
  const s = game.state;

  if (!s) {
    return (
      <Screen title={t('collection.title')}>
        <Text style={screenText.body}>{t('collection.noGame')}</Text>
      </Screen>
    );
  }

  const kinds: { kind: 'skin' | 'strain'; title: string; pinned: string | null }[] = [
    { kind: 'skin', title: t('collection.skins'), pinned: s.pinnedSkin },
    { kind: 'strain', title: t('collection.strains'), pinned: s.pinnedStrain },
  ];

  return (
    <Screen title={t('collection.title')}>
      <Text style={styles.wallet}>{t('collection.wallet', { n: s.adnWallet })}</Text>
      <Text style={screenText.body}>{t('collection.intro')}</Text>

      {kinds.map(({ kind, title, pinned }) => {
        const items = COSMETICS.filter((c) => c.kind === kind);
        return (
          <Section key={kind} title={title}>
            <Row>
              <Text style={screenText.label}>{t('collection.random')}</Text>
              <Radio selected={pinned === null} onPress={() => game.pin(kind, null)} label={t('collection.random')} />
            </Row>
            {items.map((item, i) => (
              <Item
                key={item.id}
                item={item}
                owned={s.unlocked.includes(item.id)}
                pinned={pinned === item.id}
                canAfford={s.adnWallet >= item.price}
                onBuy={() => game.buyCosmetic(item.id)}
                onPin={() => game.pin(kind, item.id)}
                last={i === items.length - 1}
              />
            ))}
          </Section>
        );
      })}
    </Screen>
  );
}

function Item({
  item,
  owned,
  pinned,
  canAfford,
  onBuy,
  onPin,
  last,
}: {
  item: Cosmetic;
  owned: boolean;
  pinned: boolean;
  canAfford: boolean;
  onBuy: () => void;
  onPin: () => void;
  last: boolean;
}) {
  const name = t(`${item.kind}.${item.id}` as Key);
  return (
    <Row last={last}>
      <View style={styles.itemLeft}>
        {item.kind === 'skin' ? <SkinPreview id={item.id as SkinId} /> : <StrainPreview id={item.id as StrainId} />}
        <Text style={[screenText.label, { flexShrink: 1 }, !owned && { opacity: 0.6 }]}>{name}</Text>
      </View>
      {owned ? (
        <Radio selected={pinned} onPress={onPin} label={t('collection.use') + ' ' + name} />
      ) : (
        <DymoButton
          title={t('collection.price', { n: item.price })}
          size="sm"
          tape="green"
          disabled={!canAfford}
          onPress={onBuy}
        />
      )}
    </Row>
  );
}

// Mini frigo aux couleurs du skin
function SkinPreview({ id }: { id: SkinId }) {
  const k = SKINS[id];
  return (
    <Svg width={40} height={52} viewBox="0 0 40 52">
      <Rect x={0} y={0} width={40} height={52} rx={4} fill={k.backBottom} />
      <Rect x={0} y={0} width={40} height={24} rx={4} fill={k.backTop} />
      <Rect x={0} y={0} width={4} height={52} fill={k.side} />
      <Rect x={36} y={0} width={4} height={52} fill={k.side} />
      <Rect x={14} y={1} width={12} height={3} rx={1} fill={k.bulb} />
      {[16, 30].map((y) => (
        <Rect key={y} x={4} y={y} width={32} height={2.5} fill={k.shelfEdge} opacity={0.8} />
      ))}
      <Rect x={6} y={34} width={28} height={10} rx={3} fill={k.drawer} stroke={k.drawerEdge} strokeWidth={1} />
      <Rect x={0} y={45} width={40} height={7} fill={k.seal} />
    </Svg>
  );
}

// Quelques taches de la souche, sur trois aliments différents
const SAMPLES = ['pain', 'camembert', 'pates'].map((f) => getFood(f).mold);
function StrainPreview({ id }: { id: StrainId }) {
  const dots = [
    [12, 14, 7],
    [27, 11, 5],
    [20, 27, 8],
    [33, 30, 5],
    [10, 37, 5],
    [26, 42, 6],
  ];
  return (
    <Svg width={40} height={52} viewBox="0 0 40 52">
      <Rect x={0} y={0} width={40} height={52} rx={4} fill="#F4EBD3" />
      {dots.map(([x, y, r], i) => {
        const m = STRAINS[id](SAMPLES[i % 3]);
        return (
          <React.Fragment key={i}>
            <Circle cx={x} cy={y} r={r * 1.5} fill={m.light} opacity={0.5} />
            <Circle cx={x} cy={y} r={r} fill={m.base} />
            <Circle cx={x} cy={y} r={r * 0.4} fill={m.dark} opacity={0.6} />
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

function Radio({ selected, onPress, label }: { selected: boolean; onPress: () => void; label: string }) {
  return (
    <Pressable
      onPress={() => {
        fx('button');
        onPress();
      }}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      hitSlop={10}
      style={styles.radio}
    >
      {selected ? <View style={styles.radioDot} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  itemLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  wallet: { fontFamily: F.dots, fontSize: 30, color: C.ink, marginBottom: 6 },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: C.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: C.ink },
});
