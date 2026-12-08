import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { checkAchievements } from './achievements';
import { BLACKOUT_MS, MutationId } from './data';
import * as E from './engine';
import { FoodId } from './foods';
import { SAVE_KEY, loadSave } from './save';

// Mode test (développement uniquement) : EXPO_PUBLIC_SPEED=60 npx expo start
// fait passer le temps 60 fois plus vite. Sauvegarde séparée pour ne pas mélanger.
const SPEED = __DEV__ ? Number(process.env.EXPO_PUBLIC_SPEED) || 1 : 1;
const KEY = SPEED === 1 ? SAVE_KEY : `${SAVE_KEY}-x${SPEED}`;
const TICK_MS = 200;
export const gameNow = () => Date.now() * SPEED;

export type Absence = { gained: number; elapsed: number; doubled: boolean } | null;

type GameApi = {
  ready: boolean; // sauvegarde lue
  state: E.GameState | null; // null : aucune partie
  now: number;
  absence: Absence;
  startNewGame: () => void;
  buyFood: (id: FoodId) => void;
  buyMutation: (id: MutationId) => void;
  tap: () => number;
  /** Termine la partie (retour de Max). Sans effet si la partie `runs` est déjà finie. */
  finishRun: (runs: number) => void;
  buyCosmetic: (id: string) => void;
  pin: (kind: 'skin' | 'strain', id: string | null) => void;
  dismissAbsence: () => void;
  doubleAbsence: () => void;
  extendBlackout: () => void;
  /** Succès gagnés pas encore montrés (le toast les retire un par un). */
  earned: string[];
  shiftEarned: () => void;
};

const Ctx = createContext<GameApi | null>(null);

export function useGame() {
  const api = useContext(Ctx);
  if (!api) throw new Error('useGame doit être utilisé dans <GameProvider>');
  return api;
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<E.GameState | null>(null);
  const [absence, setAbsence] = useState<Absence>(null);
  const [now, setNow] = useState(gameNow());
  const [earned, setEarned] = useState<string[]>([]);
  const ref = useRef<E.GameState | null>(null);
  ref.current = state;

  const save = useCallback(() => {
    if (ref.current) AsyncStorage.setItem(KEY, JSON.stringify(ref.current)).catch(() => {});
  }, []);

  const resume = useCallback((s: E.GameState) => {
    const r = E.catchUp(s, gameNow());
    setState(r.state);
    if (r.gained >= 1) setAbsence({ gained: r.gained, elapsed: r.elapsed, doubled: false });
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const s = loadSave(raw);
        if (s) resume(s);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, [resume]);

  const playing = state !== null;
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      const t = gameNow();
      setNow(t);
      setState((s) => (s ? E.tick(s, Math.min((t - s.lastSeen) / 1000, SPEED), t) : s));
    }, TICK_MS);
    return () => clearInterval(id);
  }, [playing]);

  useEffect(() => {
    const id = setInterval(save, 5000);
    const sub = AppState.addEventListener('change', (st) => {
      if (st !== 'active') save();
      else if (ref.current) resume(ref.current);
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [save, resume]);

  // Nouveaux succès : enregistrés dans la partie, et mis en file pour le toast
  useEffect(() => {
    if (!state) return;
    const ids = checkAchievements(state);
    if (!ids.length) return;
    setState((s) => (s ? E.award(s, ids) : s));
    setEarned((q) => [...q, ...ids]);
  }, [state]);

  const act = useCallback((fn: (s: E.GameState) => E.GameState) => setState((s) => (s ? fn(s) : s)), []);

  const api = useMemo<GameApi>(
    () => ({
      ready,
      state,
      now,
      absence,
      startNewGame: () => {
        const s = E.newGame(gameNow());
        ref.current = s;
        setState(s);
        setAbsence(null);
        setEarned([]);
        AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
      },
      buyFood: (id) => act((s) => E.buyFood(s, id)),
      buyMutation: (id) => act((s) => E.buyMutation(s, id)),
      tap: () => {
        const gain = ref.current ? E.tap(ref.current, gameNow()).gain : 0;
        act((s) => E.tap(s, gameNow()).state);
        return gain;
      },
      finishRun: (runs) => {
        act((s) => (s.runs === runs ? E.cleanUp(s, gameNow()) : s));
        setAbsence(null);
        setTimeout(save, 0);
      },
      buyCosmetic: (id) => act((s) => E.buyCosmetic(s, id)),
      pin: (kind, id) => act((s) => E.pin(s, kind, id)),
      dismissAbsence: () => setAbsence(null),
      doubleAbsence: () => {
        if (!absence || absence.doubled) return;
        const { gained } = absence;
        act((s) => ({ ...s, spores: s.spores + gained, runTotal: s.runTotal + gained }));
        setAbsence({ ...absence, doubled: true });
      },
      extendBlackout: () =>
        act((s) => (E.isBlackout(s, gameNow()) ? { ...s, blackoutUntil: s.blackoutUntil + BLACKOUT_MS } : s)),
      earned,
      shiftEarned: () => setEarned((q) => q.slice(1)),
    }),
    [ready, state, now, absence, act, save, earned],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
