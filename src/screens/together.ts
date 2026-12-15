import { S, claimTeam, spend, streakNow } from '../state';
import { CHALLENGES, PRIZE, SHARED, TEAM_REWARD, TEAM_TARGET, challengeFor, challengeScore, teamTotal } from '../data/together';
import { addPledge, fetchPledges, getRole, markPledgeDone, removePledge, type Pledge } from '../cloud';
import { esc, fmt } from '../ui';
import { partnerName, partnerSummary } from './partner';
import { daysLeftInWeek } from '../state';

const t: { rows: Pledge[]; error: string; notice: string; loading: boolean; confirm: string | null } = { rows: [], error: '', notice: '', loading: false, confirm: null };

let redraw: () => void = () => {};
export const onTogetherChange = (fn: () => void) => { redraw = fn; };

export async function loadTogether() {
  t.loading = true;
  const r = await fetchPledges();
  t.rows = r.rows;
  t.error = r.error ?? '';
  t.loading = false;
  redraw();
}

const half = (cost: number) => Math.ceil(cost / 2);
const bar = (n: number, max: number) => `<div class="bar" style="margin:8px 0"><i style="width:${Math.min(100, Math.round((n / max) * 100))}%"></i></div>`;

export function together(): string {
  const me = getRole() ?? 'lovisa';
  const n = partnerName();
  const ps = partnerSummary();
  const wk = S.week.key;
  const theirWeek = ps?.week && ps.week.key === wk ? ps.week.yes : {};

  /* weekly head-to-head */
  const c = challengeFor(wk);
  const mine = challengeScore(S.week.yes, c);
  const theirs = challengeScore(theirWeek, c);
  const lead = mine === theirs ? (mine === 0 ? 'Nobody has scored yet.' : 'All square.') : mine > theirs ? 'You are ahead.' : `${esc(n)} is ahead.`;
  let last = '';
  if (S.prevWeek.key) {
    const pc = challengeFor(S.prevWeek.key);
    const a = challengeScore(S.prevWeek.yes, pc);
    const b = ps?.prevWeek && ps.prevWeek.key === S.prevWeek.key ? challengeScore(ps.prevWeek.yes, pc) : null;
    if (b !== null && a + b > 0) last = `<p class="sub">Last week, ${esc(pc.name)}: you ${a}, ${esc(n)} ${b}. ${a === b ? 'A draw, you both win.' : a > b ? 'You won!' : `${esc(n)} won.`}</p>`;
  }
  const dl = daysLeftInWeek();
  const challenge = `<div class="card"><div class="eyebrow">This week's challenge</div>
      <b>${esc(c.emoji)} ${esc(c.name)}</b><p class="sub">${esc(c.desc)}</p>
      <div class="stats"><div class="card center"><div class="big small">${mine}</div><span class="sub">you</span></div>
        <div class="card center"><div class="big small">${ps ? theirs : '·'}</div><span class="sub">${esc(n)}</span></div></div>
      <p class="sub">${lead} ${dl === 0 ? 'Last day!' : `${dl} day${dl === 1 ? '' : 's'} left.`} ${esc(PRIZE)}</p>${last}</div>`;

  /* team goal */
  const total = teamTotal(S.week.yes) + teamTotal(theirWeek);
  const reached = total >= TEAM_TARGET;
  const claimed = S.teamClaimed === wk;
  const team = `<div class="card"><div class="eyebrow">Team goal</div>
      <b>🤝 ${TEAM_TARGET} good habits together this week</b>
      ${bar(total, TEAM_TARGET)}
      <p class="sub">${total} of ${TEAM_TARGET}: you ${teamTotal(S.week.yes)}${ps ? `, ${esc(n)} ${teamTotal(theirWeek)}` : ''}. Reach it and you both get +${TEAM_REWARD} points.</p>
      ${reached && !claimed ? `<button class="btn" data-act="t-claim">Claim +${TEAM_REWARD} points</button>` : claimed ? '<p class="sub">Claimed this week. Nice teamwork!</p>' : ''}</div>`;

  /* shared rewards */
  const list = SHARED.map((r) => {
    const rows = t.rows.filter((x) => x.shared_id === r.id);
    const my = rows.find((x) => x.who === me);
    const their = rows.find((x) => x.who !== me);
    const h = half(r.cost);
    const sure = t.confirm === r.id;
    let status: string;
    let action: string;
    if (my && their) {
      status = my.done ? `Waiting for ${esc(n)} to mark it enjoyed` : 'Unlocked! Go enjoy it together.';
      action = my.done ? '' : `<button class="buy sure" data-tdone="${my.id}">Enjoyed!</button>`;
    } else if (my) {
      status = `You put in ${fmt(my.amount)}. Waiting for ${esc(n)}.`;
      action = `<button class="buy${sure ? ' sure' : ''}" data-tcancel="${my.id}">${sure ? 'Sure?' : 'Take back'}</button>`;
    } else {
      status = their ? `${esc(n)} put in ${fmt(their.amount)}. Your turn!` : `${fmt(h)} points from each of you`;
      action = `<button class="buy${sure ? ' sure' : ''}" data-tpledge="${r.id}"${S.wallet >= h ? '' : ' disabled'}>${sure ? 'Confirm' : `Put in ${fmt(h)}`}</button>`;
    }
    return `<div class="row${my && their ? ' got' : ''}"><div class="ico">${esc(r.emoji)}</div><div class="t"><b>${esc(r.name)}</b><span>${esc(r.desc)} · ${esc(status)}</span></div>${action}</div>`;
  }).join('');
  const shared = `<div><div class="eyebrow" style="margin-bottom:8px">Rewards to unlock together</div>
      <p class="sub">Each of you puts in half the price. When both halves are in, it unlocks for you both. You have ${fmt(S.wallet)} points.</p>${list}</div>`;

  return `<div><h2>Together</h2><p class="sub">Friendly competition and shared goals with ${esc(n)}. Streak: ${streakNow()}.
      <button class="link" data-act="t-refresh">Refresh</button></p></div>
    ${t.error ? `<p class="sub err" role="alert">${esc(t.error)}</p>` : ''}${t.notice ? `<p class="sub">${esc(t.notice)}</p>` : ''}
    ${challenge}${team}${shared}`;
}

