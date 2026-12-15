import type { Answers, Part, Step } from '../types';
import { S, allRewards, exportBackup, player } from '../state';
import { PART_INFO, STEPS, stepsFor } from '../data/setup';
import { suggestRewards } from '../data/suggest';
import { art } from '../assets';
import { esc, fmt, ui } from '../ui';
import { partner, partnerName } from './partner';
import { getAccountEmail } from '../cloud';

const PARTS: Part[] = ['her'];
const SWATCHES = ['#6B4DF5', '#E8566F', '#16A97F', '#FFB52E', '#2D9CDB', '#D6609F'];

export const isEmpty = (v: any): boolean =>
  v === undefined || v === null || v === '' ||
  (Array.isArray(v) && v.every((r) => !r || (typeof r === 'object' ? !r.name : !r))) ||
  (typeof v === 'object' && !Array.isArray(v) && 'chips' in v && v.chips.length === 0 && !v.text);

export const answered = (part: Part) => stepsFor(part).filter((s) => !isEmpty(S.setup.answers[s.id])).length;

export function ideas() {
  const have = new Set(allRewards().map((r) => r.id));
  return suggestRewards(S.setup.answers).filter((i) => !have.has(i.id) && !S.setup.dismissed.includes(i.id));
}

/* ---------- the Us screen ---------- */
export function us(): string {
  if (ui.wiz) return wizard();
  const cards = PARTS.map((p) => {
    const total = stepsFor(p).length;
    const n = answered(p);
    const done = S.setup.done[p];
    const label = done ? 'Edit' : n ? 'Continue' : 'Start';
    return `<div class="card part"><div class="t"><b>${PART_INFO[p].title}</b><span class="sub">${PART_INFO[p].blurb}</span>
      <div class="bar" style="margin-top:8px"><i style="width:${Math.round((n / total) * 100)}%"></i></div><span class="sub">${n} of ${total} answered${done ? ' · done' : ''}</span></div>
      <button class="buy sure" data-wiz="${p}">${label}</button></div>`;
  }).join('');
  return `<div><h2>Make it ours</h2><p class="sub">Answer a few questions so ${esc(partnerName())} can pick rewards you will love. ${esc(partnerName())} never sees your answers. Change any answer later.</p></div>
    ${cards}${partner()}${settings()}`;
}

function account(): string {
  if (player !== 'lovisa') return '';
  const mail = getAccountEmail();
  if (mail) return `<div class="row setting"><div class="t"><b>Your sign-in</b><span>${esc(mail)}. Sign in with it on any phone.</span></div></div>`;
  const form = ui.acct
    ? `<div class="card"><p class="sub">Choose an email and password. Then only you can open your account, even on another phone.</p>
        <label class="l" for="acct-email">Email</label><input class="field" id="acct-email" type="email" autocomplete="username" autocapitalize="none" spellcheck="false">
        <label class="l" for="acct-pass" style="margin-top:8px">Password (at least 6 characters)</label><input class="field" id="acct-pass" type="password" autocomplete="new-password">
        <button class="btn" style="margin-top:8px" data-act="acct-save">Save my sign-in</button><p class="sub">${esc(ui.acctMsg)}</p></div>`
    : '';
  return `<div class="row setting"><div class="t"><b>Create your sign-in</b><span>So only you can open your account</span></div><button class="buy" data-act="acct-open">${ui.acct ? 'Close' : 'Set up'}</button></div>${form}`;
}

function settings(): string {
  return `<div><div class="eyebrow" style="margin-bottom:8px">Settings</div>
    <div class="row setting"><div class="t"><b>Sound</b><span>Effects and music</span></div><button class="switch" role="switch" aria-checked="${S.settings.sound}" data-set="sound"><i></i></button></div>
    <div class="row setting"><div class="t"><b>Vibration</b><span>Works on some phones. <button class="link" data-act="test-haptic">Test it</button></span></div><button class="switch" role="switch" aria-checked="${S.settings.haptics}" data-set="haptics"><i></i></button></div>
    <div class="row setting"><div class="t"><b>Backup</b><span>Copy your points to keep them safe</span></div><button class="buy" data-act="backup">Open</button></div>
    ${ui.showBackup ? `<div class="card"><label class="l" for="backup-text">Your backup</label><textarea class="field" id="backup-text" rows="3" readonly>${esc(exportBackup())}</textarea><button class="btn" style="margin-top:8px" data-act="copy-backup">Copy backup</button>
      <label class="l" for="restore" style="margin-top:12px">Restore from a backup</label><textarea class="field" id="restore" rows="3" placeholder="Paste a backup here"></textarea>
      <button class="btn ghost" style="margin-top:8px" data-act="restore">Restore</button><p class="sub" id="backup-msg">${esc(ui.backupMsg)}</p></div>` : ''}
    <div class="row setting"><div class="t"><b>Test mode</b><span>Skip ahead a day to try streaks and quests. Day +${S.settings.dayOffset}</span></div>
      <div class="stack"><button class="buy" data-act="next-day">Next day</button><button class="link" data-act="reset-days">Reset</button></div></div>
    <div class="row setting"><div class="t"><b>How it works</b><span>Points, streaks and bonuses explained</span></div><button class="buy" data-go="guide">Open</button></div>
    ${account()}
    <div class="row setting"><div class="t"><b>Switch user</b><span>Go back to the Lovisa / Birk screen</span></div><button class="buy" data-act="switch-user">Switch</button></div>
    <div class="row setting"><div class="t"><b>Start over</b><span>Erases points and answers on this phone</span></div><button class="buy" data-act="reset">${ui.buying === '__reset' ? 'Confirm' : 'Reset'}</button></div></div>`;
}

