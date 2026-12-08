import React from 'react';
import { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { FoodId } from '../game/data';
import { C } from './theme';

// Toutes les illustrations sont dessinées dans un viewBox 0 0 120 100,
// posées sur l'étagère (y ≈ 94).

const ink = C.ink;
const sw = 2.2;
const stroke = { stroke: ink, strokeWidth: sw, strokeLinejoin: 'round' as const };

// Zone où la moisissure peut pousser, et point de départ de la contamination.
export type MoldArea = { cx: number; cy: number; rx: number; ry: number; seed: [number, number] };

export const MOLD_AREAS: Record<FoodId, MoldArea> = {
  pain: { cx: 60, cy: 54, rx: 34, ry: 32, seed: [78, 40] },
  yaourt: { cx: 60, cy: 46, rx: 30, ry: 22, seed: [52, 30] },
  pates: { cx: 60, cy: 64, rx: 40, ry: 20, seed: [36, 58] },
  camembert: { cx: 60, cy: 62, rx: 44, ry: 18, seed: [84, 60] },
  cornichons: { cx: 60, cy: 52, rx: 28, ry: 34, seed: [60, 28] },
  poulet: { cx: 60, cy: 62, rx: 42, ry: 24, seed: [44, 52] },
  celeri: { cx: 60, cy: 56, rx: 46, ry: 30, seed: [30, 40] },
  citron: { cx: 60, cy: 64, rx: 34, ry: 22, seed: [72, 56] },
};

const Shadow = ({ rx = 44 }: { rx?: number }) => (
  <Ellipse cx={60} cy={95} rx={rx} ry={4} fill="#1C3038" opacity={0.14} />
);

function Pain() {
  return (
    <G>
      <Shadow rx={38} />
      <Path
        d="M24 93 L24 48 C14 40 16 18 36 18 C42 8 78 8 84 18 C104 18 106 40 96 48 L96 93 Z"
        fill="#C88746"
        {...stroke}
      />
      <Path
        d="M31 87 L31 46 C23 40 25 25 39 25 C45 16 75 16 81 25 C95 25 97 40 89 46 L89 87 Z"
        fill="#F1D9A4"
      />
      {[
        [44, 40],
        [62, 34],
        [74, 52],
        [50, 62],
        [68, 72],
        [42, 78],
        [80, 70],
      ].map(([x, y], i) => (
        <Ellipse key={i} cx={x} cy={y} rx={2.2} ry={1.4} fill="#DDBE82" />
      ))}
    </G>
  );
}

function Yaourt() {
  return (
    <G>
      <Shadow rx={30} />
      <Path d="M30 30 L90 30 L83 93 L37 93 Z" fill="#FBFBF6" {...stroke} />
      <Path d="M33 50 L87 50 L85 70 L35 70 Z" fill="#8DBBDF" />
      <Path d="M34 58 L86 58" stroke="#FBFBF6" strokeWidth={2} />
      <Path d="M27 30 L93 30 L93 24 L27 24 Z" fill="#E6E9EC" {...stroke} />
      {/* opercule soulevé */}
      <Path d="M70 24 L96 12 L99 18 L76 26 Z" fill="#D5DADF" {...stroke} />
      <SvgText x={60} y={84} fontSize={7.5} fontFamily="Doto_900Black" fill={ink} textAnchor="middle">
        14/10
      </SvgText>
    </G>
  );
}

function Pates() {
  return (
    <G>
      <Shadow rx={48} />
      <Rect x={14} y={46} width={92} height={47} rx={9} fill="#DCEFF0" opacity={0.92} {...stroke} />
      {/* pâtes */}
      <Path
        d="M20 64 C28 54 34 72 42 60 C50 50 56 70 64 58 C72 48 80 70 88 58 C94 50 100 62 100 62 L100 86 L20 86 Z"
        fill="#F0C65A"
      />
      {[
        'M24 76 C32 66 40 84 48 72',
        'M50 80 C58 68 66 86 74 74',
        'M70 70 C78 60 86 78 96 68',
      ].map((d, i) => (
        <Path key={i} d={d} stroke="#D9A73A" strokeWidth={2} fill="none" />
      ))}
      <Ellipse cx={44} cy={70} rx={9} ry={4} fill="#C8432F" opacity={0.85} />
      <Ellipse cx={78} cy={78} rx={7} ry={3} fill="#C8432F" opacity={0.85} />
      <Rect x={10} y={38} width={100} height={12} rx={5} fill="#7CC5B8" {...stroke} />
      <Rect x={44} y={34} width={32} height={6} rx={3} fill="#68B0A3" {...stroke} />
    </G>
  );
}

function Camembert() {
  return (
    <G>
      <Shadow rx={48} />
      <Path d="M14 62 L14 80 A46 14 0 0 0 106 80 L106 62 Z" fill="#D8AE76" {...stroke} />
      <Path d="M14 70 A46 14 0 0 0 106 70" stroke="#B88E58" strokeWidth={1.5} fill="none" />
      <Ellipse cx={60} cy={62} rx={46} ry={14} fill="#F6F0DD" {...stroke} />
      {/* part entamée */}
      <Path d="M60 62 L104 58 A46 14 0 0 1 92 72 Z" fill="#F2D27E" {...stroke} />
      <Ellipse cx={46} cy={60} rx={14} ry={4} fill="#ECE4CB" />
    </G>
  );
}

function Cornichons() {
  return (
    <G>
      <Shadow rx={32} />
      <Rect x={30} y={28} width={60} height={65} rx={12} fill="#E3EDB8" opacity={0.95} {...stroke} />
      {[
        [44, 74, -20],
        [62, 80, 15],
        [76, 66, -10],
        [52, 56, 25],
        [70, 46, -15],
      ].map(([x, y, r], i) => (
        <Ellipse
          key={i}
          cx={x}
          cy={y}
          rx={6}
          ry={13}
          fill="#6E8C3A"
          stroke="#4D6627"
          strokeWidth={1.5}
          rotation={r}
          origin={`${x}, ${y}`}
        />
      ))}
      <Rect x={33} y={30} width={8} height={56} rx={4} fill="#FFFFFF" opacity={0.45} />
      <Rect x={33} y={16} width={54} height={15} rx={3} fill="#C33B2E" {...stroke} />
      {[40, 48, 56, 64, 72, 80].map((x) => (
        <Path key={x} d={`M${x} 18 L${x} 29`} stroke="#9E2A20" strokeWidth={1.5} />
      ))}
    </G>
  );
}

function Poulet() {
  return (
    <G>
      <Ellipse cx={60} cy={90} rx={52} ry={8} fill="#EEF1F2" {...stroke} />
      <Path
        d="M22 74 C16 52 36 36 62 38 C88 38 104 54 98 74 C94 86 30 88 22 74 Z"
        fill="#C97A36"
        {...stroke}
      />
      <Path d="M36 52 C46 44 62 42 74 46" stroke="#E7A15C" strokeWidth={4} strokeLinecap="round" fill="none" />
      {/* cuisses */}
      <Path d="M30 70 C18 62 12 50 18 44" stroke={ink} strokeWidth={sw} fill="none" />
      <Path d="M88 68 C100 60 106 48 100 42" stroke={ink} strokeWidth={sw} fill="none" />
      <Circle cx={17} cy={42} r={4} fill="#F7F1E4" {...stroke} />
      <Circle cx={101} cy={40} r={4} fill="#F7F1E4" {...stroke} />
    </G>
  );
}

function Celeri() {
  const stalks = [
    'M20 90 C40 70 70 52 104 40',
    'M18 82 C38 62 64 44 98 30',
    'M24 94 C48 78 76 64 108 54',
  ];
  return (
    <G>
      <Shadow rx={46} />
      {stalks.map((d, i) => (
        <G key={i}>
          <Path d={d} stroke={ink} strokeWidth={13} strokeLinecap="round" fill="none" />
          <Path d={d} stroke="#B5CF84" strokeWidth={9} strokeLinecap="round" fill="none" />
          <Path d={d} stroke="#D3E3AE" strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.9} />
        </G>
      ))}
      {[
        [104, 34],
        [96, 22],
        [110, 48],
      ].map(([x, y], i) => (
        <Path
          key={i}
          d={`M${x - 6} ${y + 6} C${x - 4} ${y - 8} ${x + 10} ${y - 8} ${x + 8} ${y + 2} C${x + 6} ${y + 8} ${x} ${y + 10} ${x - 6} ${y + 6} Z`}
          fill="#8A9A4E"
          {...stroke}
        />
      ))}
    </G>
  );
}

function Citron() {
  return (
    <G>
      <Shadow rx={36} />
      <Path
        d="M18 64 C18 46 40 38 60 40 C82 40 100 48 102 64 C102 80 80 90 60 88 C40 88 18 82 18 64 Z"
        fill="#EFD24A"
        {...stroke}
      />
      <Path d="M18 64 L10 62" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
      <Path d="M102 64 L110 66" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
      <Path d="M36 52 C46 46 58 45 66 46" stroke="#FAEB9C" strokeWidth={4} strokeLinecap="round" fill="none" />
      {[
        [46, 70],
        [62, 76],
        [80, 66],
        [70, 58],
      ].map(([x, y], i) => (
        <Circle key={i} cx={x} cy={y} r={1} fill="#C9AC2C" />
      ))}
    </G>
  );
}

export const FOOD_ART: Record<FoodId, () => React.ReactElement> = {
  pain: Pain,
  yaourt: Yaourt,
  pates: Pates,
  camembert: Camembert,
  cornichons: Cornichons,
  poulet: Poulet,
  celeri: Celeri,
  citron: Citron,
};
