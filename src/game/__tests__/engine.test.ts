import { COSMETICS } from '../data';
import { comboKey } from '../draw';
import * as E from '../engine';

const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

const rich = (s: E.GameState, n: number): E.GameState => ({ ...s, spores: n, runTotal: n });

test('la difficulté monte de 25 % à chaque retour de Max', () => {
  const s = E.newGame(0, seeded(1));
  expect(E.difficulty(s)).toBe(1);
  expect(E.difficulty({ ...s, runs: 1 })).toBe(1.25);
  expect(E.difficulty({ ...s, runs: 2 })).toBe(1.5625);
});

test('le coût de colonisation suit la difficulté', () => {
  const s = E.newGame(0, seeded(1));
  const first = s.fridge[0];
  expect(E.foodCost(s, first)).toBe(10);
  expect(E.foodCost({ ...s, runs: 1 }, first)).toBe(Math.ceil(10 * 1.25));
});

test('le retour de Max ajoute le même ADN aux deux compteurs et change de frigo', () => {
  const s = rich(E.newGame(0, seeded(2)), 1e10);
  const gain = E.adnForRun(s);
  expect(gain).toBeGreaterThan(0);
  const next = E.cleanUp(s, 1000, seeded(3));
  expect(next.adnTotal).toBe(gain);
  expect(next.adnWallet).toBe(gain);
  expect(next.runs).toBe(1);
  expect(comboKey(next.fridge)).not.toBe(comboKey(s.fridge));
  next.fridge.forEach((id, tier) => expect(id).not.toBe(s.fridge[tier]));
  expect(next.history).toEqual([comboKey(s.fridge), comboKey(next.fridge)]);
  expect(next.spores).toBe(10);
});

test('le bonus de production vient de l’ADN total, pas du disponible', () => {
  const s = { ...E.newGame(0, seeded(4)), adnTotal: 10, adnWallet: 0 };
  expect(E.multiplier(s, 0)).toBeCloseTo(2);
});

test('acheter un cosmétique dépense l’ADN disponible seulement', () => {
  const item = COSMETICS.find((c) => c.price > 0)!;
  const s = { ...E.newGame(0, seeded(5)), adnTotal: 100, adnWallet: 100 };
  const after = E.buyCosmetic(s, item.id);
  expect(after.adnWallet).toBe(100 - item.price);
  expect(after.adnTotal).toBe(100);
  expect(after.unlocked).toContain(item.id);
  expect(E.buyCosmetic(after, item.id)).toBe(after); // déjà possédé
  expect(E.buyCosmetic({ ...s, adnWallet: 0 }, item.id).unlocked).not.toContain(item.id); // trop pauvre
});

test('un skin épinglé est gardé à la partie suivante', () => {
  const s = { ...rich(E.newGame(0, seeded(6)), 1e8), unlocked: ['classic', 'vintage', 'natural'], pinnedSkin: 'vintage' as const };
  expect(E.cleanUp(s, 0, seeded(7)).skin).toBe('vintage');
});
