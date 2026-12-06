import type { Trophy } from '../types';

export const TROPHIES: Trophy[] = [
  { id: 'novice', at: 100, emoji: '🗡️', name: 'Novice Adventurer', desc: 'Earn 100 points' },
  { id: 'ranger', at: 500, emoji: '🏹', name: 'Seasoned Ranger', desc: 'Earn 500 points' },
  { id: 'hero', at: 1000, emoji: '🛡️', name: 'Hero of the Realm', desc: 'Earn 1,000 points' },
  { id: 'dragon', at: 2500, emoji: '🐉', name: 'Dragon Tamer', desc: 'Earn 2,500 points' },
  { id: 'archmage', at: 5000, emoji: '🔮', name: 'Archmage of Habits', desc: 'Earn 5,000 points' },
  { id: 'legend', at: 10000, emoji: '👑', name: 'Legend of the Realm', desc: 'Earn 10,000 points' },
];
