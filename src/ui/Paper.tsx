import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { t } from '../i18n';
import { C, F } from './theme';

// Post-it du coloc, écrit au stylo bille.
export function PostIt({
  children,
  tilt = -3,
  style,
  onPress,
  label,
}: {
  children: React.ReactNode;
  tilt?: number;
  style?: ViewStyle;
  onPress?: () => void;
  label?: string;
}) {
  const body = (
    <View style={[styles.postit, { transform: [{ rotate: `${tilt}deg` }] }, style]}>
      <View style={styles.postitTape} />
      {children}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      {body}
    </Pressable>
  );
}

export function Hand({ children, size = 20, style }: { children: React.ReactNode; size?: number; style?: object }) {
  return <Text style={[styles.hand, { fontSize: size, lineHeight: size * 1.05 }, style]}>{children}</Text>;
}

// Bouton en forme d'étiquette imprimée.
export function LabelButton({
  title,
  onPress,
  disabled,
  tone = 'ink',
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: 'ink' | 'alarm';
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.labelBtn,
        tone === 'alarm' && { backgroundColor: C.alarm, borderColor: '#8E1A13' },
        disabled && { opacity: 0.45 },
        pressed && { transform: [{ translateY: 2 }], shadowOffset: { width: 0, height: 0 } },
      ]}
    >
      <Text style={styles.labelBtnText}>{title}</Text>
    </Pressable>
  );
}

// Panneau qui monte depuis le bas : l'intérieur de la porte du frigo.
export function DoorSheet({
  visible,
  onClose,
  title,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel={t('close')} />
      <View style={styles.door}>
        <View style={styles.doorHandle} />
        <View style={styles.doorHeader}>
          <Text style={styles.doorTitle}>{title}</Text>
          <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel={t('close')}>
            <Text style={styles.close}>{t('close')}</Text>
          </Pressable>
        </View>
        {children}
      </View>
    </Modal>
  );
}

// Pop-up centrée, posée sur un fond assombri.
export function Popup({ visible, children }: { visible: boolean; children: React.ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.popupScrim}>{children}</View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  postit: {
    backgroundColor: C.postit,
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 12,
    shadowColor: '#5A4A0A',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 1, height: 4 },
    elevation: 4,
    borderBottomRightRadius: 10,
  },
  postitTape: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 8,
    backgroundColor: C.postitShade,
    opacity: 0.6,
  },
  hand: { fontFamily: F.hand, color: C.pen },
  labelBtn: {
    backgroundColor: C.ink,
    borderRadius: 4,
    paddingVertical: 13,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#0E1A20',
    shadowColor: '#0E1A20',
    shadowOpacity: 0.3,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 3 },
  },
  labelBtnText: { fontFamily: F.uiBold, fontSize: 16, color: '#FFFFFF' },
  scrim: { flex: 1, backgroundColor: 'rgba(12,22,32,0.35)' },
  door: {
    backgroundColor: '#F1F6F5',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 18,
    paddingBottom: 28,
    maxHeight: '80%',
    borderTopWidth: 6,
    borderTopColor: C.seal,
  },
  doorHandle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: C.sealRib,
    marginTop: 8,
  },
  doorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 12,
    marginBottom: 6,
  },
  doorTitle: { fontFamily: F.uiBold, fontSize: 24, color: C.ink, letterSpacing: -0.4 },
  close: { fontFamily: F.ui, fontSize: 15, color: C.inkSoft },
  popupScrim: {
    flex: 1,
    backgroundColor: 'rgba(12,22,32,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
});
