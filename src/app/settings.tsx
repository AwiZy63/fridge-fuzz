import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { fx } from '../audio/feedback';
import { LANGUAGE_CODES, LanguageCode, t } from '../i18n';
import { useLanguage } from '../i18n/useLanguage';
import { purchases } from '../monetization/purchases';
import { useSettings } from '../settings/SettingsProvider';
import { DymoButton } from '../ui/Dymo';
import { Row, Screen, Section, screenText } from '../ui/Screen';
import { C, F } from '../ui/theme';

const VOLUMES = [0, 0.25, 0.5, 0.75, 1];

export default function SettingsScreen() {
  useLanguage();
  const { settings, update } = useSettings();
  const [restore, setRestore] = useState<string | null>(null);
  const languages: ('auto' | LanguageCode)[] = ['auto', ...LANGUAGE_CODES];

  return (
    <Screen title={t('settings.title')}>
      <Section title={t('settings.language')}>
        <View style={styles.chips}>
          {languages.map((code) => (
            <Chip
              key={code}
              label={code === 'auto' ? t('settings.auto') : t(`lang.${code}`)}
              selected={settings.language === code}
              onPress={() => update({ language: code })}
            />
          ))}
        </View>
      </Section>

      <Section title={t('settings.music')}>
        <View style={styles.chips}>
          {VOLUMES.map((v) => (
            <Chip
              key={v}
              label={v === 0 ? t('settings.off') : t('num.percent', { n: v * 100 })}
              selected={Math.abs(settings.music - v) < 0.01}
              onPress={() => update({ music: v })}
            />
          ))}
        </View>
      </Section>

      <Section title={t('settings.feedback')}>
        <Row>
          <Text style={screenText.label}>{t('settings.sfx')}</Text>
          <Toggle value={settings.sfx} onChange={(sfx) => update({ sfx })} label={t('settings.sfx')} />
        </Row>
        <Row>
          <Text style={screenText.label}>{t('settings.haptics')}</Text>
          <Toggle value={settings.haptics} onChange={(haptics) => update({ haptics })} label={t('settings.haptics')} />
        </Row>
        <Row last>
          <View>
            <Text style={[screenText.label, { opacity: 0.5 }]}>{t('settings.notifications')}</Text>
            <Text style={screenText.value}>{t('settings.soon')}</Text>
          </View>
          <Toggle value={false} onChange={() => {}} label={t('settings.notifications')} disabled />
        </Row>
      </Section>

      <Section title={t('settings.purchases')}>
        <Row last>
          <DymoButton
            title={t('settings.restore')}
            size="sm"
            onPress={async () => setRestore((await purchases.restore()) ? t('settings.restored') : t('settings.nothing'))}
          />
          {restore ? <Text style={[screenText.value, { flexShrink: 1, marginLeft: 10 }]}>{restore}</Text> : null}
        </Row>
      </Section>

      <Section title={t('settings.credits')}>
        <Row last>
          <Text style={screenText.body}>{t('settings.creditsText')}</Text>
        </Row>
      </Section>
    </Screen>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => {
        fx('button');
        onPress();
      }}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      style={[styles.chip, selected && styles.chipOn]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

function Toggle({
  value,
  onChange,
  label,
  disabled,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <Switch
      value={value}
      disabled={disabled}
      accessibilityLabel={label}
      onValueChange={(v) => {
        fx('button');
        onChange(v);
      }}
      trackColor={{ false: '#CBD8D9', true: '#5E8F86' }}
      thumbColor="#FFFFFF"
    />
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: 12 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: '#CBD8D9',
    backgroundColor: '#F7FAFA',
  },
  chipOn: { backgroundColor: C.ink, borderColor: C.ink },
  chipText: { fontFamily: F.ui, fontSize: 14, color: C.ink },
  chipTextOn: { fontFamily: F.uiBold, color: '#FFFFFF' },
});
