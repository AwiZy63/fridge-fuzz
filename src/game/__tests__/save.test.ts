import { newGame } from '../engine';
import { loadSave } from '../save';

test('pas de sauvegarde', () => expect(loadSave(null)).toBeNull());
test('sauvegarde illisible', () => expect(loadSave('{oups')).toBeNull());
test('sauvegarde du prototype (v1) ignorée', () =>
  expect(loadSave(JSON.stringify({ spores: 10, adn: 3, foods: {} }))).toBeNull());
test('sauvegarde v2 valide', () => {
  const s = newGame(0);
  expect(loadSave(JSON.stringify(s))).toEqual(s);
});
test('sauvegarde v2 à laquelle il manque le frigo', () =>
  expect(loadSave(JSON.stringify({ ...newGame(0), fridge: undefined }))).toBeNull());
