import './style.css';
import {
  S, setPlayer, save, rollover, activeQuestions, answer, back, restartDay, collect, logQuest, claimQuest, redeem,
  markEnjoyed, setAnswer, finishPart, setSetting, exportBackup, importBackup, resetAll,
  streakNow, todayKey, allRewards, claimable,
} from './state';
import { stepsFor } from './data/setup';
import { checkOrder, QUESTIONS } from './data/questions';
import { MOTIVATORS } from './data/ticker';
import { ui, esc, type Tab } from './ui';
import { tonight } from './screens/tonight';
import { quests } from './screens/quests';
import { guide } from './screens/guide';
import { together, togetherClick, loadTogether, onTogetherChange } from './screens/together';
import { rewards } from './screens/rewards';
import { trophies } from './screens/trophies';
import { us, isEmpty } from './screens/us';
import { gate, loginForm } from './screens/gate';
import { loadPartner, onPartnerChange, partnerClick, partnerName } from './screens/partner';
import { adminSession, cachedRewards, checkReset, createAccount, getRole, loginPlayer, logout, refreshAdminRewards, setRole, startPlayer, syncIdeas } from './cloud';
import { sfx, setMusic, unlockAudio } from './fx/sound';
import { haptic } from './fx/haptics';
import { fitAll } from './fx/pixel';
import { applyBackgrounds, applyFrames } from './frames';
import { enter, pop, countUp, burst, burstFrom, bounceIn } from './fx/tween';
import type { Part, Role } from './types';

const $ = (id: string) => document.getElementById(id)!;
const VIEWS: Record<Tab, () => string> = { tonight, quests, guide, together, rewards, trophies, us };
const TABS: [Tab, string, string][] = [
  ['tonight', 'Tonight', '<path d="M20 14a8 8 0 1 1-10-10 6.5 6.5 0 0 0 10 10z"/>'],
  ['quests', 'Quests', '<path d="M5 21V4M5 4h12l-3 4 3 4H5"/>'],
  ['together', 'Together', '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.5 3-6 6-6s6 2.5 6 6M15 14c3 0 6 2 6 5"/>'],
  ['rewards', 'Rewards', '<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v7h14v-7M12 8v12M12 8c-2 0-4-1-4-3s3-2 4 3c1-5 4-5 4-3s-2 3-4 3z"/>'],
  ['trophies', 'Trophies', '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 20h8"/>'],
  ['us', 'Us', '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>'],
];

let busy = false;
let toastTimer: number | undefined;
/** Which part of the app is showing: the who-are-you screen, Birk's sign-in, or the app itself (the same for both). */
let mode: 'gate' | 'login' | 'play' = 'gate';
let loginAs: Role = 'birk';

function toast(msg: string) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('show'), 2800);
}

function header() {
  $('wallet').textContent = String(S.wallet);
  $('streak').textContent = String(streakNow());
  const name = (S.setup.answers.me_name as string | undefined)?.trim();
  $('hello').textContent = `Hi ${name || (getRole() === 'birk' ? 'Birk' : 'Lovisa')}!`;
  $('dateline').textContent = new Date(todayKey().replace(/-/g, '/')).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
}

function render(opts: { animate?: boolean; keepScroll?: boolean } = {}) {
  const screen = $('screen');
  const top = screen.scrollTop;
  document.body.dataset.mode = mode;
  if (mode !== 'play') {
    screen.innerHTML = mode === 'gate' ? gate() : loginForm(loginAs);
    screen.scrollTop = opts.keepScroll ? top : 0;
    $('nav').innerHTML = '';
    return;
  }
  header();
  screen.innerHTML = VIEWS[ui.tab]();
  screen.scrollTop = opts.keepScroll ? top : 0;
  $('nav').innerHTML = TABS.map(
    ([k, label, icon]) => `<button data-go="${k}"${ui.tab === k ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>${label}${k === 'quests' && claimable().length ? '<i class="dot"></i>' : ''}</button>`,
  ).join('');
  fitAll(screen);
  if (opts.animate !== false) enter(screen);
  const big = document.getElementById('total-big') ?? document.getElementById('got-big');
  if (big && opts.animate !== false) countUp(big, Number(big.dataset.to), '+', () => sfx('points_tick', { rate: 1 + Math.random() * 0.4, vary: false }));
}

