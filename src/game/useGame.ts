import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { FoodId, MutationId } from './data';
import * as E from './engine';

const KEY = 'fridgefuzz/save/v1';
const TICK_MS = 200;

export type Absence = { gained: number; elapsed: number } | null;

export function useGame() {
  const [state, setState] = useState<E.GameState | null>(null);
  const [absence, setAbsence] = useState<Absence>(null);
  const [now, setNow] = useState(Date.now());
  const ref = useRef<E.GameState | null>(null);
  ref.current = state;

  const save = useCallback(() => {
    if (ref.current) AsyncStorage.setItem(KEY, JSON.stringify(ref.current)).catch(() => {});
  }, []);

  const resume = useCallback((s: E.GameState) => {
    const t = Date.now();
    const r = E.catchUp(s, t);
    setState(r.state);
    if (r.gained >= 1) setAbsence({ gained: r.gained, elapsed: r.elapsed });
  }, []);

  // Chargement
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) resume(JSON.parse(raw));
        else setState(E.newRun(Date.now()));
      })
      .catch(() => setState(E.newRun(Date.now())));
  }, [resume]);

  // Boucle de jeu
  useEffect(() => {
    if (!state) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      setState((s) => (s ? E.tick(s, Math.min((t - s.lastSeen) / 1000, 1), t) : s));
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
      const gain = ref.current ? E.tap(ref.current, Date.now()).gain : 0;
      act((s) => E.tap(s, Date.now()).state);
      return gain;
    },
    cleanUp: () => act((s) => E.cleanUp(s, Date.now())),
  };
}
