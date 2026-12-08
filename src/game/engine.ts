import {
  BALANCE,
  BLACKOUT_EVERY_MS,
  BLACKOUT_MS,
  BLACKOUT_MULT,
  COSMETICS,
  DIFFICULTY_PER_RUN,
  MUTATIONS,
  MutationId,
  OFFLINE_CAP_MS,
  RUN_MS,
  SkinId,
  StrainId,
} from './data';
import { comboKey, drawFridge } from './draw';
import { FoodId, TIERS, getFood } from './foods';

export type FoodState = { lvl: number; growth: number }; // lvl 0 = pas colonisé
export type Rand = () => number;

export type GameState = {
  version: 2;
  spores: number;
  runTotal: number; // spores gagnées pendant la partie en cours
  adnTotal: number; // bonus de production, ne baisse jamais
  adnWallet: number; // se dépense en cosmétiques
  fridge: FoodId[]; // aliments de la partie, index = palier
  foods: Record<FoodId, FoodState>;
  mutations: Record<MutationId, number>;
  runEndsAt: number;
  lastSeen: number;
  blackoutUntil: number;
  nextBlackoutAt: number;
  propagationAcc: number;
  runs: number;
  history: string[]; // combinaisons déjà jouées
  skin: SkinId;
  strain: StrainId;
  unlocked: string[];
  pinnedSkin: SkinId | null;
  pinnedStrain: StrainId | null;
  // Succès et compteurs : gardés au retour de Max, effacés par une nouvelle partie
  achievements: string[];
  stats: Stats;
};

export type Stats = { taps: number; blackouts: number; earlyCalls: number };
export const EMPTY_STATS: Stats = { taps: 0, blackouts: 0, earlyCalls: 0 };
export const ACHIEVEMENT_BONUS = 1.01; // +1 % de production par succès

const FREE = COSMETICS.filter((c) => c.price === 0).map((c) => c.id);

const randBetween = (rand: Rand, a: number, b: number) => a + rand() * (b - a);
const pickOne = <T,>(rand: Rand, items: T[]) => items[Math.floor(rand() * items.length)];

function owned(s: Pick<GameState, 'unlocked'>, kind: 'skin' | 'strain') {
  return COSMETICS.filter((c) => c.kind === kind && s.unlocked.includes(c.id)).map((c) => c.id);
}

// Champs remis à zéro à chaque partie
function freshRun(now: number, fridge: FoodId[], runs: number, rand: Rand) {
  return {
    spores: 10,
    runTotal: 0,
    fridge,
    foods: Object.fromEntries(fridge.map((id) => [id, { lvl: 0, growth: 0 }])),
    mutations: { filaments: 0, croissance: 0, volatiles: 0, propagation: 0 },
    runEndsAt: now + RUN_MS,
    lastSeen: now,
    blackoutUntil: 0,
    // La toute première coupure arrive vite, pour que le joueur la découvre
    nextBlackoutAt:
      now + (runs === 0 ? randBetween(rand, 10, 20) * 60_000 : randBetween(rand, ...BLACKOUT_EVERY_MS)),
    propagationAcc: 0,
    runs,
  };
}

export function newGame(now: number, rand: Rand = Math.random): GameState {
  const fridge = drawFridge([], null, rand);
  return {
    version: 2,
    ...freshRun(now, fridge, 0, rand),
    adnTotal: 0,
    adnWallet: 0,
    history: [comboKey(fridge)],
    skin: 'classic',
    strain: 'natural',
    unlocked: [...FREE],
    pinnedSkin: null,
    pinnedStrain: null,
    achievements: [],
    stats: { ...EMPTY_STATS },
  };
}

export const difficulty = (s: Pick<GameState, 'runs'>) => DIFFICULTY_PER_RUN ** s.runs;

export const isBlackout = (s: GameState, now: number) => now < s.blackoutUntil;

export function multiplier(s: GameState, now: number) {
  return (
    1.5 ** s.mutations.filaments *
    (1 + BALANCE.adnBonus * s.adnTotal) *
    ACHIEVEMENT_BONUS ** s.achievements.length *
    (isBlackout(s, now) ? BLACKOUT_MULT : 1)
  );
}

const tierOf = (id: FoodId) => TIERS[getFood(id).tier];

export function foodRate(s: GameState, id: FoodId, now: number) {
  const f = s.foods[id];
  return tierOf(id).prod * f.lvl * f.growth * multiplier(s, now);
}

export function totalRate(s: GameState, now: number) {
  return s.fridge.reduce((sum, id) => sum + foodRate(s, id, now), 0);
}

export function growSeconds(s: GameState, id: FoodId) {
  return tierOf(id).growSeconds * 0.75 ** s.mutations.croissance;
}

// Coût pour coloniser (lvl 0) ou épaissir (lvl ≥ 1).
export function foodCost(s: GameState, id: FoodId) {
  return Math.ceil(tierOf(id).cost * BALANCE.foodCostGrowth ** s.foods[id].lvl * difficulty(s));
}

export function mutationCost(s: GameState, id: MutationId) {
  const m = MUTATIONS[id];
  return Math.ceil(m.baseCost * m.costGrowth ** s.mutations[id] * difficulty(s));
}

export function adnForRun(s: GameState) {
  return Math.floor(Math.cbrt(s.runTotal / BALANCE.adnPerSporesCube));
}

