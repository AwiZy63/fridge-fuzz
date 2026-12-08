import type { SkinId, StrainId } from '../game/data';
import type { MoldColors } from '../game/foods';

// Couleurs de l'intérieur du frigo. Un skin par partie (au hasard ou épinglé).
export type Skin = {
  backTop: string;
  backBottom: string;
  side: string; // parois latérales, côté fond
  sideShade: string; // parois latérales, côté porte
  ceiling: string;
  glow: string; // lumière de l'ampoule
  bulb: string;
  shelfTop: string;
  shelfFront: string;
  shelfEdge: string;
  drawer: string;
  drawerEdge: string;
  seal: string; // joint / rebord en bas d'écran
  sealRib: string;
  sealText: string;
};

export const SKINS: Record<SkinId, Skin> = {
  // Frigo moderne, plastique blanc bleuté
  classic: {
    backTop: '#EEF5F2',
    backBottom: '#D2E3E3',
    side: '#A9C2C3',
    sideShade: '#C5D9D9',
    ceiling: '#CFE0DF',
    glow: '#FFF3C4',
    bulb: '#FFFBEA',
    shelfTop: 'rgba(255,255,255,0.75)',
    shelfFront: 'rgba(160,196,198,0.55)',
    shelfEdge: '#8FB0B2',
    drawer: 'rgba(214,232,230,0.75)',
    drawerEdge: '#A6C3C4',
    seal: '#D4DCDD',
    sealRib: '#BCC7C8',
    sealText: '#22323A',
  },
  // Frigo de 1962 : émail crème, grilles chromées, lumière jaune
  vintage: {
    backTop: '#F6EDD6',
    backBottom: '#E4D3AE',
    side: '#C9B285',
    sideShade: '#DECBA2',
    ceiling: '#E9DBB9',
    glow: '#FFDC8A',
    bulb: '#FFF1C8',
    shelfTop: 'rgba(240,242,240,0.9)',
    shelfFront: 'rgba(150,160,164,0.7)',
    shelfEdge: '#7E8A8E',
    drawer: 'rgba(160,205,190,0.55)',
    drawerEdge: '#7FAE9C',
    seal: '#7FAE9C',
    sealRib: '#5F8E7C',
    sealText: '#1E2E28',
  },
  // Glacière de camping : intérieur blanc, coque bleue, lumière froide
  camping: {
    backTop: '#F4F7F9',
    backBottom: '#DDE6EC',
    side: '#2F6FB0',
    sideShade: '#4F8CC6',
    ceiling: '#2F6FB0',
    glow: '#E4F1FF',
    bulb: '#F2F8FF',
    shelfTop: 'rgba(255,255,255,0.9)',
    shelfFront: 'rgba(80,140,200,0.45)',
    shelfEdge: '#2F6FB0',
    drawer: 'rgba(190,220,245,0.7)',
    drawerEdge: '#4F8CC6',
    seal: '#2F6FB0',
    sealRib: '#24588C',
    sealText: '#FFFFFF',
  },
};

// — Conversions de couleurs —
export function hexToHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

export function hslToHex(h: number, s: number, l: number) {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const to = (x: number) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${to(f(0))}${to(f(8))}${to(f(4))}`.toUpperCase();
}

const fromHue = (h: number, s: number, l: [number, number, number]): MoldColors => ({
  base: hslToHex(h, s, l[0]),
  light: hslToHex(h, s, l[1]),
  dark: hslToHex(h, s, l[2]),
});

// Souches : transforment la moisissure propre à chaque aliment.
export const STRAINS: Record<StrainId, (m: MoldColors) => MoldColors> = {
  natural: (m) => m,
  // Même teinte, saturée à fond : moisissure radioactive
  neon: (m) => {
    const [h, s] = hexToHsl(m.base);
    return fromHue(h, Math.max(0.95, s), [0.55, 0.82, 0.32]);
  },
  // Rouge-violet profond, doux comme du velours
  velvet: (m) => {
    const [h] = hexToHsl(m.base);
    return fromHue(320 + (h % 40), 0.42, [0.42, 0.78, 0.24]);
  },
  // Noire, avec des reflets bleus
  ink: (m) => {
    const [h] = hexToHsl(m.base);
    return fromHue(215 + (h % 20), 0.28, [0.18, 0.55, 0.08]);
  },
};
