import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { t } from '../i18n';
import { Skin } from './skins';
import { C, F } from './theme';

// Intérieur du frigo vu de face : fond, parois en perspective, ampoule.
export function Backdrop({ lightOn, skin }: { lightOn: boolean; skin: Skin }) {
  return (
    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 200" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id="back" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={skin.backTop} />
          <Stop offset="1" stopColor={skin.backBottom} />
        </LinearGradient>
        <LinearGradient id="sideL" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={skin.side} />
          <Stop offset="1" stopColor={skin.sideShade} />
        </LinearGradient>
        <LinearGradient id="sideR" x1="1" y1="0" x2="0" y2="0">
          <Stop offset="0" stopColor={skin.side} />
          <Stop offset="1" stopColor={skin.sideShade} />
        </LinearGradient>
        <RadialGradient id="glow" cx="50" cy="4" r="70" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={skin.glow} stopOpacity="0.95" />
          <Stop offset="0.5" stopColor={skin.glow} stopOpacity="0.25" />
          <Stop offset="1" stopColor={skin.glow} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect x="0" y="0" width="100" height="200" fill="url(#back)" />
      {/* parois latérales */}
      <Path d="M0 0 L5 6 L5 194 L0 200 Z" fill="url(#sideL)" />
      <Path d="M100 0 L95 6 L95 194 L100 200 Z" fill="url(#sideR)" />
      {/* plafond */}
      <Path d="M0 0 L100 0 L95 6 L5 6 Z" fill={skin.ceiling} />
      {lightOn ? <Rect x="0" y="0" width="100" height="200" fill="url(#glow)" /> : null}
      {/* boîtier de l'ampoule */}
      <Rect x="40" y="1" width="20" height="4" rx="1.2" fill={lightOn ? skin.bulb : '#B9C6C7'} />
      <Rect x="40" y="1" width="20" height="4" rx="1.2" fill="none" stroke="#9FB4B5" strokeWidth="0.3" />
    </Svg>
  );
}

// Clayette en verre, posée sous une rangée d'aliments.
export function GlassShelf({ skin }: { skin: Skin }) {
  return (
    <View style={styles.shelf}>
      <View style={[styles.shelfTop, { backgroundColor: skin.shelfTop }]} />
      <View style={[styles.shelfFront, { backgroundColor: skin.shelfFront, borderBottomColor: skin.shelfEdge }]} />
    </View>
  );
}

// Bac à légumes : plastique dépoli, rainures horizontales.
export function Drawer({ children, skin }: { children: React.ReactNode; skin: Skin }) {
  return (
    <View style={[styles.drawer, { backgroundColor: skin.drawer, borderColor: skin.drawerEdge }]}>
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 100" preserveAspectRatio="none">
        {[18, 30, 42, 54, 66, 78].map((y) => (
          <Rect key={y} x="0" y={y} width="100" height="0.8" fill="#FFFFFF" opacity={0.5} />
        ))}
      </Svg>
      <View style={styles.drawerContent}>{children}</View>
      <View style={[styles.drawerHandle, { borderColor: skin.drawerEdge }]}>
        <Text style={styles.drawerLabel}>{t('drawer.label')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shelf: { height: 12, marginHorizontal: 10 },
  shelfTop: {
    height: 5,
    backgroundColor: 'rgba(255,255,255,0.75)',
    borderTopWidth: 1,
    borderTopColor: '#FFFFFF',
  },
  shelfFront: {
    height: 7,
    backgroundColor: 'rgba(160,196,198,0.55)',
    borderBottomWidth: 1.5,
    borderBottomColor: C.glassEdge,
  },
  drawer: {
    flex: 1.15,
    marginHorizontal: 12,
    marginBottom: 6,
    borderRadius: 14,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    backgroundColor: 'rgba(214,232,230,0.75)',
    borderWidth: 1.5,
    borderColor: '#A6C3C4',
    overflow: 'hidden',
  },
  drawerContent: { flex: 1, flexDirection: 'row', paddingTop: 6 },
  drawerHandle: {
    alignSelf: 'center',
    marginBottom: 6,
    marginTop: 2,
    paddingHorizontal: 18,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderWidth: 1,
    borderColor: '#A6C3C4',
  },
  drawerLabel: { fontFamily: F.ui, fontSize: 11, color: C.inkSoft },
});
