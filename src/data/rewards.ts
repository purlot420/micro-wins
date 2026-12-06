import type { Reward } from '../types';

export const REWARDS: Reward[] = [
  { id: 'massage', emoji: '💆', name: '15-minute massage', desc: 'Shoulders and feet, your pick.', cost: 60, group: 'me' },
  { id: 'dishes', emoji: '🍽️', name: 'I do the dishes tonight', desc: 'You sit down, I clean up.', cost: 50, group: 'me' },
  { id: 'groceries', emoji: '🛒', name: 'I do the grocery shop', desc: 'Your list, my legs.', cost: 120, group: 'me' },
  { id: 'book', emoji: '📚', name: 'A new book of your choice', desc: 'We go to the bookshop and I carry the stack.', cost: 130, group: 'me' },
  { id: 'breakfast', emoji: '🥞', name: 'Breakfast in bed', desc: 'Made by me, served on a tray.', cost: 100, group: 'me' },
  { id: 'hp-night', emoji: '⚡', name: 'Harry Potter movie night', desc: 'I watch one whole film with you, butterbeer included.', cost: 150, group: 'us' },
  { id: 'fantasy-marathon', emoji: '🐉', name: 'Fantasy marathon night', desc: 'Lord of the Rings, Dragon Age lore or your pick. No phone from me.', cost: 200, group: 'us' },
  { id: 'tabletop', emoji: '🎲', name: 'Tabletop adventure night', desc: 'I play whatever character you assign me.', cost: 180, group: 'us' },
  { id: 'coop-game', emoji: '🎮', name: 'Co-op game evening', desc: 'You pick the game, I do the heavy lifting.', cost: 140, group: 'us' },
  { id: 'dance-party', emoji: '🪩', name: 'Living room dance party', desc: 'Your playlist, lights off, I do not hold back.', cost: 90, group: 'us' },
  { id: 'new-thing-day', emoji: '🧭', name: 'New-thing day', desc: 'You pick something we have never tried, and I say yes.', cost: 260, group: 'us' },
  { id: 'dance-class', emoji: '🕺', name: 'Dance class together', desc: 'Salsa, swing or whatever looks fun.', cost: 600, group: 'big' },
  { id: 'new-game', emoji: '🎮', name: 'A new game or DLC', desc: 'Up to a budget we agree on.', cost: 500, group: 'big' },
  { id: 'spa-weekend', emoji: '🧖‍♀️', name: 'Spa weekend', desc: 'Two days of nothing but rest.', cost: 1500, group: 'big' },
  { id: 'tree', emoji: '🎄', name: 'Pick out the tree together', desc: 'Your choice of tree, and I carry it.', cost: 120, group: 'xmas' },
  { id: 'xmas-market', emoji: '☕', name: 'Christmas market night', desc: 'Mulled wine, lights and a lot of wandering.', cost: 160, group: 'xmas' },
  { id: 'wrap-gifts', emoji: '🎁', name: 'I wrap all the gifts', desc: 'You supervise from the couch.', cost: 110, group: 'xmas' },
  { id: 'hot-choc', emoji: '🍫', name: 'Hot chocolate and a Christmas film', desc: 'With every topping you like.', cost: 80, group: 'xmas' },
];
