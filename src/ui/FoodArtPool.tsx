import React from 'react';
import { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { Shadow, ink, stroke, sw } from './foodArtKit';

// 24 aliments de la réserve, dans le style des 8 premiers (FoodArt.tsx).
// Chaque dessin couvre la zone de moisissure déclarée dans game/foods.ts.

const thin = { stroke: ink, strokeWidth: 1.4, strokeLinejoin: 'round' as const };

// ——— Palier 0 ———

function Croissant() {
  return (
    <G>
      <Shadow rx={46} />
      <Path
        d="M14 82 C10 64 30 50 60 50 C90 50 110 64 106 82 C100 92 86 86 78 80 C70 90 50 90 42 80 C34 86 20 92 14 82 Z"
        fill="#D99A4E"
        {...stroke}
      />
      {/* plis de la pâte */}
      <Path d="M42 80 C40 68 44 58 50 52" stroke={ink} strokeWidth={1.6} fill="none" />
      <Path d="M78 80 C80 68 76 58 70 52" stroke={ink} strokeWidth={1.6} fill="none" />
      <Path d="M60 51 L60 84" stroke={ink} strokeWidth={1.6} />
      <Path d="M48 60 C54 56 66 56 72 60" stroke="#F2C98A" strokeWidth={3} strokeLinecap="round" fill="none" />
      <Path d="M22 74 C26 66 32 62 38 60" stroke="#F2C98A" strokeWidth={3} strokeLinecap="round" fill="none" />
    </G>
  );
}

function Tomate() {
  return (
    <G>
      <Shadow rx={34} />
      <Path
        d="M60 36 C86 34 96 52 92 68 C88 86 74 93 60 93 C46 93 32 86 28 68 C24 52 34 34 60 36 Z"
        fill="#D9412E"
        {...stroke}
      />
      <Path d="M42 50 C46 44 52 42 58 42" stroke="#F08A72" strokeWidth={4} strokeLinecap="round" fill="none" />
      {/* pédoncule étoilé */}
      <Path
        d="M60 38 L52 30 L58 34 L60 26 L62 34 L70 30 L64 38 L72 40 L60 41 L48 40 Z"
        fill="#5D8A3A"
        {...thin}
      />
      <Path d="M60 30 L61 22" stroke="#4A6E2C" strokeWidth={2.4} strokeLinecap="round" />
    </G>
  );
}

function Banane() {
  return (
    <G>
      <Shadow rx={48} />
      <Path
        d="M12 66 C20 84 44 90 66 88 C88 86 104 76 108 62 C100 70 84 76 62 76 C40 76 24 72 16 62 Z"
        fill="#EFCF4F"
        {...stroke}
      />
      <Path d="M24 74 C40 82 70 84 96 74" stroke="#C9A62C" strokeWidth={1.6} fill="none" />
      {/* taches de mûrissement */}
      {[
        [40, 80],
        [58, 83],
        [78, 80],
        [90, 75],
      ].map(([x, y], i) => (
        <Ellipse key={i} cx={x} cy={y} rx={2.4} ry={1.4} fill="#7A5A22" opacity={0.7} />
      ))}
      <Path d="M108 62 L113 56" stroke={ink} strokeWidth={4} strokeLinecap="round" />
      <Path d="M12 66 L8 64" stroke="#3A2E1C" strokeWidth={4} strokeLinecap="round" />
    </G>
  );
}

// ——— Palier 1 ———

function Fraises() {
  const berries = [
    [34, 58],
    [52, 52],
    [70, 54],
    [88, 58],
    [44, 66],
    [62, 64],
    [80, 66],
  ];
  return (
    <G>
      <Shadow rx={46} />
      {berries.map(([x, y], i) => (
        <G key={i}>
          <Path
            d={`M${x - 9} ${y - 4} C${x - 9} ${y + 6} ${x - 3} ${y + 12} ${x} ${y + 13} C${x + 3} ${y + 12} ${x + 9} ${y + 6} ${x + 9} ${y - 4} C${x + 5} ${y - 8} ${x - 5} ${y - 8} ${x - 9} ${y - 4} Z`}
            fill="#D83A3A"
            {...thin}
          />
          <Path d={`M${x - 6} ${y - 6} L${x} ${y - 2} L${x + 6} ${y - 6}`} stroke="#4E8A3A" strokeWidth={2.4} fill="none" />
          <Circle cx={x - 3} cy={y + 2} r={0.8} fill="#F6D86B" />
          <Circle cx={x + 3} cy={y + 5} r={0.8} fill="#F6D86B" />
        </G>
      ))}
      {/* barquette */}
      <Path d="M16 66 L104 66 L96 93 L24 93 Z" fill="#7FB3D8" opacity={0.9} {...stroke} />
      {[30, 44, 58, 72, 86].map((x) => (
        <Rect key={x} x={x - 3} y={72} width={6} height={14} rx={2} fill="#FFFFFF" opacity={0.55} />
      ))}
    </G>
  );
}

function Oeufs() {
  return (
    <G>
      <Shadow rx={50} />
      {[22, 42, 62, 82, 100].map((x, i) =>
        i === 4 ? null : (
          <Ellipse key={x} cx={x + 8} cy={58} rx={9} ry={11} fill="#F4E4C8" {...stroke} />
        ),
      )}
      {/* boîte en carton moulé */}
      <Path
        d="M12 66 L108 66 L104 90 C96 94 88 86 80 92 C72 94 66 86 60 92 C54 94 48 86 40 92 C32 94 24 86 16 90 Z"
        fill="#B9AFA0"
        {...stroke}
      />
      {/* un alvéole vide */}
      <Ellipse cx={98} cy={66} rx={8} ry={3} fill="#8E8578" />
      <Path d="M22 74 L98 74" stroke="#A39888" strokeWidth={1.4} />
    </G>
  );
}

function Lait() {
  return (
    <G>
      <Shadow rx={26} />
      <Path d="M38 40 L82 40 L82 93 L38 93 Z" fill="#FFFFFF" {...stroke} />
      <Path d="M38 40 L48 22 L72 22 L82 40 Z" fill="#E9F1F6" {...stroke} />
      <Path d="M48 22 L52 14 L68 14 L72 22 Z" fill="#FFFFFF" {...stroke} />
      <Path d="M60 22 L60 40" stroke={ink} strokeWidth={1.2} />
      {/* bouchon */}
      <Rect x={62} y={26} width={10} height={8} rx={2} fill="#3B7BC0" {...thin} />
      <Rect x={38} y={56} width={44} height={22} fill="#3B7BC0" />
      <Path d="M38 66 C48 60 58 72 82 62" stroke="#FFFFFF" strokeWidth={3} fill="none" />
      <SvgText x={60} y={88} fontSize={7.5} fontFamily="Doto_900Black" fill={ink} textAnchor="middle">
        02/11
      </SvgText>
    </G>
  );
}

// ——— Palier 2 ———

function Pizza() {
  return (
    <G>
      <Ellipse cx={60} cy={88} rx={52} ry={8} fill="#EEF1F2" {...stroke} />
      {/* deux parts */}
      <Path d="M18 82 L58 52 C60 64 62 74 64 84 C48 88 30 88 18 82 Z" fill="#F2C35B" {...stroke} />
      <Path d="M18 82 C30 88 48 88 64 84 L66 90 C46 94 26 92 14 86 Z" fill="#C98A3E" {...stroke} />
      <Path d="M100 80 L62 50 C60 64 60 74 62 84 C76 88 90 86 100 80 Z" fill="#F2C35B" {...stroke} />
      <Path d="M100 80 C90 86 76 88 62 84 L61 90 C78 94 96 90 104 84 Z" fill="#C98A3E" {...stroke} />
      {[
        [40, 74],
        [52, 66],
        [80, 72],
        [72, 62],
        [88, 78],
      ].map(([x, y], i) => (
        <Circle key={i} cx={x} cy={y} r={4} fill="#B8382A" {...thin} />
      ))}
      <Circle cx={30} cy={80} r={2} fill="#3E5A2A" />
      <Circle cx={66} cy={74} r={2} fill="#3E5A2A" />
    </G>
  );
}

function Soupe() {
  return (
    <G>
      <Shadow rx={46} />
      <Path d="M14 54 C14 80 34 93 60 93 C86 93 106 80 106 54 Z" fill="#E9EEF0" {...stroke} />
      <Ellipse cx={60} cy={54} rx={46} ry={10} fill="#E9EEF0" {...stroke} />
      <Ellipse cx={60} cy={55} rx={40} ry={7} fill="#9AAE4C" />
      <Path d="M40 54 C46 52 52 56 58 54" stroke="#C3D27A" strokeWidth={2} fill="none" />
      <Path d="M68 57 C74 55 80 58 84 56" stroke="#C3D27A" strokeWidth={2} fill="none" />
      <Path d="M20 70 C30 82 46 88 60 88" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" fill="none" />
      {/* cuillère oubliée */}
      <Path d="M84 52 L108 26" stroke={ink} strokeWidth={5} strokeLinecap="round" />
      <Path d="M84 52 L108 26" stroke="#C9D3D6" strokeWidth={2.4} strokeLinecap="round" />
    </G>
  );
}

function Quiche() {
  return (
    <G>
      <Shadow rx={50} />
      <Path d="M12 62 L18 88 C40 96 80 96 102 88 L108 62 Z" fill="#E7EBEC" {...stroke} />
      {[24, 36, 48, 60, 72, 84, 96].map((x) => (
        <Path key={x} d={`M${x} 66 L${x + 1} 90`} stroke="#B8C3C6" strokeWidth={1.4} />
      ))}
      <Ellipse cx={60} cy={62} rx={48} ry={13} fill="#D9A659" {...stroke} />
      <Ellipse cx={60} cy={62} rx={40} ry={9.5} fill="#F2D27A" />
      {[
        [44, 60],
        [60, 66],
        [74, 58],
        [52, 56],
        [82, 64],
      ].map(([x, y], i) => (
        <Rect key={i} x={x - 3} y={y - 2} width={6} height={4} rx={1} fill="#C7704A" />
      ))}
      {/* part manquante */}
      <Path d="M60 62 L96 54 A40 9.5 0 0 1 100 64 Z" fill="#C79647" {...thin} />
    </G>
  );
}

// ——— Palier 3 ———

function Jambon() {
  return (
    <G>
      <Shadow rx={46} />
      <Rect x={14} y={50} width={92} height={43} rx={6} fill="#F1F5F6" opacity={0.9} {...stroke} />
      {[0, 1, 2].map((i) => (
        <Path
          key={i}
          d={`M${22 + i * 8} ${86 - i * 6} C${20 + i * 8} ${64 - i * 6} ${46 + i * 8} ${50 - i * 6} ${70 + i * 8} ${56 - i * 6} C${96 + i * 8} ${60 - i * 6} ${96 + i * 8} ${80 - i * 6} ${84 + i * 8} ${86 - i * 6} Z`}
          fill={i === 2 ? '#F2A9A0' : '#E8948A'}
          {...thin}
        />
      ))}
      <Path d="M42 66 C54 58 72 58 86 62" stroke="#FBE2DD" strokeWidth={4} strokeLinecap="round" fill="none" />
      {/* étiquette du paquet */}
      <Rect x={20} y={80} width={34} height={10} rx={1} fill="#FFFFFF" {...thin} />
      <SvgText x={37} y={88} fontSize={7} fontFamily="Doto_900Black" fill={ink} textAnchor="middle">
        09/10
      </SvgText>
    </G>
  );
}

function Saucisses() {
  const rows = [
    [86, 20, 100],
    [74, 24, 96],
    [62, 18, 102],
  ];
  return (
    <G>
      <Shadow rx={48} />
      {rows.map(([y, x1, x2], i) => (
        <G key={i}>
          <Path
            d={`M${x1 + 6} ${y - 7} L${x2 - 6} ${y - 7} C${x2 + 2} ${y - 7} ${x2 + 2} ${y + 7} ${x2 - 6} ${y + 7} L${x1 + 6} ${y + 7} C${x1 - 2} ${y + 7} ${x1 - 2} ${y - 7} ${x1 + 6} ${y - 7} Z`}
            fill={i === 1 ? '#C9765A' : '#D8876A'}
            {...stroke}
          />
          <Path d={`M${x1 + 10} ${y - 3} L${x2 - 14} ${y - 3}`} stroke="#F0B49A" strokeWidth={2.4} strokeLinecap="round" />
          <Path d={`M${x2 - 1} ${y} L${x2 + 4} ${y}`} stroke={ink} strokeWidth={2} strokeLinecap="round" />
        </G>
      ))}
    </G>
  );
}

function Tofu() {
  return (
    <G>
      <Shadow rx={44} />
      {/* barquette et son eau */}
      <Path d="M18 58 L102 58 L96 93 L24 93 Z" fill="#EFF4F5" {...stroke} />
      <Path d="M21 72 L99 72 L96 93 L24 93 Z" fill="#CFE3E8" />
      {/* bloc */}
      <Path d="M30 52 L80 46 L92 54 L92 82 L40 88 L30 80 Z" fill="#F4EEDC" {...stroke} />
      <Path d="M30 52 L42 60 L92 54" stroke={ink} strokeWidth={1.6} fill="none" />
      <Path d="M42 60 L40 88" stroke={ink} strokeWidth={1.6} />
      <Path d="M48 56 L78 52" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
    </G>
  );
}

// ——— Palier 4 ———

function Confiture() {
  return (
    <G>
      <Shadow rx={32} />
      <Path d="M32 40 L88 40 L90 84 C90 90 86 93 80 93 L40 93 C34 93 30 90 30 84 Z" fill="#B33452" {...stroke} />
      <Rect x={34} y={44} width={7} height={40} rx={3.5} fill="#FFFFFF" opacity={0.35} />
      <Rect x={42} y={62} width={36} height={18} rx={1} fill="#F7EFDE" {...thin} />
      <Path d="M46 70 H74 M50 75 H70" stroke={ink} strokeWidth={1.2} />
      {/* goulot ouvert, confiture à l'air */}
      <Rect x={30} y={32} width={60} height={10} rx={3} fill="#E9E3D2" {...stroke} />
      <Ellipse cx={60} cy={34} rx={28} ry={6} fill="#8E1F3A" {...thin} />
      {/* couvercle posé à côté */}
      <Ellipse cx={96} cy={90} rx={16} ry={4} fill="#D2A43C" {...thin} />
    </G>
  );
}

function Moutarde() {
  return (
    <G>
      <Shadow rx={28} />
      <Path d="M38 30 C36 40 36 46 40 52 L40 88 C40 92 44 93 48 93 L72 93 C76 93 80 92 80 88 L80 52 C84 46 84 40 82 30 Z" fill="#E6EEF0" opacity={0.95} {...stroke} />
      <Path d="M41 50 L79 50 L79 88 C79 91 76 92 72 92 L48 92 C44 92 41 91 41 88 Z" fill="#D6B23A" />
      <Rect x={44} y={56} width={32} height={22} rx={2} fill="#2A3B6E" {...thin} />
      <SvgText x={60} y={70} fontSize={8} fontFamily="Doto_900Black" fill="#F2D978" textAnchor="middle">
        FORTE
      </SvgText>
      <Rect x={36} y={20} width={48} height={12} rx={3} fill="#2A3B6E" {...stroke} />
      <Rect x={44} y={34} width={6} height={16} rx={3} fill="#FFFFFF" opacity={0.5} />
    </G>
  );
}

function Olives() {
  const olives = [
    [48, 82],
    [64, 84],
    [76, 76],
    [52, 68],
    [68, 64],
    [56, 50],
    [72, 46],
    [46, 40],
  ];
  return (
    <G>
      <Shadow rx={34} />
      <Rect x={30} y={28} width={60} height={65} rx={10} fill="#E4EBCF" opacity={0.95} {...stroke} />
      {olives.map(([x, y], i) => (
        <G key={i}>
          <Ellipse cx={x} cy={y} rx={7} ry={5.5} fill={i % 3 === 0 ? '#3E3A40' : '#7E8C3A'} {...thin} />
          <Circle cx={x - 3} cy={y} r={1.8} fill={i % 3 === 0 ? '#5A545C' : '#C2493A'} />
        </G>
      ))}
      <Rect x={33} y={30} width={8} height={56} rx={4} fill="#FFFFFF" opacity={0.45} />
      <Rect x={33} y={16} width={54} height={15} rx={3} fill="#3E6B3A" {...stroke} />
      {[40, 48, 56, 64, 72, 80].map((x) => (
        <Path key={x} d={`M${x} 18 L${x} 29`} stroke="#2C4E2A" strokeWidth={1.5} />
      ))}
    </G>
  );
}

// ——— Palier 5 ———

function Poisson() {
  return (
    <G>
      <Ellipse cx={60} cy={88} rx={54} ry={8} fill="#EEF1F2" {...stroke} />
      <Path
        d="M14 66 C28 50 64 46 88 60 L106 48 C102 60 102 72 106 82 L88 72 C64 86 28 82 14 66 Z"
        fill="#9DB3BE"
        {...stroke}
      />
      <Path d="M20 68 C40 76 66 76 86 68" stroke="#E7EEF1" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Circle cx={26} cy={62} r={3.2} fill="#FFFFFF" {...thin} />
      <Circle cx={26} cy={62} r={1.2} fill={ink} />
      <Path d="M38 56 C42 62 42 70 38 76" stroke={ink} strokeWidth={1.6} fill="none" />
      {/* rondelle de citron */}
      <Circle cx={70} cy={58} r={7} fill="#F2DC6A" {...thin} />
      <Path d="M70 51 L70 65 M63 58 L77 58" stroke="#E0C23A" strokeWidth={1.2} />
    </G>
  );
}

function Gateau() {
  return (
    <G>
      <Ellipse cx={60} cy={90} rx={50} ry={6} fill="#EEF1F2" {...stroke} />
      <Path d="M18 46 L18 82 C18 90 102 90 102 82 L102 46 Z" fill="#7B4A2E" {...stroke} />
      <Path d="M18 62 C18 68 102 68 102 62" stroke="#F4DCCB" strokeWidth={4} fill="none" />
      <Ellipse cx={60} cy={46} rx={42} ry={11} fill="#F6E3E8" {...stroke} />
      {/* coulures de glaçage */}
      <Path d="M30 52 C30 60 36 60 36 54 M58 56 C58 64 64 64 64 57 M86 53 C86 59 92 59 92 51" stroke="#F6E3E8" strokeWidth={5} strokeLinecap="round" fill="none" />
      {/* part coupée */}
      <Path d="M60 46 L96 40 L96 76 L60 82 Z" fill="#9A6040" {...thin} />
      <Path d="M60 62 L96 56" stroke="#F4DCCB" strokeWidth={3} />
      <Circle cx={48} cy={42} r={3.4} fill="#C8283A" {...thin} />
      <Circle cx={70} cy={40} r={3.4} fill="#C8283A" {...thin} />
    </G>
  );
}

function Lasagnes() {
  return (
    <G>
      <Shadow rx={52} />
      <Rect x={12} y={50} width={96} height={43} rx={7} fill="#E8DCC8" {...stroke} />
      <Rect x={6} y={56} width={8} height={10} rx={3} fill="#E8DCC8" {...stroke} />
      <Rect x={106} y={56} width={8} height={10} rx={3} fill="#E8DCC8" {...stroke} />
      <Rect x={18} y={54} width={84} height={30} rx={3} fill="#C4502F" />
      {[60, 68, 76].map((y) => (
        <Path key={y} d={`M18 ${y} C34 ${y - 3} 50 ${y + 3} 66 ${y} C82 ${y - 3} 92 ${y + 2} 102 ${y}`} stroke="#F2D07A" strokeWidth={3} fill="none" />
      ))}
      {/* gratiné */}
      <Path d="M18 56 C30 52 42 58 56 54 C70 50 86 58 102 54 L102 58 L18 58 Z" fill="#E9B04A" />
      {[30, 50, 74, 90].map((x) => (
        <Circle key={x} cx={x} cy={56} r={2} fill="#9A5A22" />
      ))}
    </G>
  );
}

// ——— Palier 6 ———

function Poireau() {
  return (
    <G>
      <Shadow rx={52} />
      {/* fût blanc */}
      <Path d="M8 70 C8 62 14 60 22 60 L64 58 L66 74 L22 78 C14 78 8 76 8 70 Z" fill="#F3F2E6" {...stroke} />
      {/* racines */}
      <Path d="M8 66 L2 62 M8 70 L1 70 M8 74 L2 78" stroke={ink} strokeWidth={1.4} strokeLinecap="round" />
      {/* feuilles */}
      <Path d="M62 58 C80 50 96 40 114 36 C104 48 88 60 66 74 Z" fill="#5E8C46" {...stroke} />
      <Path d="M62 62 C82 60 100 62 116 68 C100 72 84 74 66 74 Z" fill="#7BA456" {...stroke} />
      <Path d="M40 60 L64 58 L66 74 L40 76 Z" fill="#C9DDA0" />
      <Path d="M20 64 L60 62" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
    </G>
  );
}

function Chou() {
  return (
    <G>
      <Shadow rx={40} />
      <Path
        d="M60 30 C88 28 100 48 98 66 C96 86 80 93 60 93 C40 93 24 86 22 66 C20 48 32 28 60 30 Z"
        fill="#9CBF7A"
        {...stroke}
      />
      {/* feuilles enveloppantes */}
      <Path d="M26 60 C30 44 42 36 56 36 C46 48 42 66 46 90" stroke={ink} strokeWidth={1.8} fill="none" />
      <Path d="M94 60 C90 44 78 36 64 36 C74 48 78 66 74 90" stroke={ink} strokeWidth={1.8} fill="none" />
      <Path d="M60 38 L60 90" stroke="#D7E8C4" strokeWidth={2.4} />
      <Path d="M60 54 L50 46 M60 66 L48 58 M60 54 L70 46 M60 66 L72 58" stroke="#D7E8C4" strokeWidth={1.6} />
    </G>
  );
}

function Brocoli() {
  const florets = [
    [36, 46, 13],
    [52, 34, 14],
    [70, 34, 14],
    [86, 46, 13],
    [60, 48, 13],
    [44, 56, 10],
    [76, 56, 10],
  ];
  return (
    <G>
      <Shadow rx={30} />
      {/* tige */}
      <Path d="M50 58 L46 90 C52 94 68 94 74 90 L70 58 Z" fill="#A8C77A" {...stroke} />
      <Path d="M56 64 L54 88" stroke="#CFE2AE" strokeWidth={2.4} strokeLinecap="round" />
      {florets.map(([x, y, r], i) => (
        <Circle key={i} cx={x} cy={y} r={r} fill="#4F7F3A" {...stroke} />
      ))}
      {florets.map(([x, y], i) => (
        <G key={`d${i}`}>
          <Circle cx={x - 4} cy={y - 3} r={2} fill="#6E9E52" />
          <Circle cx={x + 3} cy={y + 2} r={2} fill="#6E9E52" />
        </G>
      ))}
    </G>
  );
}

// ——— Palier 7 ———

function Avocat() {
  return (
    <G>
      <Shadow rx={44} />
      {/* deux moitiés */}
      {[
        [40, true],
        [82, false],
      ].map(([x, pit]) => {
        const cx = x as number;
        return (
          <G key={cx}>
            <Path
              d={`M${cx} 36 C${cx + 14} 36 ${cx + 22} 58 ${cx + 22} 72 C${cx + 22} 86 ${cx + 12} 93 ${cx} 93 C${cx - 12} 93 ${cx - 22} 86 ${cx - 22} 72 C${cx - 22} 58 ${cx - 14} 36 ${cx} 36 Z`}
              fill="#2F4A26"
              {...stroke}
            />
            <Path
              d={`M${cx} 41 C${cx + 11} 41 ${cx + 18} 60 ${cx + 18} 72 C${cx + 18} 84 ${cx + 10} 89 ${cx} 89 C${cx - 10} 89 ${cx - 18} 84 ${cx - 18} 72 C${cx - 18} 60 ${cx - 11} 41 ${cx} 41 Z`}
              fill="#DCE59A"
            />
            {pit ? (
              <Circle cx={cx} cy={72} r={9} fill="#8A5A34" {...stroke} />
            ) : (
              <Circle cx={cx} cy={72} r={9} fill="#C9D682" />
            )}
          </G>
        );
      })}
    </G>
  );
}

function Ananas() {
  return (
    <G>
      <Shadow rx={32} />
      {/* couronne */}
      {[
        'M54 42 L26 34 L60 38',
        'M66 42 L94 34 L60 38',
        'M54 40 L30 16 L62 36',
        'M66 40 L90 16 L58 36',
        'M56 40 L46 4 L66 36',
        'M64 40 L76 2 L56 36',
      ].map((d, i) => (
        <Path key={i} d={d + ' Z'} fill={i < 2 ? '#7DB35E' : i < 4 ? '#5E9A48' : '#4A8038'} {...thin} />
      ))}
      <Path
        d="M60 38 C80 38 90 54 90 68 C90 84 78 93 60 93 C42 93 30 84 30 68 C30 54 40 38 60 38 Z"
        fill="#E2A93A"
        {...stroke}
      />
      {/* écailles en losanges */}
      {['M36 52 L78 92', 'M44 42 L90 82', 'M30 66 L58 93', 'M84 52 L42 92', 'M76 42 L30 82', 'M90 66 L62 93'].map((d, i) => (
        <Path key={i} d={d} stroke="#B07A22" strokeWidth={1.4} />
      ))}
    </G>
  );
}

function Pasteque() {
  return (
    <G>
      <Shadow rx={52} />
      {/* demi-lune posée sur la tranche */}
      <Path d="M10 52 L110 52 C110 80 88 93 60 93 C32 93 10 80 10 52 Z" fill="#3E7A3A" {...stroke} />
      <Path d="M15 54 L105 54 C104 77 86 88 60 88 C34 88 16 77 15 54 Z" fill="#F2F5E4" />
      <Path d="M19 54 L101 54 C100 74 84 84 60 84 C36 84 20 74 19 54 Z" fill="#E4505A" />
      <Path d="M10 52 L110 52" {...stroke} />
      {[
        [38, 62],
        [52, 70],
        [68, 70],
        [82, 62],
        [60, 60],
        [44, 76],
        [76, 76],
      ].map(([x, y], i) => (
        <Ellipse key={i} cx={x} cy={y} rx={1.6} ry={2.6} fill="#2A2224" />
      ))}
      <Path d="M24 72 C30 80 40 86 50 88" stroke="#6FAE5E" strokeWidth={2} fill="none" />
    </G>
  );
}

export const FOOD_ART_POOL: Record<string, () => React.ReactElement> = {
  croissant: Croissant,
  tomate: Tomate,
  banane: Banane,
  fraises: Fraises,
  oeufs: Oeufs,
  lait: Lait,
  pizza: Pizza,
  soupe: Soupe,
  quiche: Quiche,
  jambon: Jambon,
  saucisses: Saucisses,
  tofu: Tofu,
  confiture: Confiture,
  moutarde: Moutarde,
  olives: Olives,
  poisson: Poisson,
  gateau: Gateau,
  lasagnes: Lasagnes,
  poireau: Poireau,
  chou: Chou,
  brocoli: Brocoli,
  avocat: Avocat,
  ananas: Ananas,
  pasteque: Pasteque,
};
