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
  name: string;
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
    name: 'Pain de mie',
    cost: 10,
    prod: 1,
    growSeconds: 6,
    mold: { base: '#5E8F86', light: '#CFE3DA', dark: '#2F5A55' },
  },
  yaourt: {
    id: 'yaourt',
    name: 'Yaourt nature',
    cost: 75,
    prod: 6,
    growSeconds: 15,
    mold: { base: '#E9E3C9', light: '#FFFDF3', dark: '#A8A07A' },
  },
  pates: {
    id: 'pates',
    name: 'Reste de pâtes',
    cost: 600,
    prod: 40,
    growSeconds: 30,
    mold: { base: '#E38E6E', light: '#F8D2BF', dark: '#A8553C' },
  },
  camembert: {
    id: 'camembert',
    name: 'Camembert',
    cost: 5000,
    prod: 260,
    growSeconds: 60,
    mold: { base: '#4E7FA0', light: '#BFD6E4', dark: '#264E69' },
  },
  cornichons: {
    id: 'cornichons',
    name: 'Cornichons',
    cost: 40_000,
    prod: 1_800,
    growSeconds: 120,
    mold: { base: '#ECE9DC', light: '#FFFFFF', dark: '#9C987F' },
  },
  poulet: {
    id: 'poulet',
    name: 'Poulet rôti',
    cost: 350_000,
    prod: 13_000,
    growSeconds: 240,
    mold: { base: '#7C8E3A', light: '#D3DDA0', dark: '#4A5820' },
  },
  celeri: {
    id: 'celeri',
    name: 'Céleri oublié',
    cost: 3_000_000,
    prod: 95_000,
    growSeconds: 480,
    mold: { base: '#3A3E40', light: '#9AA1A3', dark: '#16191A' },
  },
  citron: {
    id: 'citron',
    name: 'Citron',
    cost: 25_000_000,
    prod: 700_000,
    growSeconds: 900,
    mold: { base: '#4F9A82', light: '#C6E6D9', dark: '#245C4A' },
  },
};

export const FOOD_IDS = Object.keys(FOODS) as FoodId[];

export type MutationId = 'filaments' | 'croissance' | 'volatiles' | 'propagation';

export type Mutation = {
  id: MutationId;
  name: string;
  effect: (lvl: number) => string;
  baseCost: number;
  costGrowth: number;
  max: number;
};

export const MUTATIONS: Record<MutationId, Mutation> = {
  filaments: {
    id: 'filaments',
    name: 'Filaments épais',
    effect: (l) => `production ×${fmtMult(1.5 ** l)}`,
    baseCost: 400,
    costGrowth: 7,
    max: 20,
  },
  croissance: {
    id: 'croissance',
    name: 'Croissance rapide',
    effect: (l) => `colonisation ${Math.round((1 - 0.75 ** l) * 100)} % plus rapide`,
    baseCost: 150,
    costGrowth: 6,
    max: 6,
  },
  volatiles: {
    id: 'volatiles',
    name: 'Spores volatiles',
    effect: (l) => `chaque tapotement rapporte ${l * 5} % de ta production par seconde`,
    baseCost: 100,
    costGrowth: 5,
    max: 10,
  },
  propagation: {
    id: 'propagation',
    name: 'Propagation',
    effect: (l) =>
      l > 0
        ? 'La moisissure épaissit seule l’aliment le moins cher, toutes les 5 s'
        : 'Épaissit seule l’aliment le moins cher, toutes les 5 s',
    baseCost: 25_000,
    costGrowth: 1,
    max: 1,
  },
};

export const MUTATION_IDS = Object.keys(MUTATIONS) as MutationId[];

// Durée d'une partie avant le retour du coloc. Courte pour tester le prototype.
export const RUN_MS = 20 * 60 * 1000;
export const OFFLINE_CAP_MS = 8 * 60 * 60 * 1000;
export const BLACKOUT_MS = 30 * 1000;
export const BLACKOUT_MULT = 5;
export const ROOMMATE = 'Max';

function fmtMult(n: number) {
  return n >= 100 ? Math.round(n).toString() : n.toFixed(n < 10 ? 2 : 1).replace('.', ',');
}
