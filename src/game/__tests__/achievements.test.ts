import { ACHIEVEMENTS, checkAchievements } from '../achievements';
import * as E from '../engine';
import { loadSave } from '../save';

const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

const fresh = () => E.newGame(0, seeded(4));

test('there are about two dozen achievements with unique ids', () => {
  expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(24);
  expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
});

test('a new game starts with no achievement and empty stats', () => {
  const s = fresh();
  expect(s.achievements).toEqual([]);
  expect(s.stats).toEqual({ taps: 0, blackouts: 0, earlyCalls: 0 });
  expect(checkAchievements(s)).toEqual([]);
});

test('an achievement is returned once, never twice', () => {
  let s = fresh();
  s = E.buyFood(s, s.fridge[0]);
  const got = checkAchievements(s);
  expect(got).toContain('first_colony');
  s = E.award(s, got);
  expect(checkAchievements(s)).not.toContain('first_colony');
  expect(E.award(s, got).achievements).toEqual(s.achievements);
});

test('each achievement gives +1 % production, multiplicatively', () => {
  const s = fresh();
  const base = E.multiplier(s, 0);
  expect(E.multiplier({ ...s, achievements: ['a', 'b'] }, 0)).toBeCloseTo(base * 1.01 ** 2);
});

test('taps, blackouts and early calls are counted', () => {
  let s = fresh();
  s = E.tap(s, 0).state;
  expect(s.stats.taps).toBe(1);
  s = E.tick({ ...s, nextBlackoutAt: 10 }, 1, 20);
  expect(s.stats.blackouts).toBe(1);
  s = E.cleanUp(s, 1000, seeded(5));
  expect(s.stats.earlyCalls).toBe(1);
});

test('achievements and stats survive Max coming back, and are wiped by a new game', () => {
  let s = E.award({ ...fresh(), stats: { taps: 50, blackouts: 2, earlyCalls: 0 } }, ['first_colony']);
  s = E.cleanUp(s, s.runEndsAt, seeded(6));
  expect(s.achievements).toEqual(['first_colony']);
  expect(s.stats.taps).toBe(50);
  expect(s.stats.earlyCalls).toBe(0);
  expect(E.newGame(0).achievements).toEqual([]);
});

test('an older v2 save without achievements loads with empty ones', () => {
  const { achievements, stats, ...old } = fresh();
  const s = loadSave(JSON.stringify(old));
  expect(s?.achievements).toEqual([]);
  expect(s?.stats).toEqual({ taps: 0, blackouts: 0, earlyCalls: 0 });
});