/* ---------- the questionnaire ---------- */
export function wizard(): string {
  const w = ui.wiz!;
  const steps = stepsFor(w.part);
  const step = steps[w.i];
  const last = w.i === steps.length - 1;
  return `<div class="wiz-head"><button class="link" data-act="wiz-close">Close</button><span class="sub">${PART_INFO[w.part].title} · ${w.i + 1} of ${steps.length}</span></div>
    <div class="bar"><i style="width:${Math.round(((w.i + 1) / steps.length) * 100)}%"></i></div>
    <div class="wiz-q"><h2>${esc(step.title)}</h2>${step.hint ? `<p class="sub">${esc(step.hint)}</p>` : ''}</div>
    <div class="wiz-input">${input(step, S.setup.answers)}</div>
    <div class="answers"><button class="ans" data-act="wiz-prev"${w.i === 0 ? ' disabled' : ''}>Back</button><button class="ans yes" data-act="wiz-next">${last ? 'Finish' : 'Next'}</button></div>
    <button class="link center-link" data-act="wiz-next">Skip this one</button>`;
}

function input(s: Step, a: Answers): string {
  const v = a[s.id];
  switch (s.type) {
    case 'text':
      return `<input class="field" id="f-${s.id}" data-field="${s.id}" value="${esc(v ?? '')}" placeholder="${esc(s.placeholder ?? '')}" autocomplete="off">`;
    case 'longtext':
      return `<textarea class="field" id="f-${s.id}" data-field="${s.id}" rows="5" placeholder="${esc(s.placeholder ?? '')}">${esc(v ?? '')}</textarea>`;
    case 'chips': {
      const sel: string[] = v?.chips ?? [];
      return `<div class="chips">${(s.options ?? []).map((o) => `<button aria-pressed="${sel.includes(o)}" data-chip="${s.id}|${esc(o)}">${esc(o)}</button>`).join('')}</div>
        <label class="l" for="t-${s.id}" style="margin-top:14px">Anything else?</label><input class="field" id="t-${s.id}" data-chiptext="${s.id}" value="${esc(v?.text ?? '')}" autocomplete="off">`;
    }
    case 'pick':
      return `<div class="stackcol">${(s.options ?? []).map((o) => `<button class="ans${v === o ? ' yes' : ''}" data-pick="${s.id}|${esc(o)}" aria-pressed="${v === o}">${esc(o)}</button>`).join('')}</div>`;
    case 'yesno':
      return `<div class="answers"><button class="ans${v === 'yes' ? ' yes' : ''}" data-yesno="${s.id}|yes">Yes</button><button class="ans${v === 'no' ? ' yes' : ''}" data-yesno="${s.id}|no">No</button></div>`;
    case 'colour': {
      const c = v || SWATCHES[0];
      return `<div class="chips">${SWATCHES.map((sw) => `<button class="swatch" style="background:${sw}" aria-label="${sw}" aria-pressed="${c === sw}" data-colour="${s.id}|${sw}"></button>`).join('')}</div>
        <label class="l" for="f-${s.id}" style="margin-top:14px">Or pick any colour</label><input class="field colour" type="color" id="f-${s.id}" data-field="${s.id}" value="${esc(c)}">`;
    }
    case 'time':
      return `<input class="field" type="time" id="f-${s.id}" data-field="${s.id}" value="${esc(v ?? '20:00')}">`;
    case 'number':
      return `<input class="field" type="number" inputmode="numeric" min="0" id="f-${s.id}" data-field="${s.id}" value="${esc(v ?? '')}">`;
    case 'date':
      return `<input class="field" type="date" id="f-${s.id}" data-field="${s.id}" value="${esc(v ?? '')}">`;
    case 'toggles': {
      const cur: Record<string, boolean> = v ?? {};
      return (s.options ?? [])
        .map((o) => `<div class="row setting"><div class="t"><b>${esc(o)}</b></div><button class="switch" role="switch" aria-checked="${cur[o] !== false}" data-toggle="${s.id}|${esc(o)}"><i></i></button></div>`)
        .join('');
    }
    case 'list': {
      const rows: { name: string; cost: number }[] = v?.length ? v : [{ name: '', cost: 50 }];
      return `${rows.map((r, i) => `<div class="listrow"><input class="field" data-list="${s.id}|${i}|name" value="${esc(r.name)}" placeholder="15-minute massage" aria-label="Reward name"><input class="field cost" type="number" inputmode="numeric" min="10" data-list="${s.id}|${i}|cost" value="${esc(r.cost)}" aria-label="Point cost"><button class="link" data-listdel="${s.id}|${i}" aria-label="Remove">✕</button></div>`).join('')}
        <button class="btn ghost" data-listadd="${s.id}">Add another reward</button>`;
    }
    case 'confirm': {
      const rows = STEPS.filter((x) => x.part === 'her' && !isEmpty(a[x.id]))
        .map((x) => {
          const val = a[x.id];
          const text = typeof val === 'string' ? val : val?.chips ? [...val.chips, val.text].filter(Boolean).join(', ') : '';
          return text ? `<div class="sumrow"><span>${esc(x.title)}</span><b>${esc(text)}</b></div>` : '';
        })
        .join('');
      return `<div class="card">${rows || '<p class="sub">Nothing filled in yet. You can add things below.</p>'}</div>
        <button class="btn ghost" data-act="wiz-edit-her">Change something</button>`;
    }
  }
}
