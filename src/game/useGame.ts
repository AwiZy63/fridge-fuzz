import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { FoodId, MutationId } from './data';
import * as E from './engine';

// Mode test (développement uniquement) : EXPO_PUBLIC_SPEED=60 npx expo start
// fait passer le temps 60 fois plus vite. Sauvegarde séparée pour ne pas mélanger.
const SPEED = __DEV__ ? Number(process.env.EXPO_PUBLIC_SPEED) || 1 : 1;
const KEY = SPEED === 1 ? 'fridgefuzz/save/v1' : `fridgefuzz/save/v1-x${SPEED}`;
const TICK_MS = 200;
const gameNow = () => Date.now() * SPEED;

export type Absence = { gained: number; elapsed: number } | null;

export function useGame() {
  const [state, setState] = useState<E.GameState | null>(null);
  const [absence, setAbsence] = useState<Absence>(null);
  const [now, setNow] = useState(gameNow());
  const ref = useRef<E.GameState | null>(null);
  ref.current = state;

  const save = useCallback(() => {
    if (ref.current) AsyncStorage.setItem(KEY, JSON.stringify(ref.current)).catch(() => {});
  }, []);

  const resume = useCallback((s: E.GameState) => {
    const t = gameNow();
    const r = E.catchUp(s, t);
    setState(r.state);
    if (r.gained >= 1) setAbsence({ gained: r.gained, elapsed: r.elapsed });
  }, []);

  // Chargement
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) resume(JSON.parse(raw));
        else setState(E.newRun(gameNow()));
      })
      .catch(() => setState(E.newRun(gameNow())));
  }, [resume]);

  // Boucle de jeu
  useEffect(() => {
    if (!state) return;
    const id = setInterval(() => {
      const t = gameNow();
      setNow(t);
      setState((s) => (s ? E.tick(s, Math.min((t - s.lastSeen) / 1000, SPEED), t) : s));
    }, TICK_MS);
    return () => clearInterval(id);
  }, [state === null]);

  // Sauvegarde régulière + au passage en arrière-plan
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

  const act = useCallback(
    (fn: (s: E.GameState) => E.GameState) => setState((s) => (s ? fn(s) : s)),
    [],
  );

  return {
    state,
    now,
    absence,
    dismissAbsence: () => setAbsence(null),
    buyFood: (id: FoodId) => act((s) => E.buyFood(s, id)),
    buyMutation: (id: MutationId) => act((s) => E.buyMutation(s, id)),
    tap: () => {
      const gain = ref.current ? E.tap(ref.current, gameNow()).gain : 0;
      act((s) => E.tap(s, gameNow()).state);
      return gain;
    },
    cleanUp: () => act((s) => E.cleanUp(s, gameNow())),
  };
}
