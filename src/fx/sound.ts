import { Howl, Howler } from 'howler';
import { audioPath } from '../assets';
import { S } from '../state';

/*
 * Sound names match the "Sound list" in the plan, for example answer_yes or points_collect.
 * Put answer_yes.m4a (or .mp3) in public/assets/audio and it plays. Missing files stay silent.
 */
export type SfxName =
  | 'ui_tap' | 'tab_switch' | 'answer_yes' | 'answer_no' | 'answer_drain' | 'points_tick'
  | 'points_collect' | 'bonus_sparkle' | 'streak_up' | 'quest_progress' | 'quest_claim'
  | 'trophy_unlock' | 'chest_open' | 'reward_redeem' | 'denied' | 'toast' | 'gift_reveal';

const cache = new Map<string, Howl>();

function get(name: string): Howl | null {
  const path = audioPath(name);
  if (!path) return null;
  let h = cache.get(name);
  if (!h) {
    h = new Howl({ src: [path], preload: true, html5: false });
    cache.set(name, h);
  }
  return h;
}

/** rate shifts pitch a little. Vary it so repeated sounds do not feel identical. */
export function sfx(name: SfxName, opts: { rate?: number; vary?: boolean } = {}) {
  if (!S.settings.sound) return;
  const h = get(name);
  if (!h) return;
  const jitter = opts.vary === false ? 0 : (Math.random() - 0.5) * 0.1;
  h.rate(Math.min(2, Math.max(0.5, (opts.rate ?? 1) + jitter)));
  h.play();
}

let music: Howl | null = null;
export function setMusic(on: boolean, name = 'music_main') {
  if (music) {
    music.stop();
    music = null;
  }
  const p = audioPath(name);
  if (!on || !p || !S.settings.sound) return;
  music = new Howl({ src: [p], loop: true, volume: 0.25 });
  music.play();
}

/** iPhone only plays sound after a tap. Howler unlocks audio on the first touch for us. */
export function unlockAudio() {
  const ctx = Howler.ctx;
  if (ctx && ctx.state === 'suspended') void ctx.resume();
}
