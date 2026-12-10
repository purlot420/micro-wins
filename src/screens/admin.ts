import { addDays, dkey, type Redeemed } from '../state';
import { QUESTS } from '../data/quests';
import { stepsFor } from '../data/setup';
import { suggestRewards } from '../data/suggest';
import { addRewardRow, deleteRewardRow, fetchPlayers, fetchRewardRows, wipeAll, type PlayerRow, type RewardRow } from '../cloud';
import { esc, fmt } from '../ui';

type ATab = 'overview' | 'rewards' | 'answers';
const DISMISS_KEY = 'microwins:dismissed-ideas';

const adm: {
  tab: ATab;
  loading: boolean;
  error: string;
  notice: string;
  players: PlayerRow[];
  rewards: RewardRow[];
  confirmDel: string | null;
  confirmWipe: boolean;
  dismissed: string[];
} = { tab: 'overview', loading: false, error: '', notice: '', players: [], rewards: [], confirmDel: null, confirmWipe: false, dismissed: [] };

try {
  adm.dismissed = JSON.parse(localStorage.getItem(DISMISS_KEY) ?? '[]');
} catch {
  /* ignore */
}

let redraw: () => void = () => {};
export const onAdminChange = (fn: () => void) => { redraw = fn; };

export async function loadAdmin() {
  adm.loading = true;
  adm.error = '';
  redraw();
  const [p, r] = await Promise.all([fetchPlayers(), fetchRewardRows()]);
  adm.players = p.rows;
  adm.rewards = r.rows;
  adm.error = p.error || r.error || '';
  adm.loading = false;
  redraw();
}

/* ---------- helpers ---------- */
const ago = (iso: string) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.round(h / 24)} days ago`;
};

function answerText(v: unknown): string {
  if (v === undefined || v === null || v === '') return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (Array.isArray(v)) return v.map((r) => (r && typeof r === 'object' ? `${(r as { name: string }).name} (${(r as { cost: number }).cost})` : String(r))).join(', ');
  if (typeof v === 'object') {
    const o = v as Record<string, unknown>;
    if (Array.isArray(o.chips)) return [...(o.chips as string[]), o.text as string].filter(Boolean).join(', ');
    return Object.entries(o).map(([k, on]) => `${k}: ${on === false ? 'off' : 'on'}`).join(', ');
  }
  return '';
}

/* ---------- screens ---------- */
export function admin(): string {
  const tabs: [ATab, string][] = [['overview', 'Overview'], ['rewards', 'Rewards'], ['answers', 'Her answers']];
  const head = `<div class="wiz-head"><h2>Admin</h2><div><button class="link" data-act="a-refresh">Refresh</button> · <button class="link" data-act="logout">Sign out</button></div></div>
    <div class="seg">${tabs.map(([k, n]) => `<button data-atab="${k}" aria-pressed="${adm.tab === k}">${n}</button>`).join('')}</div>
    ${adm.error ? `<p class="sub err" role="alert">${esc(adm.error)}</p>` : ''}
    ${adm.notice ? `<p class="sub">${esc(adm.notice)}</p>` : ''}`;
  if (adm.loading && !adm.players.length && !adm.rewards.length) return `${head}<p class="sub center">Loading…</p>`;
  const p = adm.players[0];
  const body = adm.tab === 'rewards' ? rewardsTab(p) : !p ? noData() : adm.tab === 'answers' ? answersTab(p) : overview(p);
  return head + body + (adm.tab === 'overview' ? dangerZone() : '');
}

function dangerZone(): string {
  return `<div><div class="eyebrow" style="margin-bottom:8px">Danger zone</div>
    <div class="row"><div class="t"><b>Wipe Lovisa's data</b>
      <span>${adm.confirmWipe ? 'This erases her points, streak, answers and history, here and on her phone the next time she opens the app. Rewards you added stay. It cannot be undone.' : 'Start her over from zero. Rewards you added stay.'}</span></div>
      <button class="buy${adm.confirmWipe ? ' sure' : ''}" data-act="a-wipe">${adm.confirmWipe ? 'Yes, wipe' : 'Wipe'}</button></div>
    ${adm.confirmWipe ? '<button class="link center-link" data-act="a-wipe-cancel" style="margin-top:8px">Cancel</button>' : ''}</div>`;
}

const noData = () => `<div class="card center"><b>No data yet</b><p class="sub">Nothing has come from Lovisa's phone yet. Once she opens the app and taps Lovisa, her progress shows up here.</p></div>`;