function go(tab: Tab) {
  ui.tab = tab;
  if (tab === 'us') void loadPartner();
  if (tab === 'together') { void loadPartner(); void loadTogether(); }
  ui.buying = null;
  ui.wiz = null;
  sfx('tab_switch');
  render();
}

/* ---------- check-in ---------- */
function onAnswer(btn: HTMLElement, v: 'yes' | 'no') {
  if (busy) return;
  busy = true;
  const qs = activeQuestions();
  const q = qs[S.today.step];
  if (v === 'yes') {
    let combo = 0;
    for (let i = S.today.step - 1; i >= 0 && S.today.answers[qs[i].id] === 'yes'; i--) combo++;
    sfx(q.kind === 'win' ? 'answer_yes' : 'answer_drain', { rate: 1 + Math.min(combo, 8) * 0.06 });
    if (q.kind === 'win') {
      haptic('light');
      pop(btn);
      burstFrom(btn, 10);
    }
  } else {
    sfx('answer_no');
  }
  window.setTimeout(() => {
    answer(q.id, v);
    render();
    busy = false;
  }, v === 'yes' ? 230 : 120);
}

function onCollect() {
  const r = collect();
  if (!r) return;
  render();
  sfx('points_collect');
  haptic('success');
  if (r.total > 0) burst(window.innerWidth / 2, window.innerHeight * 0.4, 26);
  if (S.today.got && r.total >= 10) window.setTimeout(() => sfx('streak_up'), 500);
  const notes: string[] = [];
  r.trophies.forEach((t) => notes.push(`${t.emoji} Trophy unlocked: ${t.name}`));
  r.readyQuests.forEach((q) => notes.push(`${q.emoji} Quest ready: ${q.name}`));
  if (r.trophies.length) window.setTimeout(() => { sfx('trophy_unlock'); haptic('long'); }, 900);
  if (notes.length) window.setTimeout(() => toast(notes[0]), 700);
}

/* ---------- questionnaire ---------- */
function wizNext() {
  const w = ui.wiz;
  if (!w) return;
  const steps = stepsFor(w.part);
  if (w.i < steps.length - 1) {
    w.i++;
    render({ animate: true });
    return;
  }
  finishPart(w.part);
  void refreshIdeas();
  const back = w.returnTo;
  ui.wiz = back ? { part: back.part, i: back.i } : null;
  if (!back) ui.tab = 'tonight';
  sfx('quest_claim');
  haptic('success');
  render();
  if (!back) toast(`All set. ${partnerName()} can now pick rewards for you.`);
}

/* ---------- clicks ---------- */
document.addEventListener('pointerdown', unlockAudio, { once: true });

