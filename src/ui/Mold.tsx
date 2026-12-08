import React, { memo, useMemo } from 'react';
import { Circle, G, Line } from 'react-native-svg';
import type { StrainId } from '../game/data';
import { FoodId, getFood } from '../game/foods';
import { STRAINS } from './skins';

const MAX_BLOBS = 42;

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

type Blob = {
  x: number;
  y: number;
  r: number;
  lobes: { dx: number; dy: number; r: number }[];
  hairs: { a: number; len: number }[];
};

function makeBlobs(id: FoodId): Blob[] {
  const rand = rng(hash(id));
  const area = getFood(id).moldArea;
  const blobs: Blob[] = [];
  for (let i = 0; i < MAX_BLOBS; i++) {
    // point au hasard dans l'ellipse
    const t = rand() * Math.PI * 2;
    const d = Math.sqrt(rand());
    const x = area.cx + Math.cos(t) * area.rx * d;
    const y = area.cy + Math.sin(t) * area.ry * d;
    const r = 2.5 + rand() * 4.5;
    blobs.push({
      x,
      y,
      r,
      lobes: Array.from({ length: 2 + Math.floor(rand() * 3) }, () => ({
        dx: (rand() - 0.5) * r * 1.4,
        dy: (rand() - 0.5) * r * 1.4,
        r: r * (0.5 + rand() * 0.5),
      })),
      hairs: Array.from({ length: 7 + Math.floor(rand() * 6) }, () => ({
        a: rand() * Math.PI * 2,
        len: r * (1.1 + rand() * 0.9),
      })),
    });
  }
  // La contamination part d'un point et s'étend autour
  const [sx, sy] = area.seed;
  blobs.sort((a, b) => Math.hypot(a.x - sx, a.y - sy) - Math.hypot(b.x - sx, b.y - sy));
  return blobs;
}

// Nombre de taches à afficher : entier, pour ne redessiner que quand une tache apparaît
export function moldCount(growth: number, lvl: number) {
  if (lvl === 0) return 0;
  return Math.max(1, Math.round(growth * Math.min(MAX_BLOBS, 8 + lvl * 2)));
}

export const Mold = memo(function Mold({
  id,
  visible,
  growing,
  strain = 'natural',
}: {
  id: FoodId;
  visible: number;
  growing: boolean;
  strain?: StrainId;
}) {
  const blobs = useMemo(() => makeBlobs(id), [id]);
  const { base, light, dark } = useMemo(() => STRAINS[strain](getFood(id).mold), [id, strain]);
  if (visible === 0) return null;
  return (
    <G>
      {blobs.slice(0, visible).map((b, i) => {
        // les dernières taches apparues sont encore petites
        const fresh = i >= visible - 2 && growing ? 0.6 : 1;
        const r = b.r * fresh;
        return (
          <G key={i}>
            <Circle cx={b.x} cy={b.y} r={r * 1.7} fill={light} opacity={0.35} />
            {b.hairs.map((h, j) => (
              <Line
                key={j}
                x1={b.x}
                y1={b.y}
                x2={b.x + Math.cos(h.a) * h.len * fresh * 1.5}
                y2={b.y + Math.sin(h.a) * h.len * fresh * 1.5}
                stroke={light}
                strokeWidth={0.7}
                strokeLinecap="round"
                opacity={0.9}
              />
            ))}
            {b.lobes.map((l, j) => (
              <Circle key={j} cx={b.x + l.dx * fresh} cy={b.y + l.dy * fresh} r={l.r * fresh} fill={base} />
            ))}
            <Circle cx={b.x} cy={b.y} r={r * 0.45} fill={dark} opacity={0.55} />
            {b.hairs.slice(0, 4).map((h, j) => (
              <Circle
                key={`s${j}`}
                cx={b.x + Math.cos(h.a) * h.len * fresh * 1.5}
                cy={b.y + Math.sin(h.a) * h.len * fresh * 1.5}
                r={0.9}
                fill={light}
              />
            ))}
          </G>
        );
      })}
    </G>
  );
});
