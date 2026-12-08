import { FoodId, TIERS, foodsByTier } from './foods';

export const comboKey = (ids: FoodId[]) => ids.join('|');

const tierOptions = (previous: FoodId[] | null) =>
  TIERS.map((_, tier) => {
    const all = foodsByTier(tier).map((f) => f.id);
    const fresh = previous ? all.filter((id) => id !== previous[tier]) : all;
    return fresh.length ? fresh : all;
  });

// Parcourt toutes les combinaisons (65 536 au plus) à partir d'un point au hasard.
function firstUnseen(options: FoodId[][], seen: Set<string>, rand: () => number) {
  const total = options.reduce((n, o) => n * o.length, 1);
  const start = Math.floor(rand() * total);
  for (let k = 0; k < total; k++) {
    let idx = (start + k) % total;
    const ids = options.map((o) => {
      const id = o[idx % o.length];
      idx = Math.floor(idx / o.length);
      return id;
    });
    if (!seen.has(comboKey(ids))) return ids;
  }
  return null;
}

/**
 * Tire les 8 aliments d'une partie : un par palier, différent de la partie précédente,
 * et jamais une combinaison déjà jouée. Si tout a été joué, accepte une répétition.
 */
export function drawFridge(history: string[], previous: FoodId[] | null, rand: () => number): FoodId[] {
  const seen = new Set(history);
  const options = tierOptions(previous);
  const pick = (opts: FoodId[][]) => opts.map((o) => o[Math.floor(rand() * o.length)]);

  for (let attempt = 0; attempt < 200; attempt++) {
    const ids = pick(options);
    if (!seen.has(comboKey(ids))) return ids;
  }
  return (
    firstUnseen(options, seen, rand) ?? firstUnseen(tierOptions(null), seen, rand) ?? pick(options)
  );
}
