# Fridge Fuzz v2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the prototype into a publishable game: loading screen, menus, random fridges, rising difficulty, cosmetics, sound, ads/shop (mocked), new fridge looks.

**Architecture:** Pure game logic in `src/game/` (no React, no Expo imports except via i18n), covered by Jest. A `GameProvider` context owns state, persistence and the tick loop; Expo Router screens in `src/app/` read it. Ads, purchases and audio sit behind small service modules so real SDKs can replace the mocks later.

**Tech Stack:** Expo SDK 58, expo-router, expo-audio, expo-haptics, react-native-svg, AsyncStorage, jest-expo.

**Spec:** `docs/superpowers/specs/2026-12-08-fridge-fuzz-v2-design.md`

## Global Constraints

- Runs in Expo Go: no native module outside the Expo SDK.
- Every visible string goes through `t()` in `src/i18n`, keys added to `en.ts` and translated in fr, es, de, pt, it.
- Ads: never at app launch, never during play, never during the very first run (`runs === 0`).
- "Remove ads": 2,99 € non-consumable, id `remove_ads`.
- Difficulty: costs × `1.25 ^ runs`.
- Pool: 32 foods, 8 tiers × 4; one food per tier per run; never a combination already played; each tier's food differs from the previous run.
- DNA: `adnTotal` (production bonus, never decreases) and `adnWallet` (spent on cosmetics).
- Music: Suno loop (prototype, non-commercial free plan). SFX synthesized by `scripts/make-sfx.mjs`.
- Visual identity: fridge interior, labels, post-its, dot-matrix numbers; no generic cards.

## Review Focus

1. Old prototype save (`fridgefuzz/save/v1`) present at launch → ignored, menu offers New game only.
2. All 65 536 combinations exhausted (theoretical) → draw still returns a combination (allow repeats rather than loop forever).
3. App backgrounded during an ad or during Max's return popup → on resume, no double run reset, no double DNA.
4. Language changed in settings → whole UI switches immediately, including number formats.
5. "New game" confirmed while a save exists → DNA and cosmetics are wiped too (spec says "avec ton ADN"), no leftover run history.

---

### Task 1: Food pool and tiers

**Files:** Create `src/game/foods.ts`; modify `src/game/data.ts` (remove `FOODS`, `SHELVES`, `FoodId` union); test `src/game/__tests__/foods.test.ts`.

**Interfaces — Produces:**
- `type FoodId = string`
- `type Food = { id: FoodId; tier: 0..7; mold: {base,light,dark}; moldArea: MoldArea }`
- `TIERS: { cost: number; prod: number; growSeconds: number }[]` (8 entries = current prototype values by rank)
- `POOL: Food[]` (32 entries, 4 per tier)
- `foodsByTier(tier: number): Food[]`

- [ ] Test: `POOL.length === 32`, each tier has exactly 4 foods, ids unique, every id has an `en` name key `food.<id>`.
- [ ] Implement; move `MoldArea` type and per-food areas from `FoodArt.tsx` into the pool entries.
- [ ] Run `npx jest foods` → PASS. Commit.

### Task 2: Run draw without repeats

**Files:** Create `src/game/draw.ts`; test `src/game/__tests__/draw.test.ts`.

**Interfaces — Produces:** `drawFridge(history: string[], previous: FoodId[] | null, rand: () => number): FoodId[]` (8 ids, index = tier); `comboKey(ids: FoodId[]): string`.

- [ ] Tests: returns one food per tier in tier order; with `previous` set, no tier repeats its previous food; never returns a key in `history` (run 500 draws feeding history); with a history containing every combination except one, returns that one; with every combination in history, still returns a valid combo (Review Focus 2).
- [ ] Implement: random draw respecting `previous`, retry up to 200 times to avoid history, then fall back to any valid draw.
- [ ] PASS. Commit.

### Task 3: Engine v2 (state, difficulty, DNA counters, skins)

**Files:** Modify `src/game/engine.ts`, `src/game/data.ts`; test `src/game/__tests__/engine.test.ts`.

