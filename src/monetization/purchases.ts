// Achats. Version factice qui marche dans Expo Go ; RevenueCat la remplacera.
import AsyncStorage from '@react-native-async-storage/async-storage';

export const REMOVE_ADS = 'remove_ads';
export const REMOVE_ADS_PRICE = '2,99 €'; // affiché tant que le store ne donne pas le prix local
const KEY = 'fridgefuzz/purchases/v1';

let adFree = false;
const listeners = new Set<() => void>();
const set = (v: boolean) => {
  adFree = v;
  listeners.forEach((l) => l());
};

export const purchases = {
  async init() {
    set((await AsyncStorage.getItem(KEY).catch(() => null)) === REMOVE_ADS);
  },
  isAdFree: () => adFree,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  async buy(id: typeof REMOVE_ADS) {
    await AsyncStorage.setItem(KEY, id);
    set(true);
    return true;
  },
  async restore() {
    await purchases.init();
    return adFree;
  },
};
