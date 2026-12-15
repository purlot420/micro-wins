import type { Quest } from '../types';

export const QUESTS: Quest[] = [
  { id: 'warrior', tag: 'weekly', emoji: '⚔️', name: 'Wandering Warrior', desc: 'Move your body on 4 days', goal: 4, reward: 30, question: 'move' },
  { id: 'potion', tag: 'weekly', emoji: '🧪', name: 'Potion Master', desc: 'Cook 3 meals yourself', goal: 3, reward: 25, question: 'cook' },
  { id: 'bard', tag: 'weekly', emoji: '🪕', name: 'Bard’s Dance Break', desc: 'Dance on 3 days', goal: 3, reward: 25, question: 'dance' },
  { id: 'tales', tag: 'weekly', emoji: '📜', name: 'Keeper of Tales', desc: 'Read on 4 days', goal: 4, reward: 25, question: 'read' },
  { id: 'knees', tag: 'weekly', emoji: '🦵', name: 'Gentle Strength', desc: 'Do your knee exercises on 5 days', goal: 5, reward: 30, question: 'knee', only: 'lovisa' },
  { id: 'unknown', tag: 'weekly', emoji: '🗺️', name: 'Path of the Unknown', desc: 'Try one new thing', goal: 1, reward: 30, question: 'new' },
  { id: 'xmas', tag: 'seasonal', emoji: '🎄', name: 'Christmas Countdown', desc: 'Do 5 cozy Christmas things before the 25th', goal: 5, reward: 80 },
  { id: 'party', tag: 'coop', emoji: '🤝', name: 'Party Quest', desc: 'Dance or walk together twice', goal: 2, reward: 45 },
];

/** The Christmas event shows from this date until 25 December. */
export const XMAS_FROM = { month: 11, day: 15 }; // month is 1-based
export const XMAS_UNTIL = { month: 12, day: 25 };