function earn(s: GameState, amount: number): GameState {
  return { ...s, spores: s.spores + amount, runTotal: s.runTotal + amount };
}

function advance(s: GameState, dtSec: number, now: number): GameState {
  const rate = totalRate(s, now);
  let foods = s.foods;
  for (const id of s.fridge) {
    const f = foods[id];
    if (f.lvl > 0 && f.growth < 1) {
      if (foods === s.foods) foods = { ...foods };
      foods[id] = { ...f, growth: Math.min(1, f.growth + dtSec / growSeconds(s, id)) };
    }
  }
  return earn({ ...s, foods }, rate * dtSec);
}

export function tick(s: GameState, dtSec: number, now: number, rand: Rand = Math.random): GameState {
  let next = advance(s, dtSec, now);

  if (now >= next.nextBlackoutAt && !isBlackout(next, now)) {
    next = {
      ...next,
      blackoutUntil: now + BLACKOUT_MS,
      nextBlackoutAt: now + BLACKOUT_MS + randBetween(rand, ...BLACKOUT_EVERY_MS),
      stats: { ...next.stats, blackouts: next.stats.blackouts + 1 },
    };
  }

  if (next.mutations.propagation > 0) {
    const acc = next.propagationAcc + dtSec;
    if (acc >= BALANCE.propagationEvery) {
      next = { ...next, propagationAcc: acc - BALANCE.propagationEvery };
      const target = next.fridge
        .filter((id) => next.foods[id].lvl > 0)
        .sort((a, b) => foodCost(next, a) - foodCost(next, b))[0];
      if (target) next = buyFood(next, target);
    } else {
      next = { ...next, propagationAcc: acc };
    }
  }

  return { ...next, lastSeen: now };
}

// Rattrape le temps passé app fermée, par pas de 30 s environ : la moisissure
// pousse, les coupures de courant et la Propagation continuent hors ligne.
export function catchUp(s: GameState, now: number) {
  const until = Math.min(now, s.runEndsAt);
  const elapsed = Math.min(Math.max(0, until - s.lastSeen), OFFLINE_CAP_MS);
  if (elapsed < 5000) return { state: { ...s, lastSeen: now }, gained: 0, elapsed: 0 };
  const steps = Math.min(2000, Math.max(10, Math.ceil(elapsed / 30_000)));
  const dt = elapsed / steps;
  let state = s;
  for (let i = 1; i <= steps; i++) state = tick(state, dt / 1000, s.lastSeen + i * dt);
  return { state: { ...state, lastSeen: now }, gained: state.runTotal - s.runTotal, elapsed };
}

export function tap(s: GameState, now: number) {
  const gain = 1 + totalRate(s, now) * BALANCE.tapPerLevel * s.mutations.volatiles;
  return { state: { ...earn(s, gain), stats: { ...s.stats, taps: s.stats.taps + 1 } }, gain };
}

export function buyFood(s: GameState, id: FoodId): GameState {
  const cost = foodCost(s, id);
  if (s.spores < cost) return s;
  const f = s.foods[id];
  return { ...s, spores: s.spores - cost, foods: { ...s.foods, [id]: { lvl: f.lvl + 1, growth: f.growth } } };
}

export function buyMutation(s: GameState, id: MutationId): GameState {
  const cost = mutationCost(s, id);
  if (s.spores < cost || s.mutations[id] >= MUTATIONS[id].max) return s;
  return { ...s, spores: s.spores - cost, mutations: { ...s.mutations, [id]: s.mutations[id] + 1 } };
}

export function buyCosmetic(s: GameState, id: string): GameState {
  const item = COSMETICS.find((c) => c.id === id);
  if (!item || s.unlocked.includes(id) || s.adnWallet < item.price) return s;
  return { ...s, adnWallet: s.adnWallet - item.price, unlocked: [...s.unlocked, id] };
}

export function pin(s: GameState, kind: 'skin' | 'strain', id: string | null): GameState {
  if (id !== null && !s.unlocked.includes(id)) return s;
  return kind === 'skin'
    ? { ...s, pinnedSkin: id as SkinId | null, skin: (id as SkinId) ?? s.skin }
    : { ...s, pinnedStrain: id as StrainId | null, strain: (id as StrainId) ?? s.strain };
}

// Max rentre : nouvelle partie, nouveau frigo, l'ADN gagné s'ajoute aux deux compteurs.
export function cleanUp(s: GameState, now: number, rand: Rand = Math.random): GameState {
  const gain = adnForRun(s);
  const fridge = drawFridge(s.history, s.fridge, rand);
  return {
    ...s,
    ...freshRun(now, fridge, s.runs + 1, rand),
    adnTotal: s.adnTotal + gain,
    adnWallet: s.adnWallet + gain,
    history: [...s.history, comboKey(fridge)],
    stats: now < s.runEndsAt ? { ...s.stats, earlyCalls: s.stats.earlyCalls + 1 } : s.stats,
    skin: s.pinnedSkin ?? (pickOne(rand, owned(s, 'skin')) as SkinId),
    strain: s.pinnedStrain ?? (pickOne(rand, owned(s, 'strain')) as StrainId),
  };
}

/** Ajoute les succès gagnés (sans doublon). */
export function award(s: GameState, ids: string[]): GameState {
  const fresh = ids.filter((id) => !s.achievements.includes(id));
  return fresh.length ? { ...s, achievements: [...s.achievements, ...fresh] } : s;
}
