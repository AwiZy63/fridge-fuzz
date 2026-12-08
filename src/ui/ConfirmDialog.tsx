import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fx } from '../audio/feedback';
import { LabelButton, Popup } from './Paper';
import { C, F } from './theme';

// Avertissement avant une action qu'on ne peut pas annuler.
export function ConfirmDialog({
  visible,
  title,
  text,
  confirm,
  cancel,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  text: string;
  confirm: string;
  cancel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Popup visible={visible}>
      <View style={styles.card} accessibilityRole="alert">
        <View style={styles.stripe} />
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.text}>{text}</Text>
        <LabelButton tone="alarm" title={confirm} onPress={onConfirm} />
        <Pressable
          onPress={() => {
            fx('button');
            onCancel();
          }}
          accessibilityRole="button"
          style={styles.cancel}
          hitSlop={8}
        >
          <Text style={styles.cancelText}>{cancel}</Text>
        </Pressable>
      </View>
    </Popup>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 310,
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    padding: 20,
    paddingTop: 26,
    overflow: 'hidden',
  },
  stripe: { position: 'absolute', top: 0, left: 0, right: 0, height: 6, backgroundColor: C.alarm },
  title: { fontFamily: F.uiBold, fontSize: 21, color: C.ink, letterSpacing: -0.3 },
  text: { fontFamily: F.ui, fontSize: 15, lineHeight: 21, color: C.inkSoft, marginTop: 8, marginBottom: 20 },
  cancel: { alignSelf: 'center', marginTop: 14, padding: 4 },
  cancelText: { fontFamily: F.uiBold, fontSize: 15, color: C.inkSoft },
});
