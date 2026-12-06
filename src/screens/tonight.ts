import { S, activeQuestions, dayCalc, claimable } from '../state';
import { art } from '../assets';
import { CATEGORY_EMOJI } from '../data/questions';
import { esc, signed } from '../ui';

const short = (t: string) => t.replace(/^Did you |\?$/g, '');

export function tonight(): string {
  const qs = activeQuestions();
  const welcome =
    !S.setup.done.her && !S.setup.done.me && !S.setup.done.you
      ? `<div class="card welcome"><b>Welcome to Micro Wins</b><p class="sub">A two-minute setup makes the rewards and quests fit you.</p><button class="btn" data-go="us">Start setup</button></div>`
      : '';

  if (S.today.collected) {
    return `${welcome}
      <div class="card center" id="done-card"><div class="big-emoji">🎉</div><h2>Points collected</h2>
      <div class="big" id="got-big" data-to="${S.today.got}">+${S.today.got}</div>
      <p class="sub">points added. You now have ${S.wallet} to spend. See you tomorrow.</p></div>
      ${claimable().length ? `<button class="btn" data-go="quests">Quest reward ready to claim</button>` : ''}
      <button class="btn" data-go="rewards">Browse rewards</button>
      <button class="btn ghost" data-act="again">Redo tonight’s check-in</button>`;
  }

  if (S.today.step >= qs.length) {
    const d = dayCalc();
    const rows = d.items
      .map((q) => `<li><span>${esc(q.emoji)} ${esc(short(q.text))}</span><span class="${q.points > 0 ? 'p' : 'n'}">${signed(q.points)}</span></li>`)
      .join('');
    const bonus = d.bonus ? `<li><span>✨ Great day bonus</span><span class="p">+${d.bonus}</span></li>` : '';
    const empty = !rows && !bonus ? `<li><span class="sub">Nothing ticked tonight. That is okay.</span></li>` : '';
    return `${welcome}
      <div class="center"><div class="eyebrow">Today’s total</div><div class="big" id="total-big" data-to="${d.total}">+${d.total}</div></div>
      <div class="card"><ul class="tally">${rows}${bonus}${empty}</ul></div>
      <p class="sub center">${d.sum < 0 ? 'Even on a rough day, you checked in. That counts.' : 'Your wins beat your drains today.'}</p>
      <button class="btn" data-act="collect">Collect points</button>
      <button class="btn ghost" data-act="back">Back</button>`;
  }

  const q = qs[S.today.step];
  const d = dayCalc();
  const dots = qs.map((_, i) => `<i class="${i < S.today.step ? 'done' : i === S.today.step ? 'on' : ''}"></i>`).join('');
  const yes = q.kind === 'win' ? 'Yes!' : 'Yes, I did';
  const no = q.kind === 'win' ? 'Not today' : 'No';
  return `${welcome}
    <div class="dots" role="img" aria-label="Question ${S.today.step + 1} of ${qs.length}">${dots}</div>
    <div class="daytotal"><span class="sub">Tonight’s check-in</span><span>So far <b>${signed(d.total)}</b></span></div>
    <div class="card q" id="q-card">
      <div class="art-box">${art(`question_${q.id}`, q.emoji)}</div>
      <span class="pill ${q.kind}">${art(`cat_${q.cat.toLowerCase()}`, CATEGORY_EMOJI[q.cat] ?? '', 'tiny')} ${esc(q.cat)} · ${signed(q.points)} pts</span>
      <h2>${esc(q.text)}</h2>
    </div>
    <div class="answers">
      <button class="ans yes" data-ans="yes" id="ans-yes">${yes}</button>
      <button class="ans" data-ans="no">${no}</button>
    </div>
    ${S.today.step > 0 ? '<button class="btn ghost" data-act="back">Back</button>' : ''}
    ${q.kind === 'drain' ? '<p class="sub center">No judgment. This only trims a few points from today and never touches what you’ve saved.</p>' : ''}`;
}

