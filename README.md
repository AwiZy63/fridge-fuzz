# Fridge Fuzz

Jeu idle mobile (Expo / React Native) : tu es une moisissure qui colonise le frigo d'un colocataire parti en vacances.

## Lancer le jeu

```bash
npm install
npx expo start
```

Scanne le QR code avec l'app **Expo Go** (Android) ou l'appareil photo (iPhone). Le téléphone et l'ordinateur doivent être sur le même Wi-Fi ; sinon, lance `npx expo start --tunnel`.

## Structure

- `src/game/data.ts` : aliments, mutations, durées (tout l'équilibrage est ici)
- `src/game/engine.ts` : règles du jeu (production, gains hors ligne, retour du coloc)
- `src/ui/` : illustrations SVG, moisissure procédurale, décor du frigo
- `src/i18n/` : traductions (anglais, français, espagnol, allemand, portugais, italien). `en.ts` est la référence ; une clé absente d'une autre langue retombe sur l'anglais. Pour ajouter une langue, copier `fr.ts` en `xx.ts` et l'ajouter dans `src/i18n/index.ts`.

## Prototype

Une partie dure 20 minutes (`RUN_MS` dans `data.ts`) pour pouvoir tester rapidement. Pas encore d'achats en jeu.
