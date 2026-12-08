import { useRouter } from 'expo-router';
import React, { useSyncExternalStore } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { t } from '../i18n';
import { useLanguage } from '../i18n/useLanguage';
import { REMOVE_ADS, REMOVE_ADS_PRICE, purchases } from '../monetization/purchases';
import { DymoButton } from '../ui/Dymo';
import { Row, Screen, Section, screenText } from '../ui/Screen';
import { C, F } from '../ui/theme';

export default function ShopScreen() {
  useLanguage();
  const router = useRouter();
  const adFree = useSyncExternalStore(purchases.subscribe, purchases.isAdFree, purchases.isAdFree);

  return (
    <Screen title={t('shop.title')}>
      <Section title={t('shop.removeAds')}>
        <Row last>
          <View style={{ flex: 1 }}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{t('shop.removeAds').toUpperCase()}</Text>
              <View style={styles.cross} />
            </View>
            <Text style={[screenText.body, { marginTop: 10, marginBottom: 14 }]}>{t('shop.removeAdsText')}</Text>
            {adFree ? (
              <Text style={styles.owned}>{t('shop.owned')}</Text>
            ) : (
              <DymoButton
                title={t('shop.buy', { price: REMOVE_ADS_PRICE })}
                tape="red"
                onPress={() => purchases.buy(REMOVE_ADS)}
              />
            )}
          </View>
        </Row>
      </Section>

      <Section title={t('collection.title')}>
        <Row last>
          <View style={{ flex: 1 }}>
            <Text style={[screenText.body, { marginBottom: 12 }]}>{t('shop.dnaHint')}</Text>
            <DymoButton title={t('shop.toCollection')} tape="green" size="sm" onPress={() => router.push('/collection')} />
          </View>
        </Row>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 2,
    borderColor: C.alarm,
    borderRadius: 3,
    paddingHorizontal: 10,
    paddingVertical: 4,
    transform: [{ rotate: '-3deg' }],
  },
  badgeText: { fontFamily: F.uiBold, fontSize: 14, letterSpacing: 1.5, color: C.alarm },
  cross: { position: 'absolute', left: -4, right: -4, top: '50%', height: 2, backgroundColor: C.alarm },
  owned: { fontFamily: F.uiBold, fontSize: 15, color: '#3F7A5E' },
});
