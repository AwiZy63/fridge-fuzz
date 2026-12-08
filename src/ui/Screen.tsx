import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../i18n';
import { DymoButton } from './Dymo';
import { C, F } from './theme';

// Écran secondaire : l'intérieur de la porte, avec son joint en haut.
export function Screen({ title, children }: { title: string; children: React.ReactNode }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <View style={styles.root}>
      <View style={[styles.seal, { paddingTop: insets.top + 10 }]}>
        <DymoButton title={`‹ ${t('back')}`} size="sm" onPress={back} />
      </View>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {children}
      </ScrollView>
    </View>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

export function Row({ children, last }: { children: React.ReactNode; last?: boolean }) {
  return <View style={[styles.row, !last && styles.rowBorder]}>{children}</View>;
}

export const screenText = StyleSheet.create({
  body: { fontFamily: F.ui, fontSize: 14, lineHeight: 20, color: C.inkSoft },
  label: { fontFamily: F.uiBold, fontSize: 16, color: C.ink },
  value: { fontFamily: F.ui, fontSize: 14, color: C.inkSoft },
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F1F6F5' },
  seal: {
    backgroundColor: C.seal,
    borderBottomWidth: 3,
    borderBottomColor: C.sealRib,
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  content: { paddingHorizontal: 18, paddingTop: 18 },
  title: { fontFamily: F.uiBold, fontSize: 32, color: C.ink, letterSpacing: -0.6, marginBottom: 8 },
  section: { marginTop: 18 },
  sectionTitle: {
    fontFamily: F.uiBold,
    fontSize: 12,
    letterSpacing: 1.2,
    color: C.inkSoft,
    textTransform: 'uppercase',
    marginBottom: 6,
    marginLeft: 2,
  },
  card: { backgroundColor: '#FFFFFF', borderRadius: 4, borderWidth: 1, borderColor: '#D4DFE0', paddingHorizontal: 14 },
  row: { paddingVertical: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: '#E3ECEC' },
});
