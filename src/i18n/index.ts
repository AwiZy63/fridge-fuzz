import { getLocales } from 'expo-localization';
import { en, Key } from './en';
import { de } from './de';
import { es } from './es';
import { fr } from './fr';
import { it } from './it';
import { pt } from './pt';

// Pour ajouter une langue : créer xx.ts sur le modèle de fr.ts et l'ajouter ici.
// Les clés non traduites retombent sur l'anglais.
const LANGUAGES: Record<string, Partial<Record<Key, string>>> = { en, fr, es, de, pt, it };

function detectLanguage(): string {
  try {
    for (const locale of getLocales()) {
      const code = locale.languageCode?.toLowerCase();
      if (code && LANGUAGES[code]) return code;
    }
  } catch {}
  return 'en';
}

export type LanguageCode = 'en' | 'fr' | 'es' | 'de' | 'pt' | 'it';
export const LANGUAGE_CODES: LanguageCode[] = ['en', 'fr', 'es', 'de', 'pt', 'it'];

let lang = detectLanguage();
let dict = LANGUAGES[lang];
const listeners = new Set<() => void>();

export const getLanguage = () => lang;

/** 'auto' suit la langue du téléphone. Prévient les écrans abonnés (useLanguage). */
export function setLanguage(code: LanguageCode | 'auto') {
  lang = code === 'auto' ? detectLanguage() : code;
  dict = LANGUAGES[lang];
  listeners.forEach((l) => l());
}

export function onLanguageChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function t(key: Key, vars?: Record<string, string | number>): string {
  let s = dict[key] ?? en[key];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}

const dec = (n: number, digits: number) => n.toFixed(digits).replace('.', t('num.decimal'));

export function fmt(n: number) {
  if (n < 1000) return Math.floor(n).toString();
  const units = t('num.units').split(',');
  const unitSpace = t('num.unitSpace');
  let i = 0;
  while (n >= 1000 && i < units.length - 1) {
    n /= 1000;
    i++;
  }
  return (n >= 100 ? Math.floor(n).toString() : dec(n, 1)) + unitSpace + units[i];
}

export function fmtRate(n: number) {
  return n < 10 ? dec(n, 1) : fmt(n);
}

export function fmtMult(n: number) {
  return n >= 100 ? Math.round(n).toString() : dec(n, n < 10 ? 2 : 1);
}

export const pct = (n: number) => t('num.percent', { n });

export function fmtDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (x: number) => x.toString().padStart(2, '0');
  if (d > 0) return t('time.d', { d, h });
  if (h > 0) return t('time.h', { h, m: pad(m) });
  if (m > 0) return t('time.min', { m, s: pad(s) });
  return t('time.s', { s });
}
