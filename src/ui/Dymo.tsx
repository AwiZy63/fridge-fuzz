import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { fx } from '../audio/feedback';
import { C, F } from './theme';

// Étiquette en relief, style étiqueteuse à molette, collée sur la porte du frigo.
export const TAPE = {
  ink: C.ink,
  red: C.alarm,
  blue: '#2D5C9A',
  green: '#2E6B4F',
  black: '#14191C',
} as const;

export function DymoButton({
  title,
  onPress,
  tape = 'ink',
  tilt = 0,
  size = 'md',
  disabled,
  style,
  sub,
}: {
  title: string;
  onPress: () => void;
  tape?: keyof typeof TAPE;
  tilt?: number;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  style?: ViewStyle;
  sub?: string;
}) {
  const fontSize = size === 'lg' ? 22 : size === 'md' ? 17 : 13;
  return (
    <Pressable
      onPress={() => {
        fx('button');
        onPress();
      }}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={sub ? `${title}, ${sub}` : title}
      style={({ pressed }) => [
        styles.tape,
        { backgroundColor: TAPE[tape], transform: [{ rotate: `${tilt}deg` }, { translateY: pressed ? 2 : 0 }] },
        size === 'sm' && styles.tapeSm,
        pressed && styles.pressed,
        disabled && { opacity: 0.4 },
        style,
      ]}
    >
      <View style={styles.notchL} />
      <View>
        <Text style={[styles.text, { fontSize, letterSpacing: fontSize * 0.14 }]}>{title.toUpperCase()}</Text>
        {sub ? <Text style={styles.sub}>{sub}</Text> : null}
      </View>
      <View style={styles.notchR} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tape: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 2,
    shadowColor: '#0E1A20',
    shadowOpacity: 0.28,
    shadowRadius: 1.5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  tapeSm: { paddingVertical: 6, paddingHorizontal: 12 },
  pressed: { shadowOpacity: 0, elevation: 0 },
  text: {
    fontFamily: F.uiBold,
    color: '#F4F6F5',
    textShadowColor: 'rgba(255,255,255,0.35)',
    textShadowOffset: { width: 0, height: -1 },
    textShadowRadius: 0,
  },
  sub: { fontFamily: F.ui, fontSize: 12, color: 'rgba(244,246,245,0.72)', marginTop: 1, letterSpacing: 0.3 },
  // petites encoches des bouts de ruban découpés
  notchL: { position: 'absolute', left: -3, top: '40%', width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(0,0,0,0.08)' },
  notchR: { position: 'absolute', right: -3, top: '40%', width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(0,0,0,0.08)' },
});
