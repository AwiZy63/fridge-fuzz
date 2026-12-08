export const getLocales = () => [{ languageCode: (globalThis as any).__TEST_LANG__ ?? 'en' }];
