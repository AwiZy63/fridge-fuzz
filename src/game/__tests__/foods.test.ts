import { en } from '../../i18n/en';
import { POOL, TIERS, foodsByTier } from '../foods';

test('la réserve compte 32 aliments, 4 par palier', () => {
  expect(POOL).toHaveLength(32);
  expect(TIERS).toHaveLength(8);
  for (let tier = 0; tier < 8; tier++) expect(foodsByTier(tier)).toHaveLength(4);
});

test('les identifiants sont uniques', () => {
  expect(new Set(POOL.map((f) => f.id)).size).toBe(32);
});

test('chaque aliment a un nom anglais', () => {
  for (const f of POOL) expect((en as Record<string, string>)[`food.${f.id}`]).toBeTruthy();
});