document.addEventListener('click', (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('button, [data-go]');
  if (!el) return;
  const d = el.dataset;

  /* who is using the app */
  if (d.act === 'pick-lovisa') return void enterLovisa();
  if (d.act === 'pick-birk') return void enterBirk();
  if (d.act === 'pick-lovisa-login') { loginAs = 'lovisa'; mode = 'login'; render(); $('login-email').focus(); return; }
  if (d.act === 'acct-open') { ui.acct = !ui.acct; ui.acctMsg = ''; return render({ keepScroll: true, animate: false }); }
  if (d.act === 'acct-save') return void saveAccount();
  if (d.act === 'gate-back') { mode = 'gate'; return render(); }
  if (d.act === 'logout') return void leaveAdmin();
  if (d.act === 'switch-user') { setRole(null); mode = 'gate'; return render(); }
  if (mode !== 'play') return;
  if (d.act?.startsWith('p-') || d.pdel || d.papprove) return void partnerClick(el);
  if (d.act?.startsWith('t-') || d.tpledge || d.tcancel || d.tdone) return void togetherClick(el).then((m) => { if (m) { sfx('quest_claim'); haptic('success'); toast(m); } });

  if (d.go) return go(d.go as Tab);
  if (d.ans) return onAnswer(el, d.ans as 'yes' | 'no');
  if (d.gf) { ui.gfilter = d.gf as 'win' | 'drain'; sfx('ui_tap'); return render({ keepScroll: true, animate: false }); }
  if (d.rf) { ui.rfilter = d.rf; ui.buying = null; sfx('ui_tap'); return render({ keepScroll: true, animate: false }); }
  if (d.buy) {
    if (ui.buying !== d.buy) { ui.buying = d.buy; sfx('ui_tap'); return render({ keepScroll: true, animate: false }); }
    const r = redeem(d.buy);
    ui.buying = null;
    if (!r) { sfx('denied'); return render({ keepScroll: true, animate: false }); }
    sfx('chest_open');
    window.setTimeout(() => sfx('reward_redeem'), 450);
    haptic('medium');
    render({ keepScroll: true, animate: false });
    burst(window.innerWidth / 2, window.innerHeight * 0.45, 20, ['🎁', '✨', '⭐']);
    return toast(`${r.emoji} Redeemed: ${r.name}. Go enjoy it!`);
  }
  if (d.enjoyed) { markEnjoyed(Number(d.enjoyed)); sfx('toast'); return render({ keepScroll: true, animate: false }); }
  if (d.qlog) { logQuest(d.qlog); sfx('quest_progress'); haptic('light'); render({ keepScroll: true, animate: false }); return toast('Logged. Nice one!'); }
  if (d.qclaim) {
    const q = claimQuest(d.qclaim);
    if (!q) return;
    sfx('quest_claim');
    haptic('success');
    render({ keepScroll: true, animate: false });
    burst(window.innerWidth / 2, window.innerHeight * 0.45, 24);
    return toast(`${q.emoji} Quest complete: +${q.reward} points`);
  }
  if (d.set) {
    const k = d.set as 'sound' | 'haptics';
    setSetting(k, !S.settings[k]);
    if (k === 'sound' && !S.settings.sound) setMusic(false);
    if (k === 'haptics' && S.settings.haptics) haptic('medium');
    return render({ keepScroll: true, animate: false });
  }

  /* wizard */
  if (d.wiz) {
    const part = d.wiz as Part;
    const steps = stepsFor(part);
    const firstOpen = steps.findIndex((s) => isEmpty(S.setup.answers[s.id]));
    ui.wiz = { part, i: S.setup.done[part] || firstOpen < 0 ? 0 : firstOpen };
    sfx('ui_tap');
    return render();
  }
  if (d.chip) {
    const [id, opt] = d.chip.split('|');
    const cur = (S.setup.answers[id] as { chips: string[]; text: string }) ?? { chips: [], text: '' };
    const chips = cur.chips.includes(opt) ? cur.chips.filter((c) => c !== opt) : [...cur.chips, opt];
    setAnswer(id, { chips, text: cur.text });
    sfx('ui_tap');
    haptic('light');
    return render({ keepScroll: true, animate: false });
  }
  if (d.pick) { const [id, opt] = d.pick.split('|'); setAnswer(id, opt); sfx('ui_tap'); return render({ keepScroll: true, animate: false }); }
  if (d.yesno) { const [id, v] = d.yesno.split('|'); setAnswer(id, v); sfx('ui_tap'); return render({ keepScroll: true, animate: false }); }
  if (d.colour) { const [id, c] = d.colour.split('|'); setAnswer(id, c); sfx('ui_tap'); return render({ keepScroll: true, animate: false }); }
  if (d.toggle) {
    const [id, opt] = d.toggle.split('|');
    const cur = { ...((S.setup.answers[id] as Record<string, boolean>) ?? {}) };
    cur[opt] = cur[opt] === false;
    setAnswer(id, cur);
    sfx('ui_tap');
    return render({ keepScroll: true, animate: false });
  }
  if (d.listadd) {
    const rows = [...((S.setup.answers[d.listadd] as { name: string; cost: number }[]) ?? [{ name: '', cost: 50 }])];
    rows.push({ name: '', cost: 50 });
    setAnswer(d.listadd, rows);
    return render({ keepScroll: true, animate: false });
  }
  if (d.listdel) {
    const [id, i] = d.listdel.split('|');
    const rows = [...((S.setup.answers[id] as { name: string; cost: number }[]) ?? [])];
    rows.splice(Number(i), 1);
    setAnswer(id, rows);
    return render({ keepScroll: true, animate: false });
  }

  switch (d.act) {
    case 'back': sfx('ui_tap'); back(); return render({ animate: true });
    case 'again': restartDay(); sfx('ui_tap'); return render();
    case 'collect': return onCollect();
    case 'wiz-close': ui.wiz = null; void refreshIdeas(); return render();
    case 'wiz-prev': if (ui.wiz && ui.wiz.i > 0) { ui.wiz.i--; render(); } return;
    case 'wiz-next': sfx('ui_tap'); return wizNext();
    case 'wiz-edit-her': if (ui.wiz) { ui.wiz = { part: 'her', i: 0, returnTo: { part: ui.wiz.part, i: ui.wiz.i } }; render(); } return;
    case 'test-haptic': haptic('success'); toast('If you felt that, vibration works on this phone.'); return;
    case 'backup': ui.showBackup = !ui.showBackup; ui.backupMsg = ''; return render({ keepScroll: true, animate: false });
    case 'copy-backup': {
      const text = exportBackup();
      navigator.clipboard?.writeText(text).then(
        () => { ui.backupMsg = 'Copied.'; render({ keepScroll: true, animate: false }); },
        () => { (document.getElementById('backup-text') as HTMLTextAreaElement | null)?.select(); ui.backupMsg = 'Select the text above and copy it.'; render({ keepScroll: true, animate: false }); },
      );
      return;
    }
    case 'restore': {
      const ok = importBackup((document.getElementById('restore') as HTMLTextAreaElement).value.trim());
      ui.backupMsg = ok ? 'Restored.' : 'That does not look like a backup.';
      return render({ keepScroll: true, animate: false });
    }
    case 'next-day': setSetting('dayOffset', S.settings.dayOffset + 1); return render({ keepScroll: true, animate: false });
    case 'reset-days': setSetting('dayOffset', 0); return render({ keepScroll: true, animate: false });
    case 'reset':
      if (ui.buying !== '__reset') { ui.buying = '__reset'; return render({ keepScroll: true, animate: false }); }
      ui.buying = null;
      resetAll();
      return render();
  }
});

