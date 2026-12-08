import { EMPTY_STATS, GameState } from './engine';
import { POOL } from './foods';

export const SAVE_KEY = 'fridgefuzz/save/v2';

const KNOWN = new Set(POOL.map((f) => f.id));

// Une sauvegarde absente, illisible, du prototype (v1) ou incohérente donne null :
// le menu ne proposera alors que « Nouvelle partie ».
export function loadSave(raw: string | null): GameState | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw);
    if (s?.version !== 2) return null;
    if (!Array.isArray(s.fridge) || s.fridge.length !== 8) return null;
    if (!s.fridge.every((id: unknown) => typeof id === 'string' && KNOWN.has(id))) return null;
    if (typeof s.spores !== 'number' || typeof s.foods !== 'object') return null;
    // Sauvegardes v2 d'avant les succès
    return { achievements: [], ...s, stats: { ...EMPTY_STATS, ...s.stats } } as GameState;
  } catch {
    return null;
  }
}
