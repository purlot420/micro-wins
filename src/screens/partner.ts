import { addDays, dkey } from '../state';
import { addRewardRow, approveReward, removeReward, fetchPartnerSummary, fetchRewardRows, getRole, otherOf, wipeAll, type PartnerSummary, type RewardRow } from '../cloud';
import { esc, fmt } from '../ui';

const p: {
  loading: boolean;
  error: string;
  notice: string;
  summary: PartnerSummary | null;
  syncedAt: string;
  rewards: RewardRow[];
  confirmDel: string | null;
  confirmWipe: boolean;
  loadedAt: number;
} = { loading: false, error: '', notice: '', summary: null, syncedAt: '', rewards: [], confirmDel: null, confirmWipe: false, loadedAt: 0 };

let redraw: () => void = () => {};
export const onPartnerChange = (fn: () => void) => { redraw = fn; };

export const partnerSummary = () => p.summary;
export const partnerName = () => (otherOf(getRole()) === 'birk' ? 'Birk' : 'Lovisa');

export async function loadPartner(force = false) {
  if (!force && Date.now() - p.loadedAt < 20000) return;
  p.loading = true;
  redraw();
  const [s, r] = await Promise.all([fetchPartnerSummary(), fetchRewardRows()]);
  p.summary = s.summary;
  p.syncedAt = s.updatedAt;
  p.rewards = r.rows;
  p.error = s.error || r.error || '';
  p.loading = false;
  p.loadedAt = Date.now();
  redraw();
}

