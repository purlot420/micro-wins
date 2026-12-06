import { S } from '../state';
import { TROPHIES } from '../data/trophies';
import { art } from '../assets';
import { esc, fmt } from '../ui';

export function trophies(): string {
  const nextI = TROPHIES.findIndex((t) => S.life < t.at);
  const next = TROPHIES[nextI];
  const prev = nextI <= 0 ? 0 : TROPHIES[nextI - 1].at;
  const pct = next ? Math.round(((S.life - prev) / (next.at - prev)) * 100) : 100;
  const rows = TROPHIES.map((t) => {
    const got = S.life >= t.at;
    return `<div class="row ${got ? 'got' : 'locked'}"><div class="ico">${got ? art(`trophy_${t.id}`, t.emoji) : '🔒'}</div><div class="t"><b>${esc(t.name)}</b><span>${esc(t.desc)}</span></div><span class="pts">${got ? 'Unlocked' : fmt(t.at)}</span></div>`;
  }).join('');
  return `<div><h2>Trophies</h2><p class="sub">Earned from all the points you’ve ever collected. Spending points never takes a trophy away.</p></div>
    <div class="card"><div class="eyebrow">Lifetime points</div><div class="big small">${fmt(S.life)}</div>
    ${next ? `<div class="bar" style="margin:10px 0 6px"><i style="width:${pct}%"></i></div><p class="sub">${fmt(next.at - S.life)} to <b>${esc(next.name)}</b></p>` : '<p class="sub">Every trophy unlocked!</p>'}</div>
    <div>${rows}</div>`;
}
