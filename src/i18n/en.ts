// Anglais : langue de référence. Toute clé absente d'une autre langue retombe ici.
// Les variables s'écrivent {nom}.
export const en = {
  // Format des nombres
  'num.decimal': '.',
  'num.units': ',k,M,B,T,Qa,Qi',
  'num.unitSpace': '',
  'num.percent': '{n}%',

  // Durées
  'time.d': '{d}d {h}h',
  'time.h': '{h}h {m}',
  'time.min': '{m}m {s}',
  'time.s': '{s}s',

  // Écran principal
  'hud.spores': 'spores, ',
  'hud.perSecond': ' per second',
  'postit.title': 'Back in',
  'postit.warning': 'Don’t touch my stuff!',
  'postit.label': 'Note from {name}',
  'seal.mutations': 'Mutations',
  'seal.dna': 'DNA  {n}',

  // Aliments
  'food.pain': 'Sliced bread',
  'food.yaourt': 'Plain yogurt',
  'food.pates': 'Leftover pasta',
  'food.camembert': 'Camembert',
  'food.cornichons': 'Pickles',
  'food.poulet': 'Roast chicken',
  'food.celeri': 'Forgotten celery',
  'food.citron': 'Lemon',
  'food.colonize': 'Colonize',
  'food.thicken': 'Thicken, lvl {lvl}',
  'food.unknown': 'Not spotted yet',
  'food.perSecond': '{n}/s',
  'food.a11y.tap': '{food}, tap to release spores',
  'food.a11y.colonize': 'Colonize {food}',
  'food.a11y.buy': '{action} {food} for {cost} spores',

  // Mutations
  'mut.title': 'Mutations',
  'mut.intro': 'You have {spores} spores. Mutations last until {name} comes back.',
  'mut.next': 'Next level: {effect}',
  'mut.max': 'Max',
  'mut.a11y.buy': 'Buy {name} for {cost} spores',
  'mut.filaments.name': 'Thick filaments',
  'mut.filaments.effect': 'production ×{mult}',
  'mut.croissance.name': 'Fast growth',
  'mut.croissance.effect': 'colonizing {pct} faster',
  'mut.volatiles.name': 'Airborne spores',
  'mut.volatiles.effect': 'each tap gives {pct} of your production per second',
  'mut.propagation.name': 'Spreading',
  'mut.propagation.effect': 'the mold thickens the cheapest food on its own, every {s}s',

  // ADN / retour du coloc
  'dna.title': 'DNA',
  'dna.intro':
    'When {name} comes back, he cleans everything. You keep your mold’s DNA, and each DNA gives +{pct} production forever.',
  'dna.kept': 'DNA kept (+{pct})',
  'dna.ifNow': 'if {name} comes back now',
  'dna.callIntro': 'You can call him to come home early, if you want to cash in your DNA now.',
  'dna.call': 'Call {name} now',
  'dna.needMore': 'You need to earn at least {n} spores this run.',

  // Événements et pop-ups
  'blackout.title': 'Power cut',
  'blackout.text': 'The fridge is warming up: production ×{mult} for {s} more seconds.',
  'away.title': 'While you were away',
  'away.text': 'spores grew in the dark.',
  'away.collect': 'Collect',
  'back.title': 'I’m back.',
  'back.text': 'I bleached everything. What was that thing in the yogurt??',
  'back.reward': 'You keep {n} DNA. Each DNA gives +{pct} production, for all your next runs.',
  'back.restart': 'Colonize a clean fridge',
  'drawer.label': 'Crisper drawer',
  close: 'Close',
};

export type Key = keyof typeof en;
