import { fmtMult, pct, t } from '../i18n';
import type { Key } from '../i18n/en';
import type { FoodId } from './foods';

export type MutationId = 'filaments' | 'croissance' | 'volatiles' | 'propagation';

export type Mutation = {
  id: MutationId;
  effect: (lvl: number) => string;
  baseCost: number;
  costGrowth: number;
  max: number;
};

export const MUTATIONS: Record<MutationId, Mutation> = {
  filaments: {
    id: 'filaments',
    effect: (l) => t('mut.filaments.effect', { mult: fmtMult(1.5 ** l) }),
    baseCost: 5_000,
    costGrowth: 30,
    max: 10,
  },
  croissance: {
    id: 'croissance',
    effect: (l) => t('mut.croissance.effect', { pct: pct(Math.round((1 - 0.75 ** l) * 100)) }),
    baseCost: 2_000,
    costGrowth: 20,
    max: 5,
  },
  volatiles: {
    id: 'volatiles',
    effect: (l) => t('mut.volatiles.effect', { pct: pct(Math.round(l * BALANCE.tapPerLevel * 100)) }),
    baseCost: 500,
    costGrowth: 25,
    max: 5,
  },
  propagation: {
    id: 'propagation',
    effect: () => t('mut.propagation.effect', { s: BALANCE.propagationEvery }),
    baseCost: 1_000_000,
    costGrowth: 1,
    max: 1,
  },
};

export const foodName = (id: FoodId) => t(`food.${id}` as Key);
export const mutationName = (id: MutationId) => t(`mut.${id}.name`);

export const MUTATION_IDS = Object.keys(MUTATIONS) as MutationId[];

// Équilibrage. Tout est en temps réel : un vrai idle se joue en courtes visites
// plusieurs fois par jour. Pour tester plus vite, lancer avec EXPO_PUBLIC_SPEED=60.
const H = 60 * 60 * 1000;
export const RUN_MS = 3 * 24 * H; // Max rentre au bout de 3 jours
export const OFFLINE_CAP_MS = 12 * H; // gains hors ligne plafonnés
export const BLACKOUT_MS = 20 * 60 * 1000;
export const BLACKOUT_MULT = 3;
export const BLACKOUT_EVERY_MS: [number, number] = [8 * H, 16 * H];
export const ROOMMATE = 'Max';

export const BALANCE = {
  foodCostGrowth: 1.15, // chaque niveau d'un aliment coûte 15 % de plus
  tapPerLevel: 0.02, // Spores volatiles : +2 % de la production/s par tapotement et par niveau
  adnPerSporesCube: 1e7, // ADN = racine cubique(spores gagnées / 10 M)
  adnBonus: 0.1, // +10 % de production par ADN
  propagationEvery: 30, // secondes
};

// Cosmétiques, payés en ADN disponible
export type SkinId = 'classic' | 'vintage' | 'camping';
export type StrainId = 'natural' | 'neon' | 'velvet' | 'ink';
export type Cosmetic = { id: SkinId | StrainId; kind: 'skin' | 'strain'; price: number };

export const COSMETICS: Cosmetic[] = [
  { id: 'classic', kind: 'skin', price: 0 },
  { id: 'vintage', kind: 'skin', price: 40 },
  { id: 'camping', kind: 'skin', price: 350 },
  { id: 'natural', kind: 'strain', price: 0 },
  { id: 'neon', kind: 'strain', price: 15 },
  { id: 'velvet', kind: 'strain', price: 120 },
  { id: 'ink', kind: 'strain', price: 900 },
];

export const DIFFICULTY_PER_RUN = 1.25;