/* text inputs save as she types, with no re-render so the keyboard stays open */
document.addEventListener('input', (e) => {
  const t = e.target as HTMLInputElement;
  const d = t.dataset;
  if (d.field) setAnswer(d.field, t.type === 'number' ? (t.value === '' ? '' : Number(t.value)) : t.value);
  else if (d.chiptext) {
    const cur = (S.setup.answers[d.chiptext] as { chips: string[]; text: string }) ?? { chips: [], text: '' };
    setAnswer(d.chiptext, { chips: cur.chips, text: t.value });
  } else if (d.list) {
    const [id, i, key] = d.list.split('|');
    const rows = [...((S.setup.answers[id] as { name: string; cost: number }[]) ?? [{ name: '', cost: 50 }])];
    while (rows.length <= Number(i)) rows.push({ name: '', cost: 50 });
    rows[Number(i)] = { ...rows[Number(i)], [key]: key === 'cost' ? Number(t.value) : t.value };
    setAnswer(id, rows);
  }
});

/* ---------- who is using the app ---------- */
const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

/** Her first screen is the setup form, until she has finished it. */
function firstRun() {
  if (S.setup.done.her) return;
  const firstOpen = stepsFor('her').findIndex((s) => isEmpty(S.setup.answers[s.id]));
  ui.tab = 'us';
  ui.wiz = { part: 'her', i: Math.max(0, firstOpen) };
}

