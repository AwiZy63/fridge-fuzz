import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { LanguageCode, setLanguage } from '../i18n';

export type Settings = {
  language: 'auto' | LanguageCode;
  music: number; // 0..1
  sfx: boolean;
  haptics: boolean;
};

const KEY = 'fridgefuzz/settings/v1';
export const DEFAULT_SETTINGS: Settings = { language: 'auto', music: 0.6, sfx: true, haptics: true };

type Api = { ready: boolean; settings: Settings; update: (patch: Partial<Settings>) => void };
const Ctx = createContext<Api | null>(null);

export function useSettings() {
  const api = useContext(Ctx);
  if (!api) throw new Error('useSettings doit être utilisé dans <SettingsProvider>');
  return api;
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const loaded = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } as Settings;
        setSettings(loaded);
        setLanguage(loaded.language);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      if (patch.language) setLanguage(patch.language);
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  return <Ctx.Provider value={{ ready, settings, update }}>{children}</Ctx.Provider>;
}
