import * as Haptics from 'expo-haptics';
import { audio, Sfx } from './audio';

let haptics = true;
export const setHapticsEnabled = (on: boolean) => {
  haptics = on;
};

const VIBRATION: Record<Sfx, () => Promise<void>> = {
  tap: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  colonize: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  buy: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
  mutation: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  blackout: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
  maxBack: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
  button: () => Haptics.selectionAsync(),
};

/** Son + vibration, selon les réglages. Ne lève jamais d'erreur. */
export function fx(name: Sfx) {
  audio.play(name);
  if (!haptics) return;
  try {
    VIBRATION[name]().catch(() => {});
  } catch {}
}
