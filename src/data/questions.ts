import type { Question } from '../types';

/*
 * Order matters: never two drain questions in a row, and the check-in ends on a good question.
 * checkOrder() warns in the console if an edit breaks that rule.
 */
export const QUESTIONS: Question[] = [
  { id: 'move', emoji: '🏃‍♀️', cat: 'Move', text: 'Did you move your body for 20 minutes?', points: 15, kind: 'win' },
  { id: 'cook', emoji: '🍳', cat: 'Fuel', text: 'Did you cook your own food today?', points: 15, kind: 'win' },
  { id: 'ff', emoji: '🍟', cat: 'Drain', text: 'Did you eat fast food today?', points: -8, kind: 'drain' },
  { id: 'dance', emoji: '💃', cat: 'Move', text: 'Did you dance or move to music?', points: 10, kind: 'win' },
  { id: 'water', emoji: '💧', cat: 'Fuel', text: 'Did you drink 6 glasses of water?', points: 10, kind: 'win' },
  { id: 'soda', emoji: '🥤', cat: 'Drain', text: 'Did you have sugary drinks today?', points: -5, kind: 'drain' },
  { id: 'read', emoji: '📖', cat: 'Mind', text: 'Did you read for 15 minutes?', points: 8, kind: 'win' },
  { id: 'veg', emoji: '🥦', cat: 'Fuel', text: 'Did you eat some fruit or veg?', points: 8, kind: 'win' },
  { id: 'new', emoji: '🗺️', cat: 'Mind', text: 'Did you try something new today?', points: 12, kind: 'win' },
  { id: 'late', emoji: '🍪', cat: 'Drain', text: 'Did you snack late at night?', points: -4, kind: 'drain' },
  { id: 'out', emoji: '🌤️', cat: 'Move', text: 'Did you get 10 minutes of fresh air?', points: 8, kind: 'win' },
  { id: 'calm', emoji: '🧘', cat: 'Calm', text: 'Did you do something calming, like stretching, a bath or breathing?', points: 10, kind: 'win' },
  { id: 'friend', emoji: '💬', cat: 'Care', text: 'Did you talk to someone who makes you feel good?', points: 6, kind: 'win' },
  { id: 'sleep', emoji: '🌙', cat: 'Rest', text: 'Are you getting to bed at a kind hour tonight?', points: 12, kind: 'win' },
];

/** Say yes to this many good habits for the bonus. */
export const BONUS_AT = 6;
export const BONUS = 10;

export const CATEGORY_EMOJI: Record<string, string> = {
  Move: '🏃',
  Fuel: '🥗',
  Calm: '🧘',
  Rest: '🌙',
  Mind: '📚',
  Care: '💜',
  Drain: '🌧️',
};

export function checkOrder(list: Question[]): string[] {
  const problems: string[] = [];
  list.forEach((q, i) => {
    if (q.kind === 'drain' && list[i + 1]?.kind === 'drain') problems.push(`Two drain questions in a row at ${q.id}`);
  });
  if (list[list.length - 1]?.kind === 'drain') problems.push('Check-in ends on a drain question');
  return problems;
}
