import type { Reward } from '../types';

/**
 * A weekly habit you do side by side. There is no score and no winner: each of you reaches the goal
 * and you both get a small bonus. The question is always asked that week.
 */
export interface Challenge {
  id: string;
  emoji: string;
  name: string;
  desc: string;
  question: string;
  /** 'clean' counts the days you answered No to a drain question. */
  mode: 'yes' | 'clean';
  goal: number;
}

export const CHALLENGES: Challenge[] = [
  { id: 'nosoda', emoji: '🥤', name: 'Sugar-free week', desc: 'Skip sugary drinks on 5 days.', question: 'soda', mode: 'clean', goal: 5 },
  { id: 'bed', emoji: '🛏️', name: 'Made-bed week', desc: 'Make your bed on 5 days.', question: 'bed', mode: 'yes', goal: 5 },
  { id: 'nolate', emoji: '🌙', name: 'Kitchen closes early', desc: 'No late-night snacking on 5 days.', question: 'late', mode: 'clean', goal: 5 },
  { id: 'air', emoji: '🌤️', name: 'Fresh air week', desc: 'Get outside for a little while on 4 days.', question: 'out', mode: 'yes', goal: 4 },
  { id: 'thanks', emoji: '🙏', name: 'Grateful week', desc: 'Think of one thing you are grateful for on 5 days.', question: 'thanks', mode: 'yes', goal: 5 },
  { id: 'water', emoji: '💧', name: 'Water week', desc: 'Drink your water on 5 days.', question: 'water', mode: 'yes', goal: 5 },
  { id: 'screen', emoji: '📵', name: 'Screen break week', desc: 'Take a break from screens on 4 days.', question: 'screen', mode: 'yes', goal: 4 },
  { id: 'kind', emoji: '🎁', name: 'Kind week', desc: 'Do something kind for someone on 4 days.', question: 'kind', mode: 'yes', goal: 4 },
];

export const TEAM_REWARD = 30;

/** Same challenge for both of you in the same week. */
export function challengeFor(weekKey: string): Challenge {
  const n = Math.floor(Date.parse(`${weekKey}T00:00:00Z`) / (7 * 86400000));
  return CHALLENGES[((n % CHALLENGES.length) + CHALLENGES.length) % CHALLENGES.length];
}

interface WeekData { yes?: Record<string, number>; clean?: Record<string, number> }

/** How many days this person did it. */
export const challengeDays = (w: WeekData | undefined, c: Challenge) => (c.mode === 'clean' ? w?.clean?.[c.question] : w?.yes?.[c.question]) ?? 0;

/** Rewards you unlock together. Each of you puts in half the price. */
export const SHARED: Reward[] = [
  { id: 'sh-cozy', emoji: '🛋️', name: 'Lazy day, no chores', desc: 'A whole day of nothing, together.', cost: 100, group: 'us' },
  { id: 'sh-movie', emoji: '🍿', name: 'Movie marathon day', desc: 'Snacks, blankets, no phones.', cost: 120, group: 'us' },
  { id: 'sh-cook', emoji: '👩‍🍳', name: 'Fancy dinner, cooked together', desc: 'Pick a recipe neither of you has tried.', cost: 160, group: 'us' },
  { id: 'sh-new', emoji: '🧭', name: 'Try something new together', desc: 'A class, a place or a hobby you both pick.', cost: 200, group: 'us' },
  { id: 'sh-date', emoji: '🥂', name: 'Date night out', desc: 'Somewhere you both choose.', cost: 240, group: 'us' },
  { id: 'sh-trip', emoji: '🚆', name: 'A weekend away', desc: 'Pick a place and go.', cost: 800, group: 'big' },
];
