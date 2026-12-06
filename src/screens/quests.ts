import { S, activeQuests, questProgress, daysLeftInWeek } from '../state';
import { art } from '../assets';
import { esc } from '../ui';

const GROUPS: [string, string, () => string][] = [
  ['weekly', 'This week', () => `Counts from your check-ins. Resets in ${daysLeftInWeek() + 1} ${daysLeftInWeek() === 0 ? 'day' : 'days'}.`],
  ['seasonal', 'Christmas event', () => 'Ends December 25.'],
  ['coop', 'Together', () => 'Log it when you both did it.'],
];

export function quests(): string {
  const list = activeQuests();
  let out = `<div><h2>Quest board</h2><p class="sub">Small goals with bonus points. Most fill themselves from the nightly check-in.</p></div>`;
  for (const [tag, title, note] of GROUPS) {
    const items = list.filter((q) => q.tag === tag);
    if (!items.length) continue;
    out += `<div><div class="eyebrow">${title}</div><p class="sub" style="margin-bottom:8px">${note()}</p>`;
    for (const q of items) {
      const p = questProgress(q);
      const done = !!S.quests.claimed[q.id];
      const ready = !done && p >= q.goal;
      const act = done
        ? '<span class="pts win">Claimed</span>'
        : ready
          ? `<button class="buy" data-qclaim="${q.id}">Claim +${q.reward}</button>`
          : q.question
            ? `<span class="pts">+${q.reward}</span>`
            : `<button class="buy sure" data-qlog="${q.id}">Log one</button>`;
      out += `<div class="row quest ${done ? 'got' : ''}"><div class="ico">${art(`quest_${q.id}`, q.emoji)}</div>
        <div class="t"><b>${esc(q.name)}</b><span>${esc(q.desc)}</span>
        <div class="bar"><i style="width:${Math.round((p / q.goal) * 100)}%"></i></div>
        <span>${p} of ${q.goal}${q.question ? '' : ` · +${q.reward} pts`}</span></div>${act}</div>`;
    }
    out += '</div>';
  }
  return out;
}
