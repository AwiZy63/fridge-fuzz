import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fx } from '../audio/feedback';
import { COSMETICS, Cosmetic } from '../game/data';
import { useGame } from '../game/GameProvider';
import { t } from '../i18n';
import type { Key } from '../i18n/en';
import { useLanguage } from '../i18n/useLanguage';
import { DymoButton } from '../ui/Dymo';
import { Row, Screen, Section, screenText } from '../ui/Screen';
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
      <Text style={[screenText.label, !owned && { opacity: 0.6 }]}>{name}</Text>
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