**Interfaces — Produces:**
- `GameState` gains `fridge: FoodId[]`, `foods: Record<FoodId, FoodState>` (only drawn ids), `adnTotal`, `adnWallet` (replaces `adn`), `history: string[]`, `skin: SkinId`, `strain: StrainId`, `unlocked: string[]`, `pinnedSkin: SkinId | null`, `pinnedStrain: StrainId | null`, `version: 2`.
- `newGame(now, rand): GameState` (runs 0, everything empty, skin/strain defaults unlocked)
- `difficulty(s): number` = `1.25 ** s.runs`
- `foodCost`, `mutationCost` multiply by `difficulty(s)`
- `cleanUp(s, now, rand)` → next run: `adnTotal += adnForRun`, `adnWallet += adnForRun`, new `fridge` via `drawFridge(history, s.fridge)`, history appended, skin = pinned or random among unlocked, runs + 1.
- `buyCosmetic(s, id): GameState`, `COSMETICS` list with `{ id, kind: 'skin' | 'strain', price }` in `data.ts`.

- [ ] Tests: `difficulty` 1, 1.25, 1.5625 for runs 0,1,2; `foodCost` of tier-0 food at lvl 0 run 1 = `ceil(10 * 1.25)`; `cleanUp` adds the same DNA to both counters; `buyCosmetic` lowers `adnWallet`, not `adnTotal`, refuses when too poor or already owned; `multiplier` uses `adnTotal`; `cleanUp` never yields a fridge equal to the previous one.
- [ ] Update `catchUp`, `tick`, `tap`, `buy*` to iterate `s.fridge`. Remove `newRun`.
- [ ] Update `scripts/sim` (scratch) to the new API; verify each run reaches at least one more tier than the previous over 4 runs; adjust `adnPerSporesCube` if not.
- [ ] PASS. Commit.

### Task 4: Persistence and GameProvider

**Files:** Create `src/game/GameProvider.tsx` (replaces `useGame.ts`), `src/game/save.ts`; test `src/game/__tests__/save.test.ts`.

**Interfaces — Produces:**
- `loadSave(raw: string | null): GameState | null` (null for missing, unparsable or `version !== 2` → Review Focus 1)
- `useGame()` → `{ state, now, absence, hasSave, startNewGame(), buyFood, buyMutation, tap, callMax(), finishRun(), buyCosmetic, pin(kind,id|null), dismissAbsence }`
- `finishRun()` is idempotent per run (guard on `runs` value captured when the popup opened → Review Focus 3).
- `startNewGame()` wipes everything (Review Focus 5).

- [ ] Tests for `loadSave`: null, garbage, v1 object, valid v2.
- [ ] Implement provider with the existing tick/save/AppState logic and `SPEED`.
- [ ] PASS. Commit.

### Task 5: Settings store and language switch

**Files:** Create `src/settings/SettingsProvider.tsx`; modify `src/i18n/index.ts`.

**Interfaces — Produces:**
- `Settings = { language: 'auto' | 'en'|'fr'|'es'|'de'|'pt'|'it'; music: number (0..1); sfx: boolean; haptics: boolean }`, stored at `fridgefuzz/settings/v1`.
- `useSettings()` → `{ settings, update(partial) }`
- i18n: `setLanguage(code | 'auto')`; `t`, `fmt*` read the current dictionary at call time; `useLanguage()` hook re-renders on change (Review Focus 4).

- [ ] Jest: `setLanguage('de')` then `fmt(1500) === '1,5k'`; `setLanguage('auto')` with stub locale `fr` → `t('close') === 'Fermer'`.
- [ ] Implement. PASS. Commit.

### Task 6: Ads and purchases services (mock)

**Files:** Create `src/monetization/ads.ts`, `src/monetization/purchases.ts`, `src/monetization/MockAdOverlay.tsx`.

**Interfaces — Produces:**
- `purchases.isAdFree(): boolean`, `purchases.buy('remove_ads'): Promise<boolean>`, `purchases.restore(): Promise<boolean>` (mock persists in AsyncStorage `fridgefuzz/purchases/v1`).
- `ads.showInterstitial(reason: 'max_back' | 'new_game'): Promise<void>` — resolves immediately when ad-free or `runs === 0`.
- `ads.showRewarded(reason: 'offline_x2' | 'blackout_extend'): Promise<boolean>` — ad-free returns true without showing.
- Mock overlay: full-screen "Pub de test" with 3 s countdown.

- [ ] Jest for the gating rules (ad-free, first run) with the overlay injected as a stub.
- [ ] PASS. Commit.

### Task 7: Sound

**Files:** Create `scripts/make-sfx.mjs`, `assets/sfx/*.wav`, `assets/music/loop.mp3` (Suno), `src/audio/audio.ts`.

