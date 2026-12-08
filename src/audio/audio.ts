import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';

export type Sfx = 'tap' | 'colonize' | 'buy' | 'mutation' | 'blackout' | 'maxBack' | 'button';

// Bruitages générés par scripts/make-sfx.mjs.
const SOURCES: Record<Sfx, number> = {
  tap: require('../../assets/sfx/tap.wav'),
  colonize: require('../../assets/sfx/colonize.wav'),
  buy: require('../../assets/sfx/buy.wav'),
  mutation: require('../../assets/sfx/mutation.wav'),
  blackout: require('../../assets/sfx/blackout.wav'),
  maxBack: require('../../assets/sfx/maxBack.wav'),
  button: require('../../assets/sfx/button.wav'),
};
// Pour changer de musique, remplacer ce fichier (la boucle Suno, par exemple).
const MUSIC = require('../../assets/music/loop.wav');

let players: Partial<Record<Sfx, AudioPlayer>> = {};
let music: AudioPlayer | null = null;
let sfxEnabled = true;
let musicVolume = 0.6;

// Un son qui échoue ne doit jamais bloquer le jeu.
const safe = (fn: () => void) => {
  try {
    fn();
  } catch {}
};

export const audio = {
  async preload() {
    await setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
    safe(() => {
      players = Object.fromEntries(
        (Object.keys(SOURCES) as Sfx[]).map((k) => [k, createAudioPlayer(SOURCES[k])]),
      );
      music = createAudioPlayer(MUSIC);
      music.loop = true;
      music.volume = musicVolume;
    });
  },
  play(name: Sfx) {
    if (!sfxEnabled) return;
    const p = players[name];
    if (!p) return;
    safe(() => {
      p.seekTo(0).catch(() => {});
      p.play();
    });
  },
  startMusic() {
    safe(() => {
      if (music && musicVolume > 0) music.play();
    });
  },
  setMusicVolume(v: number) {
    musicVolume = v;
    safe(() => {
      if (!music) return;
      music.volume = v;
      if (v === 0) music.pause();
      else music.play();
    });
  },
  setSfxEnabled(on: boolean) {
    sfxEnabled = on;
  },
  pause() {
    safe(() => music?.pause());
  },
  resume() {
    audio.startMusic();
  },
};