/** Handles clicks that belong to this screen. Returns a message to show as a toast, if any. */
export async function togetherClick(el: HTMLElement): Promise<string | null> {
  const d = el.dataset;
  t.error = '';
  t.notice = '';
  if (d.act === 't-refresh') { await loadTogether(); return null; }
  if (d.act === 't-claim') {
    const ok = claimTeam();
    redraw();
    return ok ? `🤝 Team bonus: +${TEAM_REWARD} points` : null;
  }
  if (d.tpledge) {
    const r = SHARED.find((x) => x.id === d.tpledge);
    if (!r) return null;
    if (t.confirm !== r.id) { t.confirm = r.id; redraw(); return null; }
    t.confirm = null;
    const h = half(r.cost);
    if (S.wallet < h) { redraw(); return null; }
    const err = await addPledge(r.id, h);
    if (err) { t.error = err; redraw(); return null; }
    spend(-h);
    await loadTogether();
    return `You put in ${fmt(h)} points for ${r.name}.`;
  }
  if (d.tcancel) {
    const row = t.rows.find((x) => x.id === d.tcancel);
    if (!row) return null;
    if (t.confirm !== row.id) { t.confirm = row.id; redraw(); return null; }
    t.confirm = null;
    const err = await removePledge(row.id);
    if (err) { t.error = err; redraw(); return null; }
    spend(row.amount);
    await loadTogether();
    return 'Points returned.';
  }
  if (d.tdone) {
    const row = t.rows.find((x) => x.id === d.tdone);
    if (!row) return null;
    const err = await markPledgeDone(row.id);
    if (err) { t.error = err; redraw(); return null; }
    await loadTogether();
    // When both of you have marked it, clear it so you can unlock it again later.
    const both = t.rows.filter((x) => x.shared_id === row.shared_id);
    if (both.length === 2 && both.every((x) => x.done)) {
      for (const x of both) await removePledge(x.id);
      await loadTogether();
    }
    return 'Enjoy!';
  }
  return null;
}

void CHALLENGES;
