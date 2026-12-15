import { createClient } from '@supabase/supabase-js';
import type { Reward, RewardGroup, Role } from './types';
import { suggestRewards } from './data/suggest';
import { S, adoptRemote, onSave, resetAll, setAdminRewards, summary, type Redeemed } from './state';

/* Both values are meant to be public. Row-level rules in Supabase decide who can read or write what. */
const URL = 'https://xhqqorfgwfziobfdepoz.supabase.co';
const KEY = 'sb_publishable_hxK-fe1v8XTaabitusXW2A_2EC-PMJz';

export const sb = createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true } });

export type { Role };
export const otherOf = (r: Role | null): Role => (r === 'birk' ? 'lovisa' : 'birk');
const ROLE_KEY = 'microwins:role';
const REWARD_CACHE = 'microwins:adminrewards';
const cacheKey = () => (getRole() === 'birk' ? `${REWARD_CACHE}:birk` : REWARD_CACHE);

export const getRole = (): Role | null => {
  try {
    const r = localStorage.getItem(ROLE_KEY);
    return r === 'lovisa' || r === 'birk' ? r : null;
  } catch {
    return null;
  }
};
export const setRole = (r: Role | null) => {
  try {
    if (r) localStorage.setItem(ROLE_KEY, r);
    else localStorage.removeItem(ROLE_KEY);
  } catch {
    /* ignore */
  }
};

const msg = (e: unknown) => (e && typeof e === 'object' && 'message' in e ? String((e as { message: unknown }).message) : 'Something went wrong.');

/* ---------- Both players: sync your own data, read the rewards your partner added for you ---------- */
export interface RewardRow {
  id: string;
  emoji: string;
  name: string;
  descr: string;
  cost: number;
  grp: string;
  for_who: string;
  added_by: string;
  source: string;
  approved: boolean;
  created_at: string;
}
const toReward = (r: RewardRow): Reward => ({ id: `admin-${r.id}`, emoji: r.emoji, name: r.name, desc: r.descr, cost: r.cost, group: (r.grp as RewardGroup) || 'me', auto: r.source === 'auto' });

let pushTimer: number | undefined;
let signedIn = false;

async function pushNow() {
  if (!signedIn) return;
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return;
  const who = getRole();
  const at = new Date().toISOString();
  await sb.from('player_state').upsert({ user_id: u.user.id, who, data: S, updated_at: at });
  if (who) await sb.from('player_summary').upsert({ who, summary: summary(), updated_at: at });
}

const RESET_SEEN = 'microwins:resetseen';

/**
 * Birk can wipe her data from the admin page. That sets a reset time in the cloud.
 * When her app sees a reset time it has not handled yet, it erases its own data too. Returns true if it did.
 */
