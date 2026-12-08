import { comboKey, drawFridge } from '../draw';
import { foodsByTier, getFood } from '../foods';

// Générateur reproductible
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

test('un aliment par palier, dans l’ordre des paliers', () => {
  const ids = drawFridge([], null, seeded(1));
  expect(ids).toHaveLength(8);
  ids.forEach((id, tier) => expect(getFood(id).tier).toBe(tier));
});

test('aucun palier ne reprend l’aliment de la partie précédente', () => {
  const rand = seeded(2);
  let prev = drawFridge([], null, rand);
  for (let i = 0; i < 50; i++) {
    const next = drawFridge([], prev, rand);
    next.forEach((id, tier) => expect(id).not.toBe(prev[tier]));
    prev = next;
  }
});

test('ne retire jamais une combinaison déjà jouée', () => {
  const rand = seeded(3);
  const history: string[] = [];
  let prev: string[] | null = null;
  for (let i = 0; i < 500; i++) {
    const ids = drawFridge(history, prev, rand);
    expect(history).not.toContain(comboKey(ids));
    history.push(comboKey(ids));
    prev = ids;
  }
});

// Toutes les combinaisons possibles
function allCombos(): string[][] {
  let combos: string[][] = [[]];
  for (let tier = 0; tier < 8; tier++)
    combos = combos.flatMap((c) => foodsByTier(tier).map((f) => [...c, f.id]));
  return combos;
}

test('trouve la dernière combinaison restante', () => {
  const combos = allCombos();
  const last = combos[12345];
  const history = combos.filter((c) => c !== last).map(comboKey);
  expect(comboKey(drawFridge(history, null, seeded(4)))).toBe(comboKey(last));
});

test('renvoie quand même un frigo valide si tout a été joué', () => {
  const history = allCombos().map(comboKey);
  const ids = drawFridge(history, null, seeded(5));
  ids.forEach((id, tier) => expect(getFood(id).tier).toBe(tier));
});