**Interfaces — Produces:** `audio.preload(): Promise<void>`, `audio.play(name: Sfx)`, `audio.setMusicVolume(v)`, `audio.setSfxEnabled(b)`, `audio.pause()/resume()`; `type Sfx = 'tap'|'colonize'|'buy'|'mutation'|'blackout'|'maxBack'|'button'`.

- [ ] Script writes 16-bit mono 44.1 kHz WAVs, each < 0.6 s, peak ≤ −6 dBFS; run it and commit the files.
- [ ] Generate a calm lo-fi loop with Suno (instrumental, ~2 min), download to `assets/music/loop.mp3`.
- [ ] Implement with `expo-audio` (`createAudioPlayer`), music looped, paused on background.
- [ ] Manual check in web build: no console error, files load. Commit.

### Task 8: Screens and navigation

**Files:** Create `src/app/_layout.tsx`, `src/app/index.tsx` (menu), `src/app/game.tsx`, `src/app/settings.tsx`, `src/app/shop.tsx`, `src/app/collection.tsx`, `src/ui/LoadingScreen.tsx`, `src/ui/ConfirmDialog.tsx`; move the game UI from `App.tsx` into `src/ui/GameScreen.tsx`; delete `App.tsx`, `index.ts`; set `"main": "expo-router/entry"`.

- [ ] `_layout`: show `LoadingScreen` (logo, mold-filling bar driven by a 4-step progress: fonts, settings, save, audio) until ready, then `Stack` without headers; wrap in Settings, Game providers.
- [ ] Menu: Continue (only if `hasSave`), New game (ConfirmDialog when `hasSave`, then interstitial `new_game`), Collection, Shop, Settings. Same identity as the game (fridge door, labels).
- [ ] In game: menu button in the seal bar; Max popup → `finishRun()` → interstitial `max_back`; absence popup gets "×2 (vidéo)" button → rewarded `offline_x2`; blackout banner gets "Prolonger (vidéo)" → rewarded `blackout_extend` (+20 min).
- [ ] Wire SFX + haptics on tap, colonize, buy, mutation, blackout, Max back, buttons.
- [ ] Screenshots of every screen in en and fr (Playwright on web export). Commit.

### Task 9: Food illustrations (24 new)

**Files:** Modify `src/ui/FoodArt.tsx` (or split per tier `src/ui/food-art/tier*.tsx`); names in 6 languages.

- [ ] Draw 24 new foods in the existing style (ink stroke 2.2, flat fills, shadow ellipse), viewBox 0 0 120 100.
- [ ] Screenshot a grid of all 32 with mold at 100 %; fix any that read poorly. Commit.

### Task 10: Fridge looks as skins, and mold strains

**Files:** Create `src/ui/skins.ts`; modify `Fridge.tsx`, `Mold.tsx`, `GameScreen.tsx`.

**Interfaces — Produces:** `SKINS: Record<SkinId, { wall, shade, deep, glow, shelf, seal, label }>` with 3 skins (`classic` free, `vintage`, `camping`), `STRAINS: Record<StrainId, (base mold) => mold>` with 4 strains (`natural` free, `neon`, `velvet`, `ink`).

- [ ] Backdrop, shelves, drawer, seal read colors from the run's skin; Mold applies the strain transform.
- [ ] Collection screen: grid of skins/strains, price in DNA, buy, pin, "random" option.
- [ ] Screenshots of the 3 skins. Commit, push.

### Task 11: Achievements (added at the owner's request, Cookie Clicker style)

**Files:** Create `src/game/achievements.ts`, `src/app/achievements.tsx`, `src/ui/AchievementToast.tsx`; test `src/game/__tests__/achievements.test.ts`.

**Interfaces — Produces:** `ACHIEVEMENTS: { id: string; check: (s: GameState) => boolean; hidden?: boolean }[]` (~24: first colonization, spores milestones 1k…1T, each tier colonized, food level 50/100, all mutations maxed, runs 1/5/10, DNA 10/100/1000, blackouts witnessed, taps 1000, call Max early, hidden jokes); `checkAchievements(s): string[]` (newly earned ids); `GameState.achievements: string[]`, `GameState.stats: { taps, blackouts, earlyCalls }`. Each achievement gives +1 % production (multiplicative 1.01^n). Stats and achievements survive rebirth, reset on New game.

- [ ] Tests: `checkAchievements` returns an id once, never twice; bonus applied in `multiplier`; survive `cleanUp`, wiped by `newGame`.
- [ ] Toast (label-style sticker sliding from top, 3 s) + achievements screen from the menu, hidden ones shown as "???".
- [ ] Names and descriptions in 6 languages. Commit.
