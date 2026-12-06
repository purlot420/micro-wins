import { activeQuestions } from '../state';
import { BONUS, BONUS_AT } from '../data/questions';
import { art } from '../assets';
import { esc, signed, ui } from '../ui';

export function guide(): string {
  const w = ui.gfilter === 'win';
  const rows = activeQuestions()
    .filter((q) => (w ? q.kind === 'win' : q.kind === 'drain'))
    .map((q) => {
      const label = q.text.replace(/^Did you |\?$/g, '');
      return `<div class="row"><div class="ico">${art(`question_${q.id}`, q.emoji)}</div><div class="t"><b>${esc(label.charAt(0).toUpperCase() + label.slice(1))}</b><span>${esc(q.cat)}</span></div><span class="pts ${w ? 'win' : 'drain'}">${signed(q.points)}</span></div>`;
    })
    .join('');
  return `<div><h2>How points work</h2><p class="sub">Browse what earns points and what trims them. Totals reset every day, and your saved points are safe.</p></div>
    <div class="seg"><button data-gf="win" aria-pressed="${w}">Earns points</button><button data-gf="drain" aria-pressed="${!w}">Trims a little</button></div>
    <div>${rows || '<p class="sub">Nothing here. You switched these off.</p>'}</div>
    <div class="card"><b>✨ Great day bonus</b><p class="sub">Say yes to ${BONUS_AT} or more good habits and get +${BONUS} extra. A day is never worth less than 0.</p></div>`;
}