function overview(p: PlayerRow): string {
  const d = p.data;
  const today = dkey(new Date());
  const streak = d.lastDate && d.lastDate >= addDays(today, -1) ? d.streak : 0;
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13));
  const byDay = new Map<string, number>();
  for (const h of d.history ?? []) byDay.set(h.date, h.total);
  const max = Math.max(10, ...days.map((k) => byDay.get(k) ?? 0));
  const bars = days
    .map((k) => {
      const v = byDay.get(k);
      const h = v === undefined ? 4 : Math.max(6, Math.round((Math.max(v, 0) / max) * 70));
      return `<div class="barcol" title="${k}: ${v ?? 'no check-in'}"><i style="height:${h}px" class="${v === undefined ? 'none' : ''}"></i><span>${k.slice(8)}</span></div>`;
    })
    .join('');
  const t = d.today?.date === today ? d.today : null;
  const todayLine = !t ? 'No check-in yet today.' : t.collected ? `Collected +${t.got} points.` : `In progress: question ${Math.min(t.step + 1, 14)} of 14.`;
  const quests = QUESTS.filter((q) => q.tag !== 'seasonal' || (d.quests?.progress?.[q.id] ?? 0) > 0)
    .map((q) => {
      const n = Math.min(d.quests?.progress?.[q.id] ?? 0, q.goal);
      const claimed = d.quests?.claimed?.[q.id];
      return `<div class="row"><div class="ico">${esc(q.emoji)}</div><div class="t"><b>${esc(q.name)}</b><span>${n} of ${q.goal}${claimed ? ' · claimed' : n >= q.goal ? ' · ready to claim' : ''}</span></div></div>`;
    })
    .join('');
  const rd = (d.redeemed ?? []) as Redeemed[];
  const redeemed = rd.length
    ? rd.slice(0, 20).map((r) => `<div class="row${r.done ? '' : ' got'}"><div class="ico">${esc(r.emoji)}</div><div class="t"><b>${esc(r.name)}</b><span>${esc(r.date)} · ${fmt(r.cost)} pts · ${r.done ? 'enjoyed' : 'waiting for you to give it'}</span></div></div>`).join('')
    : '<p class="sub">Nothing redeemed yet.</p>';
  const waiting = rd.filter((r) => !r.done).length;
  return `<p class="sub">Last synced ${esc(ago(p.updated_at))}${adm.players.length > 1 ? ` · showing the most recent of ${adm.players.length} phones` : ''}</p>
    <div class="stats"><div class="card center"><div class="big small">${streak}</div><span class="sub">day streak</span></div>
      <div class="card center"><div class="big small">${fmt(d.wallet ?? 0)}</div><span class="sub">to spend</span></div>
      <div class="card center"><div class="big small">${fmt(d.life ?? 0)}</div><span class="sub">lifetime</span></div></div>
    <div class="card"><b>Today</b><p class="sub">${esc(todayLine)}</p></div>
    <div><div class="eyebrow" style="margin-bottom:8px">Last 14 days</div><div class="card"><div class="bars">${bars}</div></div></div>
    <div><div class="eyebrow" style="margin-bottom:8px">Quests this week</div>${quests}</div>
    <div><div class="eyebrow" style="margin-bottom:8px">Redeemed${waiting ? ` · ${waiting} waiting` : ''}</div>${redeemed}</div>`;
}

function answersTab(p: PlayerRow): string {
  const a = p.data.setup?.answers ?? {};
  const rows = stepsFor('her')
    .map((s) => ({ s, t: answerText(a[s.id]) }))
    .filter((x) => x.t)
    .map(({ s, t }) => `<div class="sumrow"><span>${esc(s.title)}</span><b>${esc(t)}</b></div>`)
    .join('');
  return `<p class="sub">${p.data.setup?.done?.her ? 'She has finished the setup.' : 'She has not finished the setup yet.'}</p>
    <div class="card">${rows || '<p class="sub">No answers yet.</p>'}</div>`;
}

