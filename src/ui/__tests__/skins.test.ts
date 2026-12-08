import { COSMETICS } from '../../game/data';
import { POOL } from '../../game/foods';
import { SKINS, STRAINS, hexToHsl } from '../skins';

const hex = /^#[0-9A-F]{6}$/i;

test('every cosmetic has a look', () => {
  for (const c of COSMETICS) {
    if (c.kind === 'skin') expect(SKINS[c.id as keyof typeof SKINS]).toBeDefined();
    else expect(STRAINS[c.id as keyof typeof STRAINS]).toBeDefined();
  }
});

test('natural strain keeps the food mold colors', () => {
  for (const f of POOL) expect(STRAINS.natural(f.mold)).toEqual(f.mold);
});

test('strains give valid colors for every food', () => {
  for (const id of Object.keys(STRAINS) as (keyof typeof STRAINS)[])
    for (const f of POOL) {
      const m = STRAINS[id](f.mold);
      expect(m.base).toMatch(hex);
      expect(m.light).toMatch(hex);
      expect(m.dark).toMatch(hex);
    }
});

test('neon keeps the hue and saturates', () => {
  const base = '#5E8F86';
  const m = STRAINS.neon({ base, light: '#CFE3DA', dark: '#2F5A55' });
  const [h0, s0] = hexToHsl(base);
  const [h1, s1] = hexToHsl(m.base);
  expect(Math.abs(h1 - h0)).toBeLessThan(3);
  expect(s1).toBeGreaterThan(s0);
});

test('ink is dark', () => {
  for (const f of POOL) expect(hexToHsl(STRAINS.ink(f.mold).base)[2]).toBeLessThan(0.3);
});
