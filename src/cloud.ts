import { createClient } from '@supabase/supabase-js';
import type { Reward, RewardGroup } from './types';
import { S, adoptRemote, onSave, resetAll, setAdminRewards } from './state';

/* Both values are meant to be public. Row-level rules in Supabase decide who can read or write what. */
const URL = 'https://xhqqorfgwfziobfdepoz.supabase.co';
const KEY = 'sb_publishable_hxK-fe1v8XTaabitusXW2A_2EC-PMJz';

export const sb = createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true } });

export type Role = 'lovisa' | 'birk';
const ROLE_KEY = 'microwins:role';
const REWARD_CACHE = 'microwins:adminrewards';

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

/* ---------- Lovisa: anonymous session, sync her data, read Birk's rewards ---------- */
export interface RewardRow {
  id: string;
  emoji: string;
  name: string;
  descr: string;
  cost: number;
  grp: string;
  created_at: string;
}
const toReward = (r: RewardRow): Reward => ({ id: `admin-${r.id}`, emoji: r.emoji, name: r.name, desc: r.descr, cost: r.cost, group: (r.grp as RewardGroup) || 'me' });

let pushTimer: number | undefined;
let signedIn = false;

async function pushNow() {
  if (!signedIn) return;
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return;
  await sb.from('player_state').upsert({ user_id: u.user.id, data: S, updated_at: new Date().toISOString() });
}

const RESET_SEEN = 'microwins:resetseen';

/**
 * Birk can wipe her data from the admin page. That sets a reset time in the cloud.
 * When her app sees a reset time it has not handled yet, it erases its own data too. Returns true if it did.
 */
export async function checkReset(): Promise<boolean> {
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

export async function startLovisa(): Promise<string | null> {
  try {
    const { data } = await sb.auth.getSession();
    // If Birk was signed in on this browser, switch to a fresh anonymous session for her.
    if (data.session && !data.session.user.is_anonymous) await sb.auth.signOut();
    if (!(await sb.auth.getSession()).data.session) {
      const r = await sb.auth.signInAnonymously();
      if (r.error) return r.error.message;
    }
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
    const raw = localStorage.getItem(REWARD_CACHE);
    if (raw) setAdminRewards((JSON.parse(raw) as RewardRow[]).map(toReward));
  } catch {
    /* ignore */
  }
}

/** Fetch rewards Birk added. Falls back to the saved copy when offline. */
export async function refreshAdminRewards(): Promise<boolean> {
  try {
    const { data, error } = await sb.from('admin_rewards').select('*').order('created_at');
    if (error || !data) return false;
    setAdminRewards((data as RewardRow[]).map(toReward));
    try {
      localStorage.setItem(REWARD_CACHE, JSON.stringify(data));
    } catch {
      /* ignore */
    }
    return true;
  } catch {
    return false;
  }
}

/* ---------- Birk: sign in and manage ---------- */
export async function adminSession(): Promise<boolean> {
  const { data } = await sb.auth.getSession();
  return !!data.session && !data.session.user.is_anonymous;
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

export interface PlayerRow {
  user_id: string;
  updated_at: string;
  data: import('./state').State;
}

export async function fetchPlayers(): Promise<{ rows: PlayerRow[]; error: string | null }> {
  try {
    const { data, error } = await sb.from('player_state').select('*').order('updated_at', { ascending: false });
    return { rows: (data as PlayerRow[]) ?? [], error: error ? error.message : null };
  } catch (e) {
    return { rows: [], error: msg(e) };
  }
}

export async function fetchRewardRows(): Promise<{ rows: RewardRow[]; error: string | null }> {
  try {
    const { data, error } = await sb.from('admin_rewards').select('*').order('created_at');
    return { rows: (data as RewardRow[]) ?? [], error: error ? error.message : null };
  } catch (e) {
    return { rows: [], error: msg(e) };
  }
}

/** Erase her saved data in the cloud and tell her phone to erase its copy next time it opens. */
export async function wipeAll(): Promise<string | null> {
  try {
    const a = await sb.from('app_control').upsert({ id: 1, reset_at: new Date().toISOString() });
    if (a.error) return a.error.message;
    const b = await sb.from('player_state').delete().neq('user_id', '00000000-0000-0000-0000-000000000000');
    return b.error ? b.error.message : null;
  } catch (e) {
    return msg(e);
  }
}

export async function addRewardRow(r: { emoji: string; name: string; descr: string; cost: number; grp: string }): Promise<string | null> {
  try {
    const { error } = await sb.from('admin_rewards').insert(r);
    return error ? error.message : null;
  } catch (e) {
    return msg(e);
  }
}

export async function deleteRewardRow(id: string): Promise<string | null> {
  try {
    const { error } = await sb.from('admin_rewards').delete().eq('id', id);
    return error ? error.message : null;
  } catch (e) {
    return msg(e);
  }
}
