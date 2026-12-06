import type { Quest } from '../types';

export const QUESTS: Quest[] = [
  { id: 'warrior', tag: 'weekly', emoji: '⚔️', name: 'Wandering Warrior', desc: 'Move your body on 4 days', goal: 4, reward: 40, question: 'move' },
  { id: 'potion', tag: 'weekly', emoji: '🧪', name: 'Potion Master', desc: 'Cook 3 meals yourself', goal: 3, reward: 30, question: 'cook' },
  { id: 'bard', tag: 'weekly', emoji: '🪕', name: 'Bard’s Dance Break', desc: 'Dance on 3 days', goal: 3, reward: 30, question: 'dance' },
  { id: 'tales', tag: 'weekly', emoji: '📜', name: 'Keeper of Tales', desc: 'Read on 4 days', goal: 4, reward: 35, question: 'read' },
  { id: 'unknown', tag: 'weekly', emoji: '🗺️', name: 'Path of the Unknown', desc: 'Try one new thing', goal: 1, reward: 40, question: 'new' },
  { id: 'xmas', tag: 'seasonal', emoji: '🎄', name: 'Christmas Countdown', desc: 'Do 5 cozy Christmas things before the 25th', goal: 5, reward: 100 },
  { id: 'party', tag: 'coop', emoji: '🤝', name: 'Party Quest', desc: 'Dance or walk together twice', goal: 2, reward: 60 },
];

/** The Christmas event shows from this date until 25 December. */
export const XMAS_FROM = { month: 11, day: 15 }; // month is 1-based
export const XMAS_UNTIL = { month: 12, day: 25 };
