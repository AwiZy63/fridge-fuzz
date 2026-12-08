import React from 'react';
import { Ellipse } from 'react-native-svg';
import { C } from './theme';

// Règles communes des dessins : viewBox 0 0 120 100, posés sur l'étagère (y ≈ 94),
// trait d'encre 2,2, aplats sans dégradé, ombre portée en ellipse.
export const ink = C.ink;
export const sw = 2.2;
export const stroke = { stroke: ink, strokeWidth: sw, strokeLinejoin: 'round' as const };

export const Shadow = ({ rx = 44, cx = 60 }: { rx?: number; cx?: number }) => (
  <Ellipse cx={cx} cy={95} rx={rx} ry={4} fill="#1C3038" opacity={0.14} />
);
