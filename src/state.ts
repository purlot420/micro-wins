import type { Answers, Part, Quest, Reward, RewardIdea, Role, Trophy } from './types';
import { QUESTIONS, BONUS, BONUS_AT } from './data/questions';
import { QUESTS, XMAS_FROM, XMAS_UNTIL } from './data/quests';
import { REWARDS } from './data/rewards';
import { TROPHIES } from './data/trophies';
import { TEAM_REWARD } from './data/together';

/** Each person has their own saved data on a phone. Lovisa keeps the original key. */
let KEY = 'microwins:v1';
export let player: Role = 'lovisa';
/** Switch to this person's saved data on this phone. */
export function setPlayer(r: Role) {
  player = r;
  KEY = r === 'birk' ? 'microwins:v1:birk' : 'microwins:v1';
  S = fresh();
  load();
}

export interface Redeemed {
  id: string;
  name: string;
  emoji: string;
  cost: number;
  date: string;
  done: boolean;
}

export interface State {
  v: 1;
  wallet: number;
  life: number;
  streak: number;
  lastDate: string | null;
  today: { date: string; step: number; answers: Record<string, 'yes' | 'no'>; collected: boolean; got: number };
  quests: { week: string; progress: Record<string, number>; claimed: Record<string, boolean> };
  extraRewards: Reward[];
  redeemed: Redeemed[];
  history: { date: string; total: number }[];
  setup: { answers: Answers; done: Record<Part, boolean>; dismissed: string[] };
  settings: { sound: boolean; haptics: boolean; dayOffset: number };
  /** How many times each question got a yes this week and last week (used for the weekly challenge and team goal). */
  week: { key: string; yes: Record<string, number> };
  prevWeek: { key: string; yes: Record<string, number> };
  /** The week whose team bonus was already claimed. */
  teamClaimed: string;
  /** Milliseconds of the last change, used to decide whether this phone or the cloud copy is newer. */
  updatedAt: number;
}

const fresh = (): State => ({
  v: 1,
  wallet: 0,
  life: 0,
  streak: 0,
  lastDate: null,
  today: { date: '', step: 0, answers: {}, collected: false, got: 0 },
  quests: { week: '', progress: {}, claimed: {} },
  extraRewards: [],
  redeemed: [],
  history: [],
  setup: { answers: {}, done: { her: false, me: false, you: false }, dismissed: [] },
  settings: { sound: true, haptics: true, dayOffset: 0 },
  week: { key: '', yes: {} },
  prevWeek: { key: '', yes: {} },
  teamClaimed: '',
  updatedAt: 0,
});

export let S: State = fresh();

/** Set by the cloud sync so every save is also uploaded. */
let saveHook: (() => void) | null = null;
export const onSave = (fn: () => void) => { saveHook = fn; };

/** Rewards that Birk added in the admin page. Not part of her saved data. */
let adminRewards: Reward[] = [];
export const setAdminRewards = (r: Reward[]) => { adminRewards = r; };

/** Replace this phone's data with the cloud copy. */
export function adoptRemote(data: unknown) {
  if (!isObj(data) || data.v !== 1) return;
  S = merge(fresh(), data);
  rollover();
}

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);

/** Fill gaps from `base` and keep saved values only when they have the same type as the default. */
function merge<T>(base: T, saved: unknown): T {
  if (base === null) return (typeof saved === 'string' ? saved : null) as T; // lastDate
  if (!isObj(base) || !isObj(saved)) return (typeof saved === typeof base && Array.isArray(saved) === Array.isArray(base) && saved !== null ? saved : base) as T;
  const out: Record<string, unknown> = { ...base };
  for (const k of Object.keys(saved)) {
    out[k] = k in base ? merge((base as Record<string, unknown>)[k], saved[k]) : saved[k];
  }
  return out as T;
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) S = merge(fresh(), JSON.parse(raw));
  } catch {
    /* storage can be blocked; the app still works for this session */
  }
  rollover();
}

export function save() {
  S.updatedAt = Date.now();
  saveHook?.();
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {
    /* ignore */
  }
}

/* ---------- dates ---------- */
const pad = (n: number) => String(n).padStart(2, '0');
export const dkey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (k: string) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (k: string, n: number) => {
  const d = parse(k);
  d.setDate(d.getDate() + n);
  return dkey(d);
};
export function now() {
  const d = new Date();
  d.setDate(d.getDate() + S.settings.dayOffset);
  return d;
}
export const todayKey = () => dkey(now());
const weekdayIndex = (k: string) => (parse(k).getDay() + 6) % 7; // Monday = 0
export const weekKey = (k: string) => addDays(k, -weekdayIndex(k));
export const daysLeftInWeek = () => 6 - weekdayIndex(todayKey());

