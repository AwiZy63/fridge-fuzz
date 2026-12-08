// Génère les bruitages du jeu (WAV 16 bits mono). Lancer : node scripts/make-sfx.mjs
// Tout est synthétisé ici : aucun son externe, aucun droit à gérer.
import { writeFileSync } from 'node:fs';

const RATE = 44100;
const PEAK = 0.5; // ≈ -6 dBFS

function wav(samples, rate = RATE) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + samples.length * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(samples.length * 2, 40);
  const max = samples.reduce((m, s) => Math.max(m, Math.abs(s)), 1e-9);
  samples.forEach((s, i) => buf.writeInt16LE(Math.round((s / max) * PEAK * 32767), 44 + i * 2));
  return buf;
}

// Générateur reproductible pour le bruit
let seed = 7;
const noise = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 2147483648) - 1;

function render(seconds, fn, rate = RATE) {
  const out = [];
  let phase = 0;
  for (let i = 0; i < seconds * rate; i++) {
    const t = i / rate;
    const r = fn(t, seconds, (freq) => { phase += (2 * Math.PI * freq) / rate; return phase; });
    out.push(r);
  }
  return out;
}

const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));

// Filtre passe-bas simple
function lowpass(samples, k) {
  let y = 0;
  return samples.map((x) => (y += k * (x - y)));
}

const SFX = {
  // Petit « blop » mou quand on tapote un aliment
  tap: render(0.12, (t, _, ph) => Math.sin(ph(320 - 1400 * t)) * env(t, 0.004, 0.035)),
  // Colonisation : un « splotch » qui gonfle
  colonize: lowpass(render(0.35, (t, _, ph) => (Math.sin(ph(180 + 500 * t)) * 0.7 + noise() * 0.35) * env(t, 0.02, 0.1)), 0.25),
  // Achat : deux notes pincées
  buy: render(0.22, (t) => (t < 0.08 ? Math.sin(2 * Math.PI * 660 * t) : Math.sin(2 * Math.PI * 990 * t)) * env(t % 0.08, 0.003, 0.05)),
  // Mutation : trois bulles qui montent
  mutation: render(0.45, (t) => {
    const n = Math.min(2, Math.floor(t / 0.13));
    const f = [420, 560, 750][n] * (1 + 0.03 * Math.sin(2 * Math.PI * 30 * t));
    return Math.sin(2 * Math.PI * f * t) * env(t - n * 0.13, 0.005, 0.06);
  }),
  // Coupure de courant : le compresseur qui s'arrête
  blackout: lowpass(render(0.6, (t, d, ph) => {
    const f = 120 * Math.exp(-4 * t) + 30;
    const saw = ((ph(f) / (2 * Math.PI)) % 1) * 2 - 1;
    return saw * (1 - t / d) * (t < 0.01 ? t / 0.01 : 1);
  }), 0.08),
  // Max rentre : clé dans la serrure puis « ding-dong »
  maxBack: render(0.55, (t) => {
    if (t < 0.06) return noise() * env(t, 0.002, 0.015) * 0.6;
    const u = t - 0.06;
    const f = u < 0.22 ? 784 : 622;
    return (Math.sin(2 * Math.PI * f * u) + 0.3 * Math.sin(2 * Math.PI * 2 * f * u)) * env(u % 0.22, 0.004, 0.12);
  }),
  // Bouton : petit clic sec
  button: render(0.03, (t) => Math.sin(2 * Math.PI * 1500 * t) * env(t, 0.001, 0.006)),
};

for (const [name, samples] of Object.entries(SFX)) {
  writeFileSync(new URL(`../assets/sfx/${name}.wav`, import.meta.url), wav(samples));
}

// Musique provisoire (en attendant la boucle Suno) : bourdonnement de frigo et nappe douce,
// La mineur, Fa, Do, Sol à 80 BPM, 12 s qui bouclent.
const MRATE = 22050;
const beat = 60 / 80;
const chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [130.8, 196, 261.6], [196, 246.9, 293.7]];
const music = render(12, (t) => {
  const bar = Math.floor(t / (beat * 4)) % 4;
  const inBar = t % (beat * 4);
  const pad = chords[bar].reduce((s, f) => s + Math.sin(2 * Math.PI * f * t) * 0.25 + Math.sin(2 * Math.PI * f * 2 * t) * 0.05, 0);
  const swell = 0.6 + 0.4 * Math.sin((Math.PI * inBar) / (beat * 4));
  const hum = Math.sin(2 * Math.PI * 60 * t) * 0.12 + Math.sin(2 * Math.PI * 120 * t) * 0.05;
  const step = Math.floor(t / (beat / 2)) % 8;
  const pluckF = chords[bar][[0, 1, 2, 1, 2, 0, 1, 2][step]] * 2;
  const pluck = Math.sin(2 * Math.PI * pluckF * t) * env(t % (beat / 2), 0.005, 0.12) * 0.35;
  return pad * swell * 0.5 + hum + pluck;
}, MRATE);
writeFileSync(new URL('../assets/music/loop.wav', import.meta.url), wav(music, MRATE));
console.log('Bruitages et musique provisoire générés.');