function rewardsTab(p: PlayerRow | undefined): string {
  const have = new Set(adm.rewards.map((r) => r.name.trim().toLowerCase()));
  const ideas = p ? suggestRewards(p.data.setup?.answers ?? {}).filter((i) => !have.has(i.name.trim().toLowerCase()) && !adm.dismissed.includes(i.id)) : [];
  const sugg = ideas.length
    ? `<div><div class="eyebrow" style="margin-bottom:8px">Suggested from her answers</div>${ideas
        .map(
          (r) => `<div class="row"><div class="ico">${esc(r.emoji)}</div><div class="t"><b>${esc(r.name)}</b><span>${esc(r.desc)} · ${fmt(r.cost)} pts</span></div>
          <div class="stack"><button class="buy" data-aidea="${esc(r.id)}">Add</button><button class="link" data-askip="${esc(r.id)}">Not now</button></div></div>`,
        )
        .join('')}</div>`
    : `<p class="sub">${p ? 'No new suggestions. They appear as she answers the setup.' : 'Suggestions appear once she has answered the setup.'}</p>`;
  const current = adm.rewards.length
    ? adm.rewards
        .map(
          (r) => `<div class="row"><div class="ico">${esc(r.emoji)}</div><div class="t"><b>${esc(r.name)}</b><span>${esc(r.descr)} · ${fmt(r.cost)} pts · ${esc(r.grp)}</span></div>
          <button class="buy${adm.confirmDel === r.id ? ' sure' : ''}" data-adel="${esc(r.id)}">${adm.confirmDel === r.id ? 'Sure?' : 'Remove'}</button></div>`,
        )
        .join('')
    : '<p class="sub">You have not added any rewards yet. The built-in shop is still there for her.</p>';
  return `${sugg}
    <div class="card"><b>Add your own</b>
      <div class="listrow" style="margin-top:10px;grid-template-columns:64px 1fr"><input class="field" id="a-emoji" value="🎁" aria-label="Emoji" maxlength="4"><input class="field" id="a-name" placeholder="Name, for example Breakfast in bed" aria-label="Name"></div>
      <input class="field" id="a-desc" placeholder="Short description" aria-label="Description" style="margin-bottom:8px">
      <div class="listrow" style="grid-template-columns:1fr 1fr"><input class="field" id="a-cost" type="number" inputmode="numeric" min="10" value="100" aria-label="Point cost">
        <select class="field" id="a-grp" aria-label="Group"><option value="me">From me</option><option value="us">Together</option><option value="big">Big ones</option><option value="xmas">Christmas</option></select></div>
      <button class="btn" data-act="a-add">Add reward</button></div>
    <div><div class="eyebrow" style="margin-bottom:8px">Rewards you added</div>${current}</div>`;
}

/* ---------- clicks ---------- */
const val = (id: string) => (document.getElementById(id) as HTMLInputElement | null)?.value ?? '';

/** Returns true when the click belonged to the admin page. */
export async function adminClick(el: HTMLElement): Promise<boolean> {
  const d = el.dataset;
  if (d.atab) {
    adm.tab = d.atab as ATab;
    adm.confirmDel = null;
    adm.confirmWipe = false;
    adm.notice = '';
    redraw();
    return true;
  }
  if (d.act === 'a-refresh') {
    await loadAdmin();
    return true;
  }
  if (d.act === 'a-wipe-cancel') {
    adm.confirmWipe = false;
    redraw();
    return true;
  }
  if (d.act === 'a-wipe') {
    if (!adm.confirmWipe) {
      adm.confirmWipe = true;
      redraw();
      return true;
    }
    adm.confirmWipe = false;
    const err = await wipeAll();
    adm.error = err ? `${err}. Run the wipe setup SQL in Supabase first.` : '';
    adm.notice = err ? '' : 'Wiped. Her phone resets the next time she opens the app.';
    await loadAdmin();
    return true;
  }
  if (d.askip) {
    adm.dismissed.push(d.askip);
    try {
      localStorage.setItem(DISMISS_KEY, JSON.stringify(adm.dismissed));
    } catch {
      /* ignore */
    }
    redraw();
    return true;
  }
  if (d.aidea) {
    const p = adm.players[0];
    const idea = p ? suggestRewards(p.data.setup?.answers ?? {}).find((i) => i.id === d.aidea) : undefined;
    if (!idea) return true;
    const err = await addRewardRow({ emoji: idea.emoji, name: idea.name, descr: idea.desc, cost: idea.cost, grp: idea.group });
    adm.notice = err ? '' : `Added: ${idea.name}. She sees it in her shop next time the app opens.`;
    adm.error = err ?? '';
    await loadAdmin();
    return true;
  }
  if (d.adel) {
    if (adm.confirmDel !== d.adel) {
      adm.confirmDel = d.adel;
      redraw();
      return true;
    }
    adm.confirmDel = null;
    const err = await deleteRewardRow(d.adel);
    adm.error = err ?? '';
    adm.notice = err ? '' : 'Removed.';
    await loadAdmin();
    return true;
  }
  if (d.act === 'a-add') {
    const name = val('a-name').trim();
    const cost = Math.max(10, Math.round(Number(val('a-cost')) || 0));
    if (!name) {
      adm.error = 'Give the reward a name first.';
      redraw();
      return true;
    }
    const err = await addRewardRow({ emoji: val('a-emoji').trim() || '🎁', name, descr: val('a-desc').trim(), cost, grp: val('a-grp') || 'me' });
    adm.error = err ?? '';
    adm.notice = err ? '' : `Added: ${name}. She sees it in her shop next time the app opens.`;
    await loadAdmin();
    return true;
  }
  return false;
}