export function rollover() {
  const t = todayKey();
  if (S.today.date !== t) S.today = { date: t, step: 0, answers: {}, collected: false, got: 0 };
  const wk = weekKey(t);
  if (S.week.key !== wk) {
    if (S.week.key) S.prevWeek = S.week;
    S.week = { key: wk, yes: {} };
  }
  if (S.quests.week !== wk) {
    S.quests.week = wk;
    for (const q of QUESTS) {
      if (q.tag === 'seasonal') continue;
      S.quests.progress[q.id] = 0;
      delete S.quests.claimed[q.id];
    }
  }
  save();
}

/** Streak shown in the header: it lapses if she missed yesterday. */
export function streakNow(): number {
  if (!S.lastDate) return 0;
  const t = todayKey();
  // A lastDate in the future (test mode stepped back) still counts as an unbroken streak.
  return S.lastDate >= addDays(t, -1) ? S.streak : 0;
}

/* ---------- content that settings and the questionnaire can change ---------- */
export function activeQuestions() {
  return QUESTIONS.filter((q) => !q.only || q.only === player);
}

/** The built-in shop is written for Lovisa. Birk's shop is the rewards Lovisa adds for him. */
export const allRewards = (): Reward[] => [...(player === 'lovisa' ? REWARDS : []), ...S.extraRewards, ...adminRewards];

/** What the other person can see of your days: points per day and what you redeemed. Never your answers. */
export const summary = () => ({ streak: streakNow(), wallet: S.wallet, life: S.life, history: S.history.slice(-14), redeemed: S.redeemed.slice(0, 20), week: S.week, prevWeek: S.prevWeek });

export function questActive(q: Quest): boolean {
  if (q.only && q.only !== player) return false;
  if (q.tag !== 'seasonal') return true;
  const d = now();
  const y = d.getFullYear();
  const from = new Date(y, XMAS_FROM.month - 1, XMAS_FROM.day);
  const until = new Date(y, XMAS_UNTIL.month - 1, XMAS_UNTIL.day, 23, 59, 59);
  return d >= from && d <= until;
}
export const activeQuests = () => QUESTS.filter(questActive);
export const questProgress = (q: Quest) => Math.min(S.quests.progress[q.id] ?? 0, q.goal);
export const claimable = () => activeQuests().filter((q) => !S.quests.claimed[q.id] && questProgress(q) >= q.goal);

/* ---------- check-in ---------- */
export function dayCalc() {
  let sum = 0;
  let wins = 0;
  const items = activeQuestions().filter((q) => S.today.answers[q.id] === 'yes');
  for (const q of items) {
    sum += q.points;
    if (q.kind === 'win') wins++;
  }
  const bonus = wins >= BONUS_AT ? BONUS : 0;
  return { sum, wins, bonus, items, total: Math.max(0, sum + bonus) };
}

export function answer(id: string, v: 'yes' | 'no') {
  S.today.answers[id] = v;
  S.today.step++;
  save();
}
export function back() {
  if (S.today.step === 0) return;
  S.today.step--;
  delete S.today.answers[activeQuestions()[S.today.step].id];
  save();
}
export function restartDay() {
  S.today = { date: todayKey(), step: 0, answers: {}, collected: false, got: 0 };
  save();
}

export interface CollectResult {
  total: number;
  trophies: Trophy[];
  readyQuests: Quest[];
}

export function collect(): CollectResult | null {
  if (S.today.collected) return null;
  const c = dayCalc();
  const before = S.life;
  const t = todayKey();
  S.streak = S.lastDate && S.lastDate >= addDays(t, -1) ? S.streak + 1 : 1;
  S.lastDate = t;
  S.wallet += c.total;
  S.life += c.total;
  S.today.collected = true;
  S.today.got = c.total;
  S.history.push({ date: t, total: c.total });
  S.history = S.history.slice(-90);
  for (const q of c.items) if (q.kind === 'win') S.week.yes[q.id] = (S.week.yes[q.id] ?? 0) + 1;
  const alreadyReady = new Set(claimable().map((q) => q.id));
  for (const q of activeQuests()) {
    if (q.question && S.today.answers[q.question] === 'yes') S.quests.progress[q.id] = Math.min((S.quests.progress[q.id] ?? 0) + 1, q.goal);
  }
  const readyQuests = claimable().filter((q) => !alreadyReady.has(q.id));
  const trophies = TROPHIES.filter((x) => before < x.at && S.life >= x.at);
  save();
  return { total: c.total, trophies, readyQuests };
}

