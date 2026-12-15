import type { Question } from '../types';

/*
 * Order matters: never two drain questions in a row, and the check-in ends on a good question.
 * checkOrder() warns in the console if an edit breaks that rule.
 */
export const QUESTIONS: Question[] = [
  { id: 'move', emoji: '🏃‍♀️', cat: 'Move', text: 'Did you move your body for 20 minutes?', points: 12, kind: 'win', core: true },
  { id: 'cook', emoji: '🍳', cat: 'Fuel', text: 'Did you cook your own food today?', points: 12, kind: 'win', core: true },
  { id: 'ff', emoji: '🍟', cat: 'Drain', text: 'Did you eat fast food today?', points: -6, kind: 'drain' },
  { id: 'dance', emoji: '💃', cat: 'Move', text: 'Did you dance or move to music?', points: 8, kind: 'win', core: true },
  { id: 'water', emoji: '💧', cat: 'Fuel', text: 'Did you drink 6 glasses of water?', points: 8, kind: 'win', core: true },
  { id: 'soda', emoji: '🥤', cat: 'Drain', text: 'Did you have sugary drinks today?', points: -4, kind: 'drain', core: true },
  { id: 'read', emoji: '📖', cat: 'Mind', text: 'Did you read for 15 minutes?', points: 6, kind: 'win', core: true },
  { id: 'create', emoji: '🎨', cat: 'Mind', text: 'Did you make or create something, even something small?', points: 6, kind: 'win' },
  { id: 'veg', emoji: '🥦', cat: 'Fuel', text: 'Did you eat some fruit or veg?', points: 6, kind: 'win' },
  { id: 'new', emoji: '🗺️', cat: 'Mind', text: 'Did you try something new today?', points: 10, kind: 'win' },
  { id: 'late', emoji: '🍪', cat: 'Drain', text: 'Did you snack late at night?', points: -3, kind: 'drain' },
  { id: 'out', emoji: '🌤️', cat: 'Move', text: 'Did you get 10 minutes of fresh air?', points: 6, kind: 'win' },
  { id: 'knee', emoji: '🦵', cat: 'Move', text: 'Did you do your gentle knee exercises?', points: 8, kind: 'win', only: 'lovisa', core: true },
  { id: 'calm', emoji: '🧘', cat: 'Calm', text: 'Did you do something calming, like stretching, a bath or breathing?', points: 8, kind: 'win' },
  { id: 'music', emoji: '🎧', cat: 'Calm', text: 'Did you listen to music you love?', points: 4, kind: 'win' },
  { id: 'friend', emoji: '💬', cat: 'Care', text: 'Did you talk to someone who makes you feel good?', points: 5, kind: 'win' },
  { id: 'kind', emoji: '🎁', cat: 'Care', text: 'Did you do something kind for someone?', points: 5, kind: 'win' },
  { id: 'thanks', emoji: '🙏', cat: 'Care', text: 'Did you think of one thing you are grateful for?', points: 4, kind: 'win' },
  { id: 'tidy', emoji: '🧺', cat: 'Care', text: 'Did you tidy or sort one small thing?', points: 4, kind: 'win' },
  { id: 'bed', emoji: '🛏️', cat: 'Home', text: 'Did you make your bed?', points: 4, kind: 'win' },
  { id: 'dishes', emoji: '🍽️', cat: 'Home', text: 'Did you do the dishes or a bit of laundry?', points: 5, kind: 'win' },
  { id: 'plan', emoji: '📝', cat: 'Home', text: 'Did you plan one thing for tomorrow?', points: 4, kind: 'win' },
  { id: 'screen', emoji: '📵', cat: 'Calm', text: 'Did you take a 30 minute break from screens?', points: 6, kind: 'win' },
  { id: 'journal', emoji: '✍️', cat: 'Mind', text: 'Did you write down a thought, a plan or how your day felt?', points: 5, kind: 'win' },
  { id: 'sleep', emoji: '🌙', cat: 'Rest', text: 'Are you getting to bed at a kind hour tonight?', points: 10, kind: 'win', core: true },
];

/** How many questions come up on one evening. The rest rotate, so it never feels the same. */
export const PER_NIGHT = 12;

/** Say yes to this many good habits for the bonus. */
export const BONUS_AT = 6;
export const BONUS = 8;

export const CATEGORY_EMOJI: Record<string, string> = {
  Move: '🏃',
  Fuel: '🥗',
  Calm: '🧘',
  Rest: '🌙',
  Mind: '📚',
  Care: '💜',
  Home: '🏡',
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
