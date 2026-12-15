import { S, allRewards } from '../state';
import { art } from '../assets';
import { esc, fmt, ui } from '../ui';

const TABS: [string, string][] = [['all', 'All'], ['me', 'From me'], ['us', 'Together'], ['big', 'Big ones'], ['xmas', 'Christmas']];

export function rewards(): string {
  const list = allRewards()
    .filter((r) => ui.rfilter === 'all' || r.group === ui.rfilter)
    .map((r) => {
      const can = S.wallet >= r.cost;
      const sure = ui.buying === r.id;
      return `<div class="row"><div class="ico">${art(`reward_${r.id}`, r.emoji)}</div><div class="t"><b>${esc(r.name)}</b><span>${esc(r.desc)}${r.auto ? ' · based on your answers' : ''}</span></div>
        <button class="buy${sure ? ' sure' : ''}" data-buy="${esc(r.id)}"${can ? '' : ' disabled'}>${sure ? 'Confirm' : fmt(r.cost)}</button></div>`;
    })
    .join('');
  const ready = S.redeemed
    .map((r, i) => ({ r, i }))
    .filter((x) => !x.r.done)
    .map(
      ({ r, i }) => `<div class="row got"><div class="ico">${art(`reward_${r.id}`, r.emoji)}</div><div class="t"><b>${esc(r.name)}</b><span>Ready to enjoy</span></div><button class="buy sure" data-enjoyed="${i}">Enjoyed!</button></div>`,
    )
    .join('');
  return `<div><h2>Reward shop</h2><p class="sub">You have <b id="wallet-line">${fmt(S.wallet)}</b> points to spend.</p></div>
    ${ready ? `<div><div class="eyebrow" style="margin-bottom:8px">Ready to enjoy</div>${ready}</div>` : ''}
    <div class="seg">${TABS.map(([k, n]) => `<button data-rf="${k}" aria-pressed="${ui.rfilter === k}">${n}</button>`).join('')}</div>
    <div>${list || '<p class="sub">Nothing here yet.</p>'}</div>`;
}