/* ---------- quests ---------- */
export function logQuest(id: string) {
  const q = QUESTS.find((x) => x.id === id);
  if (!q || q.question) return;
  S.quests.progress[id] = Math.min((S.quests.progress[id] ?? 0) + 1, q.goal);
  save();
}
export function claimQuest(id: string): Quest | null {
  const q = QUESTS.find((x) => x.id === id);
  if (!q || S.quests.claimed[id] || questProgress(q) < q.goal) return null;
  S.quests.claimed[id] = true;
  S.wallet += q.reward;
  S.life += q.reward;
  save();
  return q;
}

/* ---------- rewards ---------- */
export function redeem(id: string): Reward | null {
  const r = allRewards().find((x) => x.id === id);
  if (!r || S.wallet < r.cost) return null;
  S.wallet -= r.cost;
  S.redeemed.unshift({ id: r.id, name: r.name, emoji: r.emoji, cost: r.cost, date: todayKey(), done: false });
  save();
  return r;
}
export function markEnjoyed(index: number) {
  if (S.redeemed[index]) S.redeemed[index].done = true;
  save();
}
export function acceptIdea(idea: RewardIdea) {
  if (!S.extraRewards.some((r) => r.id === idea.id)) {
    const { id, emoji, name, desc, cost, group } = idea;
    S.extraRewards.push({ id, emoji, name, desc, cost, group });
  }
  save();
}
export function dismissIdea(id: string) {
  if (!S.setup.dismissed.includes(id)) S.setup.dismissed.push(id);
  save();
}

/* ---------- questionnaire ---------- */
export function setAnswer(id: string, v: unknown) {
  S.setup.answers[id] = v;
  if (id === 'me_drain') resyncToday();
  save();
}
/** After the question list changes mid-day, drop answers to hidden questions and re-point the step. */
function resyncToday() {
  if (S.today.collected) return;
  const qs = activeQuestions();
  const ids = new Set(qs.map((q) => q.id));
  for (const k of Object.keys(S.today.answers)) if (!ids.has(k)) delete S.today.answers[k];
  const first = qs.findIndex((q) => !S.today.answers[q.id]);
  S.today.step = first < 0 ? qs.length : first;
}
/** Rewards typed in "Your side" go straight into the shop. */
export function syncMyRewards() {
  const rows = (S.setup.answers.you_rewards ?? []) as { name: string; cost: number }[];
  S.extraRewards = S.extraRewards.filter((r) => !r.id.startsWith('mine-'));
  rows
    .filter((r) => r.name && r.name.trim())
    .forEach((r, i) =>
      S.extraRewards.push({ id: `mine-${i}`, emoji: '🎁', name: r.name.trim(), desc: 'From me, just for you.', cost: Math.max(10, Number(r.cost) || 50), group: 'me' }),
    );
  save();
}
export function finishPart(part: Part) {
  S.setup.done[part] = true;
  if (part === 'you') syncMyRewards();
  save();
}

/* ---------- backup ---------- */
export const exportBackup = () => JSON.stringify(S);
export function importBackup(text: string): boolean {
  try {
    const parsed = JSON.parse(text);
    if (!isObj(parsed) || parsed.v !== 1) return false;
    const ok =
      typeof parsed.wallet === 'number' &&
      typeof parsed.life === 'number' &&
      typeof parsed.streak === 'number' &&
      isObj(parsed.today) &&
      isObj(parsed.quests) &&
      isObj(parsed.setup) &&
      isObj(parsed.settings) &&
      Array.isArray(parsed.redeemed) &&
      Array.isArray(parsed.extraRewards);
    if (!ok) return false;
    S = merge(fresh(), parsed);
    rollover();
    return true;
  } catch {
    return false;
  }
}
export function resetAll() {
  S = fresh();
  rollover();
}export function setSetting<K extends keyof State['settings']>(k: K, v: State['settings'][K]) {
  S.settings[k] = v;
  rollover();
}

/* ---------- together ---------- */
export function claimTeam(): boolean {
  if (S.teamClaimed === S.week.key) return false;
  S.teamClaimed = S.week.key;
  S.wallet += TEAM_REWARD;
  S.life += TEAM_REWARD;
  save();
  return true;
}
/** Points spent or returned when putting in half of a shared reward. */
export function spend(n: number) {
  S.wallet += n;
  save();
}
