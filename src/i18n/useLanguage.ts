import { useSyncExternalStore } from 'react';
import { getLanguage, onLanguageChange } from '.';

/** Re-rend le composant quand la langue change. */
export const useLanguage = () => useSyncExternalStore(onLanguageChange, getLanguage, getLanguage);
