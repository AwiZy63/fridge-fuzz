// Pubs. Pour l'instant, une fausse pub (MockAdOverlay) ; AdMob la remplacera
// (react-native-google-mobile-ads, development build nécessaire).
import { purchases } from './purchases';

export type AdKind = 'interstitial' | 'rewarded';
export type InterstitialReason = 'max_back' | 'new_game';
export type RewardedReason = 'offline_x2' | 'blackout_extend';

/** Affiche une pub ; renvoie true si elle a été vue jusqu'au bout. */
export type Presenter = (kind: AdKind) => Promise<boolean>;

export function createAds(deps: { isAdFree: () => boolean; present: Presenter }) {
  return {
    /** Jamais pendant la toute première partie (runs === 0), jamais avec « Sans pub ». */
    async showInterstitial(_reason: InterstitialReason, runs: number) {
      if (runs === 0 || deps.isAdFree()) return;
      await deps.present('interstitial');
    },
    /** « Sans pub » donne la récompense sans vidéo. */
    async showRewarded(_reason: RewardedReason) {
      if (deps.isAdFree()) return true;
      return deps.present('rewarded');
    },
  };
}

// Instance de l'app : le présentateur est branché par <MockAdOverlay />.
let presenter: Presenter = async () => true;
export const setAdPresenter = (p: Presenter) => {
  presenter = p;
};
export const ads = createAds({ isAdFree: () => purchases.isAdFree(), present: (k) => presenter(k) });