export async function checkReset(): Promise<boolean> {
  if (getRole() !== 'lovisa') return false;
  try {
    const { data, error } = await sb.from('app_control').select('reset_at').eq('id', 1).maybeSingle();
    if (error) return false;
    const at = data?.reset_at ? Date.parse(data.reset_at) : 0;
    const raw = localStorage.getItem(RESET_SEEN);
    // First time on this phone: remember the current reset so an old one does not wipe a fresh install.
    if (raw === null) {
      localStorage.setItem(RESET_SEEN, String(at));
      return false;
    }
    if (at > Number(raw)) {
      localStorage.setItem(RESET_SEEN, String(at));
      resetAll();
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function startPlayer(role: Role): Promise<string | null> {
  try {
    signedIn = false;
    const { data } = await sb.auth.getSession();
    const sess = data.session;
    if (role === 'lovisa') {
      // If Birk was signed in on this browser, switch to a fresh anonymous session for her.
      if (sess && !sess.user.is_anonymous && (await isAdminUser())) await sb.auth.signOut();
      if (!(await sb.auth.getSession()).data.session) {
        const r = await sb.auth.signInAnonymously();
        if (r.error) return r.error.message;
      }
    } else if (!(await adminSession())) {
      return 'Please sign in first.';
    }
    const cur = (await sb.auth.getSession()).data.session?.user;
    accountMail = cur && !cur.is_anonymous ? cur.email ?? null : null;
    signedIn = true;
    await checkReset();
    const uid = (await sb.auth.getUser()).data.user?.id;
    if (uid) {
      const { data: row } = await sb.from('player_state').select('data').eq('user_id', uid).maybeSingle();
      const remote = row?.data as { updatedAt?: number } | undefined;
      if (remote && (remote.updatedAt ?? 0) > S.updatedAt) adoptRemote(remote);
    }
    onSave(() => {
      clearTimeout(pushTimer);
      pushTimer = window.setTimeout(() => void pushNow().catch(() => {}), 1500);
    });
    void pushNow().catch(() => {});
    return null;
  } catch (e) {
    return msg(e);
  }
}

export function cachedRewards() {
  try {
    const raw = localStorage.getItem(cacheKey());
    if (raw) setAdminRewards((JSON.parse(raw) as RewardRow[]).map(toReward));
  } catch {
    /* ignore */
  }
}

/** Fetch the rewards your partner added for you. Falls back to the saved copy when offline. */
export async function refreshAdminRewards(): Promise<boolean> {
  try {
    const { data, error } = await sb.from('admin_rewards').select('*').eq('for_who', getRole() ?? 'lovisa').eq('removed', false).eq('approved', true).order('created_at');
    if (error || !data) return false;
    setAdminRewards((data as RewardRow[]).map(toReward));
    try {
      localStorage.setItem(cacheKey(), JSON.stringify(data));
    } catch {
      /* ignore */
    }
    return true;
  } catch {
    return false;
  }
}

/* ---------- Birk: sign in and manage ---------- */
/** Is the signed-in person Birk? Decided by the database, so nobody can fake it. */
export async function isAdminUser(): Promise<boolean> {
  try {
    const { data, error } = await sb.rpc('is_admin');
    return !error && data === true;
  } catch {
    return false;
  }
}

export async function adminSession(): Promise<boolean> {
  const { data } = await sb.auth.getSession();
  return !!data.session && !data.session.user.is_anonymous && (await isAdminUser());
}

/* ---------- Lovisa's own sign-in, so only she can open her account ---------- */
let accountMail: string | null = null;
export const getAccountEmail = () => accountMail;

/** Turn her anonymous account into one with an email and password. Her points stay where they are. */
export async function createAccount(email: string, password: string): Promise<string | null> {
  try {
    const { data, error } = await sb.auth.updateUser({ email: email.trim(), password });
    if (error) return error.message;
    const u = data.user;
    if (u && !u.is_anonymous && u.email) {
      accountMail = u.email;
      return null;
    }
    return 'Check your email and tap the link to finish. Then sign in with it next time.';
  } catch (e) {
    return msg(e);
  }
}

export async function loginPlayer(role: Role, email: string, password: string): Promise<string | null> {
  const err = await login(email, password);
  if (err) return err;
  const admin = await isAdminUser();
  if (admin !== (role === 'birk')) {
    await sb.auth.signOut();
    return role === 'birk' ? 'That account is not Birk.' : 'That is not a Lovisa account.';
  }
  return null;
}

export async function login(email: string, password: string): Promise<string | null> {
  try {
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    return error ? (error.message === 'Invalid login credentials' ? 'That email or password is not right.' : error.message) : null;
  } catch (e) {
    return msg(e);
  }
}

export async function logout() {
  try {
    await sb.auth.signOut();
  } catch {
    /* ignore */
  }
}

export interface PartnerSummary {
  streak: number;
  wallet: number;
  life: number;
  history: { date: string; total: number }[];
  redeemed: Redeemed[];
  week?: { key: string; yes: Record<string, number>; clean?: Record<string, number> };
  prevWeek?: { key: string; yes: Record<string, number>; clean?: Record<string, number> };
}

/** What your partner shares: points per day and what they redeemed. */
export async function fetchPartnerSummary(): Promise<{ summary: PartnerSummary | null; updatedAt: string; error: string | null }> {
  try {
    const { data, error } = await sb.from('player_summary').select('summary, updated_at').eq('who', otherOf(getRole())).maybeSingle();
    return { summary: (data?.summary as PartnerSummary) ?? null, updatedAt: data?.updated_at ?? '', error: error ? error.message : null };
  } catch (e) {
    return { summary: null, updatedAt: '', error: msg(e) };
  }
}

/** The rewards you have added for your partner. */
export async function fetchRewardRows(): Promise<{ rows: RewardRow[]; error: string | null }> {
  try {
    const { data, error } = await sb.from('admin_rewards').select('*').eq('for_who', otherOf(getRole())).eq('removed', false).order('created_at');
    return { rows: (data as RewardRow[]) ?? [], error: error ? error.message : null };
  } catch (e) {
    return { rows: [], error: msg(e) };
  }
}

export async function wipeAll(): Promise<string | null> {
  try {
    const a = await sb.from('app_control').upsert({ id: 1, reset_at: new Date().toISOString() });
    if (a.error) return a.error.message;
    const b = await sb.from('player_state').delete().or('who.is.null,who.eq.lovisa');
    if (b.error) return b.error.message;
    const c = await sb.from('player_summary').delete().eq('who', 'lovisa');
    return c.error ? c.error.message : null;
  } catch (e) {
    return msg(e);
  }
}

export async function addRewardRow(r: { emoji: string; name: string; descr: string; cost: number; grp: string }): Promise<string | null> {
  try {
    const { error } = await sb.from('admin_rewards').insert({ ...r, for_who: otherOf(getRole()), added_by: getRole() });
    return error ? error.message : null;
  } catch (e) {
    return msg(e);
  }
}

/** Approve an idea, with any wording fixes, so it reaches your partner's shop. */
export async function approveReward(id: string, edit: { emoji: string; name: string; descr: string; cost: number }): Promise<string | null> {
  try {
    const { error } = await sb.from('admin_rewards').update({ ...edit, approved: true }).eq('id', id);
    return error ? error.message : null;
  } catch (e) {
    return msg(e);
  }
}

export async function removeReward(row: RewardRow): Promise<string | null> {
  try {
    // Ideas made from answers are hidden, not deleted, so they are never made again.
    const { error } = row.source === 'auto' ? await sb.from('admin_rewards').update({ removed: true }).eq('id', row.id) : await sb.from('admin_rewards').delete().eq('id', row.id);
    return error ? error.message : null;
  } catch (e) {
    return msg(e);
  }
}

/** Turn your own answers into reward ideas. They wait for your partner to read, fix and approve before they reach your shop. */
export async function syncIdeas(): Promise<boolean> {
  const role = getRole();
  if (!role || !signedIn) return false;
  try {
    const ideas = suggestRewards(S.setup.answers);
    if (!ideas.length) return false;
    const { data, error } = await sb.from('admin_rewards').select('idea_key').eq('for_who', role).not('idea_key', 'is', null);
    if (error) return false;
    const have = new Set((data ?? []).map((r) => r.idea_key as string));
    const rows = ideas
      .filter((i) => !have.has(i.id))
      .map((i) => ({ emoji: i.emoji, name: i.name, descr: i.desc, cost: i.cost, grp: i.group, for_who: role, added_by: role, source: 'auto', approved: false, idea_key: i.id }));
    if (!rows.length) return false;
    const r = await sb.from('admin_rewards').upsert(rows, { onConflict: 'for_who,idea_key', ignoreDuplicates: true });
    return !r.error;
  } catch {
    return false;
  }
}

/* ---------- shared rewards: each person puts in half ---------- */
export interface Pledge {
  id: string;
  shared_id: string;
  who: Role;
  amount: number;
  done: boolean;
}

export async function fetchPledges(): Promise<{ rows: Pledge[]; error: string | null }> {
  try {
    const { data, error } = await sb.from('shared_pledges').select('*').order('created_at');
    return { rows: (data as Pledge[]) ?? [], error: error ? error.message : null };
  } catch (e) {
    return { rows: [], error: msg(e) };
  }
}
export async function addPledge(sharedId: string, amount: number): Promise<string | null> {
  try {
    const { error } = await sb.from('shared_pledges').insert({ shared_id: sharedId, who: getRole(), amount });
    return error ? error.message : null;
  } catch (e) {
    return msg(e);
  }
}
export async function removePledge(id: string): Promise<string | null> {
  try {
    const { error } = await sb.from('shared_pledges').delete().eq('id', id);
    return error ? error.message : null;
  } catch (e) {
    return msg(e);
  }
}
export async function markPledgeDone(id: string): Promise<string | null> {
  try {
    const { error } = await sb.from('shared_pledges').update({ done: true }).eq('id', id);
    return error ? error.message : null;
  } catch (e) {
    return msg(e);
  }
}
