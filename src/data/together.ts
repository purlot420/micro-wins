import type { Reward } from '../types';

/** A weekly friendly contest. The score is how many times you each answered yes to these questions that week. */
export interface Challenge {
  id: string;
  emoji: string;
  name: string;
  desc: string;
  questions: string[];
}

export const CHALLENGES: Challenge[] = [
  { id: 'move', emoji: '🏃', name: 'Movement Madness', desc: 'Most yes answers to moving, dancing and fresh air.', questions: ['move', 'dance', 'out'] },
  { id: 'kind', emoji: '💜', name: 'Kindness Race', desc: 'Most yes answers to kind acts, gratitude and talking to someone good.', questions: ['kind', 'thanks', 'friend'] },
  { id: 'calm', emoji: '🧘', name: 'Calm Contest', desc: 'Most yes answers to calming things, music and a kind bedtime.', questions: ['calm', 'music', 'sleep'] },
  { id: 'kitchen', emoji: '🍳', name: 'Kitchen Duel', desc: 'Most yes answers to cooking, fruit or veg and water.', questions: ['cook', 'veg', 'water'] },
  { id: 'curious', emoji: '🗺️', name: 'Curious Cats', desc: 'Most yes answers to trying new things, making things and reading.', questions: ['new', 'create', 'read'] },
  { id: 'tidy', emoji: '🧺', name: 'Tidy Tournament', desc: 'Most yes answers to tidying, cooking and fresh air.', questions: ['tidy', 'cook', 'out'] },
];

export const PRIZE = 'The winner picks what you do together next. A draw means you both win.';

/** Same challenge for both of you in the same week. */
export function challengeFor(weekKey: string): Challenge {
  const n = Math.floor(Date.parse(`${weekKey}T00:00:00Z`) / (7 * 86400000));
  return CHALLENGES[((n % CHALLENGES.length) + CHALLENGES.length) % CHALLENGES.length];
}

export const challengeScore = (yes: Record<string, number> | undefined, c: Challenge) => c.questions.reduce((n, q) => n + (yes?.[q] ?? 0), 0);

/** Team goal: your good-habit yes answers added together reach the target and you both get a bonus. */
export const TEAM_TARGET = 60;
export const TEAM_REWARD = 30;
export const teamTotal = (yes: Record<string, number> | undefined) => Object.values(yes ?? {}).reduce((a, b) => a + b, 0);

/** Rewards you unlock together. Each of you puts in half the price. */
export const SHARED: Reward[] = [
  { id: 'sh-cozy', emoji: '🛋️', name: 'Lazy day, no chores', desc: 'A whole day of nothing, together.', cost: 100, group: 'us' },
  { id: 'sh-movie', emoji: '🍿', name: 'Movie marathon day', desc: 'Snacks, blankets, no phones.', cost: 120, group: 'us' },
  { id: 'sh-cook', emoji: '👩‍🍳', name: 'Fancy dinner, cooked together', desc: 'Pick a recipe neither of you has tried.', cost: 160, group: 'us' },
  { id: 'sh-new', emoji: '🧭', name: 'Try something new together', desc: 'A class, a place or a hobby you both pick.', cost: 200, group: 'us' },
  { id: 'sh-date', emoji: '🥂', name: 'Date night out', desc: 'Somewhere you both choose.', cost: 240, group: 'us' },
  { id: 'sh-trip', emoji: '🚆', name: 'A weekend away', desc: 'Pick a place and go.', cost: 800, group: 'big' },
];
