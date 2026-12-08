import { fmt, getLanguage, setLanguage, t } from '..';

afterEach(() => setLanguage('auto'));

test('changer de langue change les textes', () => {
  setLanguage('fr');
  expect(t('close')).toBe('Fermer');
  setLanguage('es');
  expect(t('close')).toBe('Cerrar');
});

test('changer de langue change le format des nombres', () => {
  setLanguage('de');
  expect(fmt(1500)).toBe('1,5k');
  setLanguage('en');
  expect(fmt(1500)).toBe('1.5k');
});

test('auto suit la langue du téléphone, sinon l’anglais', () => {
  (globalThis as any).__TEST_LANG__ = 'fr';
  setLanguage('auto');
  expect(getLanguage()).toBe('fr');
  (globalThis as any).__TEST_LANG__ = 'ja';
  setLanguage('auto');
  expect(getLanguage()).toBe('en');
  expect(t('close')).toBe('Close');
});
