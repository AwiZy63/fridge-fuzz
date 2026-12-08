// Réserve d'aliments. Chaque partie tire un aliment par palier (voir draw.ts).
// Le palier fixe l'économie ; l'aliment fixe le dessin, la moisissure et le nom.

export type FoodId = string;

// Zone où la moisissure peut pousser (viewBox 0 0 120 100), et point de départ.
export type MoldArea = { cx: number; cy: number; rx: number; ry: number; seed: [number, number] };
export type MoldColors = { base: string; light: string; dark: string };

export type Food = { id: FoodId; tier: number; mold: MoldColors; moldArea: MoldArea };

// Rentabilité du premier niveau : de 20 s (palier 0) à ~20 h (palier 7).
export const TIERS: { cost: number; prod: number; growSeconds: number }[] = [
  { cost: 10, prod: 0.5, growSeconds: 60 },
  { cost: 150, prod: 2.5, growSeconds: 300 },
  { cost: 3_000, prod: 10, growSeconds: 1_200 },
  { cost: 60_000, prod: 50, growSeconds: 3_600 },
  { cost: 1_500_000, prod: 400, growSeconds: 10_800 },
  { cost: 40_000_000, prod: 3_500, growSeconds: 21_600 },
  { cost: 1_200_000_000, prod: 40_000, growSeconds: 43_200 },
  { cost: 40_000_000_000, prod: 550_000, growSeconds: 86_400 },
];

const M = {
  teal: { base: '#5E8F86', light: '#CFE3DA', dark: '#2F5A55' },
  cream: { base: '#E9E3C9', light: '#FFFDF3', dark: '#A8A07A' },
  pink: { base: '#E38E6E', light: '#F8D2BF', dark: '#A8553C' },
  blue: { base: '#4E7FA0', light: '#BFD6E4', dark: '#264E69' },
  white: { base: '#ECE9DC', light: '#FFFFFF', dark: '#9C987F' },
  olive: { base: '#7C8E3A', light: '#D3DDA0', dark: '#4A5820' },
  black: { base: '#3A3E40', light: '#9AA1A3', dark: '#16191A' },
  mint: { base: '#4F9A82', light: '#C6E6D9', dark: '#245C4A' },
  yellow: { base: '#C9B03E', light: '#F2E7A8', dark: '#7D6B18' },
  violet: { base: '#7E6A9E', light: '#D7CCE6', dark: '#46385E' },
};

const area = (cx: number, cy: number, rx: number, ry: number, sx: number, sy: number): MoldArea => ({
  cx,
  cy,
  rx,
  ry,
  seed: [sx, sy],
});

export const POOL: Food[] = [
  // Palier 0
  { id: 'pain', tier: 0, mold: M.teal, moldArea: area(60, 54, 34, 32, 78, 40) },
  { id: 'croissant', tier: 0, mold: M.teal, moldArea: area(60, 66, 40, 18, 40, 62) },
  { id: 'tomate', tier: 0, mold: M.white, moldArea: area(60, 62, 30, 26, 70, 48) },
  { id: 'banane', tier: 0, mold: M.black, moldArea: area(60, 70, 44, 14, 84, 66) },
  // Palier 1
  { id: 'yaourt', tier: 1, mold: M.cream, moldArea: area(60, 46, 30, 22, 52, 30) },
  { id: 'fraises', tier: 1, mold: M.white, moldArea: area(60, 60, 40, 18, 46, 56) },
  { id: 'oeufs', tier: 1, mold: M.olive, moldArea: area(60, 60, 42, 16, 30, 58) },
  { id: 'lait', tier: 1, mold: M.cream, moldArea: area(60, 30, 22, 14, 60, 22) },
  // Palier 2
  { id: 'pates', tier: 2, mold: M.pink, moldArea: area(60, 64, 40, 20, 36, 58) },
  { id: 'pizza', tier: 2, mold: M.teal, moldArea: area(60, 66, 40, 18, 72, 60) },
  { id: 'soupe', tier: 2, mold: M.olive, moldArea: area(60, 54, 36, 10, 48, 52) },
  { id: 'quiche', tier: 2, mold: M.pink, moldArea: area(60, 62, 42, 16, 40, 60) },
  // Palier 3
  { id: 'camembert', tier: 3, mold: M.blue, moldArea: area(60, 62, 44, 18, 84, 60) },
  { id: 'jambon', tier: 3, mold: M.mint, moldArea: area(60, 62, 40, 20, 40, 56) },
  { id: 'saucisses', tier: 3, mold: M.white, moldArea: area(60, 66, 42, 16, 30, 64) },
  { id: 'tofu', tier: 3, mold: M.yellow, moldArea: area(60, 62, 34, 20, 70, 54) },
  // Palier 4
  { id: 'cornichons', tier: 4, mold: M.white, moldArea: area(60, 52, 28, 34, 60, 28) },
  { id: 'confiture', tier: 4, mold: M.teal, moldArea: area(60, 40, 28, 14, 60, 34) },
  { id: 'moutarde', tier: 4, mold: M.olive, moldArea: area(60, 50, 24, 30, 60, 30) },
  { id: 'olives', tier: 4, mold: M.white, moldArea: area(60, 54, 28, 30, 60, 32) },
  // Palier 5
  { id: 'poulet', tier: 5, mold: M.olive, moldArea: area(60, 62, 42, 24, 44, 52) },
  { id: 'poisson', tier: 5, mold: M.violet, moldArea: area(60, 64, 44, 18, 30, 62) },
  { id: 'gateau', tier: 5, mold: M.blue, moldArea: area(60, 54, 40, 26, 78, 40) },
  { id: 'lasagnes', tier: 5, mold: M.pink, moldArea: area(60, 62, 44, 18, 50, 58) },
  // Palier 6
  { id: 'celeri', tier: 6, mold: M.black, moldArea: area(60, 56, 46, 30, 30, 40) },
  { id: 'poireau', tier: 6, mold: M.black, moldArea: area(60, 60, 48, 18, 96, 46) },
  { id: 'chou', tier: 6, mold: M.violet, moldArea: area(60, 58, 36, 30, 46, 42) },
  { id: 'brocoli', tier: 6, mold: M.yellow, moldArea: area(60, 46, 36, 24, 50, 36) },
  // Palier 7
  { id: 'citron', tier: 7, mold: M.mint, moldArea: area(60, 64, 34, 22, 72, 56) },
  { id: 'avocat', tier: 7, mold: M.black, moldArea: area(60, 62, 34, 26, 60, 50) },
  { id: 'ananas', tier: 7, mold: M.cream, moldArea: area(60, 64, 30, 26, 52, 52) },
  { id: 'pasteque', tier: 7, mold: M.violet, moldArea: area(60, 62, 46, 22, 46, 54) },
];

const BY_ID = new Map(POOL.map((f) => [f.id, f]));

export const getFood = (id: FoodId): Food => {
  const f = BY_ID.get(id);
  if (!f) throw new Error(`Aliment inconnu : ${id}`);
  return f;
};

export const foodsByTier = (tier: number) => POOL.filter((f) => f.tier === tier);
