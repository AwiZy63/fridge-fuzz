import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ACHIEVEMENTS } from '../game/achievements';
import { ACHIEVEMENT_BONUS } from '../game/engine';
import { useGame } from '../game/GameProvider';
import { fmtMult, t } from '../i18n';
import type { Key } from '../i18n/en';
import { useLanguage } from '../i18n/useLanguage';
import { Row, Screen, Section, screenText } from '../ui/Screen';
import { C, F } from '../ui/theme';

export default function AchievementsScreen() {
  useLanguage();
  const s = useGame().state;
  if (!s) {
    return (
      <Screen title={t('ach.title')}>
        <Text style={screenText.body}>{t('ach.noGame')}</Text>
      </Screen>
    );
  }
  const n = s.achievements.length;
  return (
    <Screen title={t('ach.title')}>
      <Text style={styles.count}>
        {n}/{ACHIEVEMENTS.length}
      </Text>
      <Text style={screenText.body}>{t('ach.summary', { mult: fmtMult(ACHIEVEMENT_BONUS ** n) })}</Text>
      <Section title={t('ach.list')}>
        {ACHIEVEMENTS.map((a, i) => {
          const got = s.achievements.includes(a.id);
          const secret = a.hidden && !got;
          return (
            <Row key={a.id} last={i === ACHIEVEMENTS.length - 1}>
              <View style={[styles.badge, got && styles.badgeOn]}>{got ? <View style={styles.badgeDot} /> : null}</View>
              <View style={{ flex: 1 }}>
                <Text style={[screenText.label, !got && { opacity: 0.55 }]}>
                  {secret ? t('ach.hidden') : t(`ach.${a.id}.name` as Key)}
                </Text>
                <Text style={screenText.value}>{secret ? t('ach.hiddenDesc') : t(`ach.${a.id}.desc` as Key)}</Text>
              </View>
            </Row>
          );
        })}
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  count: { fontFamily: F.dots, fontSize: 34, color: C.ink },
  badge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#CBD8D9',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeOn: { borderColor: '#3F7A5E', backgroundColor: '#CFE3DA' },
  badgeDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#3F7A5E' },
});
