import {
  BALANCE,
  BLACKOUT_EVERY_MS,
  BLACKOUT_MS,
  BLACKOUT_MULT,
  FOODS,
  FOOD_IDS,
  FoodId,
  MUTATIONS,
  MutationId,
  OFFLINE_CAP_MS,
  RUN_MS,
} from './data';

export type FoodState = { lvl: number; growth: number }; // lvl 0 = pas colonisé

export type GameState = {
  spores: number;
  runTotal: number; // spores gagnées pendant la partie en cours
  adn: number;
  foods: Record<FoodId, FoodState>;
  mutations: Record<MutationId, number>;
  runEndsAt: number;
  lastSeen: number;
  blackoutUntil: number;
  nextBlackoutAt: number;
  propagationAcc: number;
  runs: number;
};

export function newRun(now: number, adn = 0, runs = 0): GameState {
  return {
    spores: 10,
    runTotal: 0,
    adn,
    foods: Object.fromEntries(FOOD_IDS.map((id) => [id, { lvl: 0, growth: 0 }])) as Record<
      FoodId,
      FoodState
    >,
    mutations: { filaments: 0, croissance: 0, volatiles: 0, propagation: 0 },
    runEndsAt: now + RUN_MS,
    lastSeen: now,
    blackoutUntil: 0,
    // La toute première coupure arrive vite, pour que le joueur la découvre
    nextBlackoutAt: now + (runs === 0 ? randBetween(10, 20) * 60_000 : randBetween(...BLACKOUT_EVERY_MS)),
    propagationAcc: 0,
    runs,
  };
}

function randBetween(a: number, b: number) {
  return a + Math.random() * (b - a);
}

export const isBlackout = (s: GameState, now: number) => now < s.blackoutUntil;

export function multiplier(s: GameState, now: number) {
  return (
    1.5 ** s.mutations.filaments * (1 + BALANCE.adnBonus * s.adn) * (isBlackout(s, now) ? BLACKOUT_MULT : 1)
  );
}

export function foodRate(s: GameState, id: FoodId, now: number) {
  const f = s.foods[id];
  return FOODS[id].prod * f.lvl * f.growth * multiplier(s, now);
}

export function totalRate(s: GameState, now: number) {
  return FOOD_IDS.reduce((sum, id) => sum + foodRate(s, id, now), 0);
}

export function growSeconds(s: GameState, id: FoodId) {
  return FOODS[id].growSeconds * 0.75 ** s.mutations.croissance;
}

// Coût pour coloniser (lvl 0) ou épaissir (lvl ≥ 1).
export function foodCost(s: GameState, id: FoodId) {
  const lvl = s.foods[id].lvl;
  const base = FOODS[id].cost;
  return Math.ceil(base * BALANCE.foodCostGrowth ** lvl);
}

export function mutationCost(s: GameState, id: MutationId) {
  const m = MUTATIONS[id];
  return Math.ceil(m.baseCost * m.costGrowth ** s.mutations[id]);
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
  let grew = false;
  for (const id of FOOD_IDS) {
    const f = foods[id];
    if (f.lvl > 0 && f.growth < 1) {
      if (!grew) {
        foods = { ...foods };
        grew = true;
      }
      foods[id] = { ...f, growth: Math.min(1, f.growth + dtSec / growSeconds(s, id)) };
    }
  }
  return earn({ ...s, foods }, rate * dtSec);
}

export function tick(s: GameState, dtSec: number, now: number): GameState {
  let next = advance(s, dtSec, now);

  if (now >= next.nextBlackoutAt && !isBlackout(next, now)) {
    next = {
      ...next,
      blackoutUntil: now + BLACKOUT_MS,
      nextBlackoutAt: now + BLACKOUT_MS + randBetween(...BLACKOUT_EVERY_MS),
    };
  }

  if (next.mutations.propagation > 0) {
    const acc = next.propagationAcc + dtSec;
    if (acc >= BALANCE.propagationEvery) {
      next = { ...next, propagationAcc: acc - BALANCE.propagationEvery };
      const target = FOOD_IDS.filter((id) => next.foods[id].lvl > 0).sort(
        (a, b) => foodCost(next, a) - foodCost(next, b),
      )[0];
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
  return {
    state: { ...state, lastSeen: now },
    gained: state.runTotal - s.runTotal,
    elapsed,
  };
}

export function tap(s: GameState, now: number) {
  const gain = 1 + totalRate(s, now) * BALANCE.tapPerLevel * s.mutations.volatiles;
  return { state: earn(s, gain), gain };
}

export function buyFood(s: GameState, id: FoodId): GameState {
  const cost = foodCost(s, id);
  if (s.spores < cost) return s;
  const f = s.foods[id];
  return {
    ...s,
    spores: s.spores - cost,
    foods: { ...s.foods, [id]: { lvl: f.lvl + 1, growth: f.growth } },
  };
}

export function buyMutation(s: GameState, id: MutationId): GameState {
  const cost = mutationCost(s, id);
  if (s.spores < cost || s.mutations[id] >= MUTATIONS[id].max) return s;
  return {
    ...s,
    spores: s.spores - cost,
    mutations: { ...s.mutations, [id]: s.mutations[id] + 1 },
  };
}

export function cleanUp(s: GameState, now: number): GameState {
  return newRun(now, s.adn + adnForRun(s), s.runs + 1);
}