const ago = (iso: string) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.round(h / 24)} days ago`;
};

const head = (t: string) => `<div class="eyebrow" style="margin-bottom:8px">${t}</div>`;

/** The section on the Us screen: how your partner is doing, and the rewards you add for them. */
export function partner(): string {
  const n = partnerName();
  const s = p.summary;
  let body: string;
  if (!s) {
    body = `<div class="card"><p class="sub">${p.loading ? 'Loading…' : `Nothing from ${esc(n)} yet. Their days show up here once they have opened the app.`}</p></div>`;
  } else {
    const today = dkey(new Date());
    const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
    const byDay = new Map<string, number>();
    for (const h of s.history ?? []) byDay.set(h.date, h.total);
    const max = Math.max(10, ...days.map((k) => byDay.get(k) ?? 0));
    const bars = days
      .map((k) => {
        const v = byDay.get(k);
        const h = v === undefined ? 4 : Math.max(6, Math.round((Math.max(v, 0) / max) * 70));
        return `<div class="barcol" title="${k}: ${v ?? 'no check-in'}"><i style="height:${h}px" class="${v === undefined ? 'none' : ''}"></i><span>${v ?? '·'}</span></div>`;
      })
      .join('');
    const rd = s.redeemed ?? [];
    const waiting = rd.filter((r) => !r.done).length;
    const list = rd.length
      ? rd.slice(0, 8).map((r) => `<div class="row${r.done ? '' : ' got'}"><div class="ico">${esc(r.emoji)}</div><div class="t"><b>${esc(r.name)}</b><span>${esc(r.date)} · ${fmt(r.cost)} pts · ${r.done ? 'enjoyed' : 'waiting for you to give it'}</span></div></div>`).join('')
      : '<p class="sub">Nothing redeemed yet.</p>';
    body = `<div class="card"><div class="stats"><div class="center"><div class="big small">${s.streak ?? 0}</div><span class="sub">day streak</span></div></div>
        <div class="bars" style="margin-top:10px">${bars}</div><p class="sub">Points per day, last 7 days. Updated ${esc(p.syncedAt ? ago(p.syncedAt) : 'never')}.</p></div>
      <div>${head(`Redeemed${waiting ? ` · ${waiting} waiting` : ''}`)}${list}</div>`;
  }
  return `<div><h2>${esc(n)}</h2><p class="sub">You see ${esc(n)}'s points each day and what they redeemed, nothing else.
      <button class="link" data-act="p-refresh">Refresh</button></p></div>
    ${p.error ? `<p class="sub err" role="alert">${esc(p.error)}</p>` : ''}${p.notice ? `<p class="sub">${esc(p.notice)}</p>` : ''}
    ${body}${rewardsForPartner(n)}${getRole() === 'birk' ? dangerZone() : ''}`;
}

function rewardsForPartner(n: string): string {
  const pending = p.rewards.filter((r) => !r.approved);
  const live = p.rewards.filter((r) => r.approved);
  const del = (r: RewardRow) => `<button class="buy${p.confirmDel === r.id ? ' sure' : ''}" data-pdel="${esc(r.id)}">${p.confirmDel === r.id ? 'Sure?' : 'Remove'}</button>`;
  const review = pending.length
    ? `<div>${head(`Waiting for your OK · ${pending.length}`)}
        <p class="sub">Made from ${esc(n)}'s answers. ${esc(n)} cannot see these until you approve them, so fix any odd wording first.</p>
        ${pending
          .map(
            (r) => `<div class="card"><div class="listrow" style="grid-template-columns:64px 1fr"><input class="field" id="pe-emoji-${esc(r.id)}" value="${esc(r.emoji)}" aria-label="Emoji" maxlength="4"><input class="field" id="pe-name-${esc(r.id)}" value="${esc(r.name)}" aria-label="Name"></div>
              <input class="field" id="pe-desc-${esc(r.id)}" value="${esc(r.descr)}" aria-label="Description" style="margin-bottom:8px">
              <div class="listrow" style="grid-template-columns:1fr auto auto"><input class="field" id="pe-cost-${esc(r.id)}" type="number" inputmode="numeric" min="10" value="${r.cost}" aria-label="Point cost"><button class="buy sure" data-papprove="${esc(r.id)}">Approve</button>${del(r)}</div></div>`,
          )
          .join('')}</div>`
    : '';
  const current = live.length
    ? live
        .map(
          (r) => `<div class="row"><div class="ico">${esc(r.emoji)}</div><div class="t"><b>${esc(r.name)}</b><span>${esc(r.descr)} · ${fmt(r.cost)} pts · ${esc(r.grp)}${r.source === 'auto' ? ` · based on ${esc(n)}'s answers` : ''}</span></div>${del(r)}</div>`,
        )
        .join('')
    : `<p class="sub">You have not added any rewards for ${esc(n)} yet.</p>`;
  return `${review}<div>${head(`Rewards for ${esc(n)}`)}${current}</div>
    <div class="card"><b>Add a reward for ${esc(n)}</b>
      <div class="listrow" style="margin-top:10px;grid-template-columns:64px 1fr"><input class="field" id="p-emoji" value="🎁" aria-label="Emoji" maxlength="4"><input class="field" id="p-name" placeholder="Name, for example Breakfast in bed" aria-label="Name"></div>
      <input class="field" id="p-desc" placeholder="Short description" aria-label="Description" style="margin-bottom:8px">
      <div class="listrow" style="grid-template-columns:1fr 1fr"><input class="field" id="p-cost" type="number" inputmode="numeric" min="10" value="100" aria-label="Point cost">
        <select class="field" id="p-grp" aria-label="Group"><option value="me">Small</option><option value="us">Together</option><option value="big">Big ones</option><option value="xmas">Christmas</option></select></div>
      <button class="btn" data-act="p-add">Add reward</button></div>`;
}

function dangerZone(): string {
  return `<div>${head('Danger zone')}
    <div class="row"><div class="t"><b>Wipe Lovisa's data</b>
      <span>${p.confirmWipe ? 'This erases her points, streak, answers and history, here and on her phone the next time she opens the app. Rewards you added stay. It cannot be undone.' : 'Start her over from zero. Rewards you added stay.'}</span></div>
      <button class="buy${p.confirmWipe ? ' sure' : ''}" data-act="p-wipe">${p.confirmWipe ? 'Yes, wipe' : 'Wipe'}</button></div>
    ${p.confirmWipe ? '<button class="link center-link" data-act="p-wipe-cancel" style="margin-top:8px">Cancel</button>' : ''}</div>`;
}

const val = (id: string) => (document.getElementById(id) as HTMLInputElement | null)?.value ?? '';

/** Handles clicks that belong to this section. */
export async function partnerClick(el: HTMLElement): Promise<void> {
  const d = el.dataset;
  if (d.act === 'p-refresh') { p.notice = ''; return void (await loadPartner(true)); }
  if (d.act === 'p-wipe-cancel') { p.confirmWipe = false; return redraw(); }
  if (d.act === 'p-wipe') {
    if (!p.confirmWipe) { p.confirmWipe = true; return redraw(); }
    p.confirmWipe = false;
    const err = await wipeAll();
    p.error = err ? `${err}. Run the two-player setup SQL in Supabase first.` : '';
    p.notice = err ? '' : 'Wiped. Her phone resets the next time she opens the app.';
    return void (await loadPartner(true));
  }
  if (d.pdel) {
    if (p.confirmDel !== d.pdel) { p.confirmDel = d.pdel; return redraw(); }
    p.confirmDel = null;
    const row = p.rewards.find((r) => r.id === d.pdel);
    const err = row ? await removeReward(row) : null;
    p.error = err ?? '';
    p.notice = err ? '' : 'Removed.';
    return void (await loadPartner(true));
  }
  if (d.papprove) {
    const id = d.papprove;
    const name = val(`pe-name-${id}`).trim();
    if (!name) { p.error = 'The reward needs a name.'; return redraw(); }
    const err = await approveReward(id, { emoji: val(`pe-emoji-${id}`).trim() || '🎁', name, descr: val(`pe-desc-${id}`).trim(), cost: Math.max(10, Math.round(Number(val(`pe-cost-${id}`)) || 0)) });
    p.error = err ?? '';
    p.notice = err ? '' : `Approved. ${partnerName()} sees it in their shop next time the app opens.`;
    return void (await loadPartner(true));
  }
  if (d.act === 'p-add') {
    const name = val('p-name').trim();
    if (!name) { p.error = 'Give the reward a name first.'; return redraw(); }
    const cost = Math.max(10, Math.round(Number(val('p-cost')) || 0));
    const err = await addRewardRow({ emoji: val('p-emoji').trim() || '🎁', name, descr: val('p-desc').trim(), cost, grp: val('p-grp') || 'me' });
    p.error = err ?? '';
    p.notice = err ? '' : `Added: ${name}. ${partnerName()} sees it in their shop next time the app opens.`;
    return void (await loadPartner(true));
  }
}
