import { fmtMult, pct, t } from '../i18n';

export type FoodId =
  | 'pain'
  | 'yaourt'
  | 'pates'
  | 'camembert'
  | 'cornichons'
  | 'poulet'
  | 'celeri'
  | 'citron';

export type Food = {
  id: FoodId;
  cost: number; // spores pour coloniser
  prod: number; // spores/s par niveau, une fois la colonisation finie
  growSeconds: number; // temps pour recouvrir l'aliment
  mold: { base: string; light: string; dark: string };
};

// Rangées du frigo, de haut en bas. La dernière est le bac à légumes.
export const SHELVES: FoodId[][] = [
  ['pain', 'yaourt'],
  ['pates', 'camembert'],
  ['cornichons', 'poulet'],
  ['celeri', 'citron'],
];

export const FOODS: Record<FoodId, Food> = {
  pain: {
    id: 'pain',
    cost: 10,
    prod: 0.5,
    growSeconds: 60,
    mold: { base: '#5E8F86', light: '#CFE3DA', dark: '#2F5A55' },
  },
  yaourt: {
    id: 'yaourt',
    cost: 150,
    prod: 2.5,
    growSeconds: 300,
    mold: { base: '#E9E3C9', light: '#FFFDF3', dark: '#A8A07A' },
  },
  pates: {
    id: 'pates',
    cost: 3_000,
    prod: 10,
    growSeconds: 1_200,
    mold: { base: '#E38E6E', light: '#F8D2BF', dark: '#A8553C' },
  },
  camembert: {
    id: 'camembert',
    cost: 60_000,
    prod: 50,
    growSeconds: 3_600,
    mold: { base: '#4E7FA0', light: '#BFD6E4', dark: '#264E69' },
  },
  cornichons: {
    id: 'cornichons',
    cost: 1_500_000,
    prod: 400,
    growSeconds: 10_800,
    mold: { base: '#ECE9DC', light: '#FFFFFF', dark: '#9C987F' },
  },
  poulet: {
    id: 'poulet',
    cost: 40_000_000,
    prod: 3_500,
    growSeconds: 21_600,
    mold: { base: '#7C8E3A', light: '#D3DDA0', dark: '#4A5820' },
  },
  celeri: {
    id: 'celeri',
    cost: 1_200_000_000,
    prod: 40_000,
    growSeconds: 43_200,
    mold: { base: '#3A3E40', light: '#9AA1A3', dark: '#16191A' },
  },
  citron: {
    id: 'citron',
    cost: 40_000_000_000,
    prod: 550_000,
    growSeconds: 86_400,
    mold: { base: '#4F9A82', light: '#C6E6D9', dark: '#245C4A' },
  },
};

export const FOOD_IDS = Object.keys(FOODS) as FoodId[];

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

export const foodName = (id: FoodId) => t(`food.${id}`);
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
