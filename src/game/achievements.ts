import { COSMETICS, MUTATIONS, MUTATION_IDS } from './data';
import type { GameState } from './engine';

// Succès, façon Cookie Clicker. Chacun donne +1 % de production (voir engine).
// Les succès cachés s'affichent « ??? » tant qu'ils ne sont pas gagnés.
// Nom et description : clés ach.<id>.name / ach.<id>.desc dans i18n.
export type Achievement = { id: string; check: (s: GameState) => boolean; hidden?: boolean };

const colonized = (s: GameState, tier: number) => (s.foods[s.fridge[tier]]?.lvl ?? 0) > 0;
const maxLevel = (s: GameState) => Math.max(...s.fridge.map((id) => s.foods[id]?.lvl ?? 0));
const level = (s: GameState, food: string) => (s.fridge.includes(food) ? s.foods[food].lvl : 0);
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_colony', check: (s) => colonized(s, 0) },
  { id: 'spores_1k', check: (s) => s.runTotal >= 1e3 },
  { id: 'spores_1m', check: (s) => s.runTotal >= 1e6 },
  { id: 'spores_1b', check: (s) => s.runTotal >= 1e9 },
  { id: 'spores_1t', check: (s) => s.runTotal >= 1e12 },
  { id: 'shelves_full', check: (s) => range(6).every((t) => colonized(s, t)) },
  { id: 'drawer', check: (s) => colonized(s, 6) },
  { id: 'full_fridge', check: (s) => range(8).every((t) => colonized(s, t)) },
  { id: 'level_50', check: (s) => maxLevel(s) >= 50 },
  { id: 'level_100', check: (s) => maxLevel(s) >= 100 },
  { id: 'mutations_max', check: (s) => MUTATION_IDS.every((m) => s.mutations[m] >= MUTATIONS[m].max) },
  { id: 'runs_1', check: (s) => s.runs >= 1 },
  { id: 'runs_5', check: (s) => s.runs >= 5 },
  { id: 'runs_10', check: (s) => s.runs >= 10 },
  { id: 'dna_10', check: (s) => s.adnTotal >= 10 },
  { id: 'dna_100', check: (s) => s.adnTotal >= 100 },
  { id: 'dna_1000', check: (s) => s.adnTotal >= 1000 },
  { id: 'blackout_1', check: (s) => s.stats.blackouts >= 1 },
  { id: 'blackout_10', check: (s) => s.stats.blackouts >= 10 },
  { id: 'taps_1000', check: (s) => s.stats.taps >= 1000 },
  { id: 'taps_10000', check: (s) => s.stats.taps >= 10000 },
  { id: 'early_call', check: (s) => s.stats.earlyCalls >= 1 },
  { id: 'collector', check: (s) => COSMETICS.every((c) => s.unlocked.includes(c.id)) },
  { id: 'banana_bread', check: (s) => level(s, 'banane') >= 25, hidden: true },
  { id: 'yogurt', check: (s) => level(s, 'yaourt') >= 30, hidden: true },
  { id: 'lemonade', check: (s) => level(s, 'citron') >= 1, hidden: true },
];

/** Succès gagnés mais pas encore enregistrés dans la partie. */
export function checkAchievements(s: GameState): string[] {
  return ACHIEVEMENTS.filter((a) => !s.achievements.includes(a.id) && a.check(s)).map((a) => a.id);
}