async function enterPlay(role: Role) {
  setRole(role);
  setPlayer(role);
  cachedRewards();
  $('screen').innerHTML = '<p class="sub center">Opening…</p>';
  // Wait briefly for your saved data from the cloud, but never block you if the network is slow.
  const err = await Promise.race([startPlayer(role), sleep(4000).then(() => null)]);
  mode = 'play';
  firstRun();
  render();
  if (err) toast('Could not reach the cloud. Your progress is saved on this phone for now.');
  void refreshIdeas();
  void loadPartner(true);
  void loadTogether();
}

/** Make reward ideas from my answers, then reload my shop. */
async function refreshIdeas() {
  await syncIdeas();
  const ok = await refreshAdminRewards();
  if (ok && mode === 'play' && !ui.wiz) render({ keepScroll: true, animate: false });
}

const enterLovisa = () => enterPlay('lovisa');

async function enterBirk() {
  setRole('birk');
  if (await adminSession()) return void enterPlay('birk');
  loginAs = 'birk';
  mode = 'login';
  render();
  $('login-email').focus();
}

async function saveAccount() {
  const email = ($('acct-email') as HTMLInputElement).value.trim();
  const pass = ($('acct-pass') as HTMLInputElement).value;
  if (!email.includes('@') || pass.length < 6) { ui.acctMsg = 'Enter a real email and a password of at least 6 characters.'; return render({ keepScroll: true, animate: false }); }
  ui.acctMsg = 'Saving…';
  render({ keepScroll: true, animate: false });
  const err = await createAccount(email, pass);
  ui.acctMsg = err ?? '';
  if (!err) { ui.acct = false; toast('Your sign-in is saved.'); }
  render({ keepScroll: true, animate: false });
}

async function leaveAdmin() {
  await logout();
  setRole(null);
  mode = 'gate';
  render();
}

document.addEventListener('submit', async (e) => {
  if ((e.target as HTMLElement).id !== 'login-form') return;
  e.preventDefault();
  const btn = $('login-btn') as HTMLButtonElement;
  const out = $('login-err');
  btn.disabled = true;
  btn.textContent = 'Signing in…';
  out.textContent = '';
  const err = await loginPlayer(loginAs, ($('login-email') as HTMLInputElement).value, ($('login-pass') as HTMLInputElement).value);
  if (err) {
    out.textContent = err;
    btn.disabled = false;
    btn.textContent = 'Sign in';
    return;
  }
  void enterPlay(loginAs);
});

onTogetherChange(() => { if (mode === 'play' && ui.tab === 'together') render({ keepScroll: true, animate: false }); });
onPartnerChange(() => { if (mode === 'play' && ui.tab === 'us' && !ui.wiz) render({ keepScroll: true, animate: false }); });

/* ---------- boot ---------- */
function boot() {
  setPlayer(getRole() ?? 'lovisa');
  cachedRewards();
  applyFrames();
  applyBackgrounds();
  const problems = checkOrder(QUESTIONS);
  if (problems.length) console.warn('Question order:', problems.join('; '));
  $('ticker').innerHTML = [...MOTIVATORS, ...MOTIVATORS].map((m) => `<span>${esc(m)}</span>`).join('');
  render();
  bounceIn(document.querySelector('.topbar'));
  const role = getRole();
  if (role === 'lovisa') void enterLovisa();
  else if (role === 'birk') void enterBirk();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || mode !== 'play') return;
    void checkReset().then((wiped) => {
      if (!wiped) return;
      firstRun();
      render();
      toast('Your data was reset. Time for a fresh start.');
    });
    rollover();
    render({ animate: false, keepScroll: true });
    void refreshAdminRewards().then((ok) => { if (ok && mode === 'play' && !ui.wiz) render({ animate: false, keepScroll: true }); });
    void loadPartner();
  });
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  void allRewards;
  void save;
}
boot();
