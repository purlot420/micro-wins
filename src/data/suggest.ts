import type { Answers, RewardIdea } from '../types';

const list = (v: unknown): string[] =>
  typeof v === 'string' ? v.split(/[,;&]|\band\b/i).map((s) => s.trim()).filter(Boolean).slice(0, 3) : [];
const chips = (v: any): string[] => (v && Array.isArray(v.chips) ? v.chips : []);
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const XMAS: Record<string, Omit<RewardIdea, 'id'>> = {
  'Picking the tree': { emoji: '🎄', name: 'Pick out the tree together', desc: 'Your choice of tree, and I carry it.', cost: 120, group: 'xmas' },
  'Christmas markets': { emoji: '☕', name: 'Christmas market night', desc: 'Mulled wine, lights and a lot of wandering.', cost: 160, group: 'xmas' },
  Baking: { emoji: '🍪', name: 'Christmas baking together', desc: 'Your recipe, my apron, and I do the cleanup.', cost: 100, group: 'xmas' },
  'Lights and decorations': { emoji: '✨', name: 'Light-hunting walk', desc: 'We find the best lights in town.', cost: 90, group: 'xmas' },
  'Christmas films': { emoji: '🎬', name: 'Christmas film night', desc: 'Your pick, blankets included.', cost: 90, group: 'xmas' },
  'Gift wrapping': { emoji: '🎁', name: 'I wrap all the gifts', desc: 'You supervise from the couch.', cost: 110, group: 'xmas' },
  'Hot chocolate': { emoji: '🍫', name: 'Hot chocolate with every topping', desc: 'Made by me.', cost: 60, group: 'xmas' },
};
const MOVE: Record<string, Omit<RewardIdea, 'id'>> = {
  Dancing: { emoji: '🕺', name: 'Dance class together', desc: 'Something fun we have never tried.', cost: 600, group: 'big' },
  Walking: { emoji: '🌳', name: 'Sunset walk and snacks', desc: 'A slow walk, no phones.', cost: 70, group: 'us' },
  Stretching: { emoji: '🧘', name: 'Guided stretch evening', desc: 'I lead, you relax.', cost: 60, group: 'me' },
  'Active games': { emoji: '🎮', name: 'Active game night', desc: 'We get off the couch for a game.', cost: 120, group: 'us' },
  Cycling: { emoji: '🚲', name: 'Bike ride and picnic', desc: 'Your route, my snacks.', cost: 150, group: 'us' },
  Swimming: { emoji: '🏊', name: 'Swim and a warm drink after', desc: 'Pool or lake, you pick.', cost: 130, group: 'us' },
  Yoga: { emoji: '🧘‍♀️', name: 'Yoga together', desc: 'You teach, I try.', cost: 80, group: 'us' },
};
const UNWIND: Record<string, Omit<RewardIdea, 'id'>> = {
  Baths: { emoji: '🛁', name: 'Bath night with candles', desc: 'I run the bath and keep things quiet.', cost: 70, group: 'me' },
  Reading: { emoji: '🕯️', name: 'Reading night', desc: 'Candles, blanket, tea, and I stay quiet.', cost: 70, group: 'me' },
  Music: { emoji: '🎧', name: 'Playlist swap hour', desc: 'We trade songs for an hour.', cost: 60, group: 'us' },
  Tea: { emoji: '🍵', name: 'Tea tasting evening', desc: 'We try three new teas.', cost: 60, group: 'us' },
  Gaming: { emoji: '🎮', name: 'Co-op game evening', desc: 'You pick the game, I do the heavy lifting.', cost: 140, group: 'us' },
  'Time outside': { emoji: '🌤️', name: 'Day outside together', desc: 'Somewhere green.', cost: 150, group: 'us' },
};
const KINDS: Record<string, Omit<RewardIdea, 'id'>> = {
  'Small gifts': { emoji: '🎁', name: 'A small surprise gift', desc: 'Something little I picked for you.', cost: 150, group: 'me' },
  'Chores done for her': { emoji: '🧹', name: 'I do a chore of your choice', desc: 'You name it.', cost: 60, group: 'me' },
  Surprises: { emoji: '❓', name: 'Mystery reward', desc: 'I pick something. You enjoy it.', cost: 100, group: 'me' },
  'Words and notes': { emoji: '💌', name: 'A handwritten letter', desc: 'Just for you.', cost: 40, group: 'me' },
  Experiences: { emoji: '🎟️', name: 'An experience of your choice', desc: 'You pick, I plan.', cost: 500, group: 'big' },
};
const FILMS: Record<string, Omit<RewardIdea, 'id'>> = {
  Fantasy: { emoji: '🐉', name: 'Fantasy film night', desc: 'Your favourite saga, snacks and no phone from me.', cost: 150, group: 'us' },
  'Cozy mystery': { emoji: '🕵️', name: 'Cozy mystery night', desc: 'We guess the culprit together.', cost: 100, group: 'us' },
  Romcom: { emoji: '💞', name: 'Romcom night', desc: 'Your pick.', cost: 100, group: 'us' },
  Animation: { emoji: '🎞️', name: 'Animated film night', desc: 'Your pick.', cost: 100, group: 'us' },
  Comedy: { emoji: '😄', name: 'Comedy night', desc: 'We laugh a lot.', cost: 100, group: 'us' },
  Documentaries: { emoji: '🌍', name: 'Documentary night', desc: 'Your pick, with snacks.', cost: 100, group: 'us' },
};

/** Turns questionnaire answers into reward ideas she can accept, edit or ignore. */
export function suggestRewards(a: Answers): RewardIdea[] {
  const out: RewardIdea[] = [];
  const add = (key: string, r: Omit<RewardIdea, 'id'>) => out.push({ ...r, id: `idea-${slug(key)}` });

  for (const w of list(a.her_worlds)) add(`world-${w}`, { emoji: '🐉', name: `${w} night`, desc: `A film, show or reading night in the world of ${w}. Your pick, my full attention.`, cost: 160, group: 'us' });
  for (const g of list(a.her_games)) add(`game-${g}`, { emoji: '🎮', name: `Co-op game: ${g}`, desc: `We play ${g} together. You lead.`, cost: 140, group: 'us' });
  for (const s of list(a.her_music).slice(0, 1)) add(`music-${s}`, { emoji: '🪩', name: `Dance party to ${s}`, desc: 'Lights off, volume up, I do not hold back.', cost: 90, group: 'us' });
  for (const d of list(a.her_dreams)) add(`dream-${d}`, { emoji: '🧭', name: `New thing: ${d}`, desc: `We plan a day around ${d}.`, cost: 260, group: 'us' });
  for (const m of list(a.her_cook).slice(0, 2)) add(`cook-${m}`, { emoji: '🍳', name: `Cook ${m} together`, desc: 'You lead in the kitchen, I do the dishes.', cost: 130, group: 'us' });
  for (const c of chips(a.her_films)) if (FILMS[c]) add(`film-${c}`, FILMS[c]);
  for (const c of chips(a.her_xmas)) if (XMAS[c]) add(`xmas-${c}`, XMAS[c]);
  for (const c of chips(a.her_move)) if (MOVE[c]) add(`move-${c}`, MOVE[c]);
  for (const c of chips(a.her_unwind)) if (UNWIND[c]) add(`unwind-${c}`, UNWIND[c]);
  for (const c of chips(a.her_rewards)) if (KINDS[c]) add(`kind-${c}`, KINDS[c]);

  const seen = new Set<string>();
  return out.filter((r) => (seen.has(r.id) ? false : (seen.add(r.id), true)));
}
