import { gsap } from 'gsap';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Slide new content in with a small stagger. Respects Reduce Motion. */
export function enter(root: HTMLElement) {
  if (reduced()) return;
  gsap.from(Array.from(root.children), { y: 14, opacity: 0, duration: 0.32, stagger: 0.04, ease: 'power2.out', clearProps: 'all' });
}

/** Squash and pop, like a button that was pressed. */
export function pop(el: Element | null) {
  if (!el || reduced()) return;
  gsap.fromTo(el, { scale: 0.88 }, { scale: 1, duration: 0.45, ease: 'elastic.out(1.1, 0.45)', clearProps: 'transform' });
}

export function shake(el: Element | null, amount = 6) {
  if (!el || reduced()) return;
  gsap.fromTo(el, { x: -amount }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.25)', clearProps: 'transform' });
}

/** Roll a number up from 0 to its target, like a score counter. */
export function countUp(el: HTMLElement | null, to: number, prefix = '', onTick?: () => void) {
  if (!el) return;
  if (reduced() || to === 0) {
    el.textContent = `${prefix}${to}`;
    return;
  }
  const o = { v: 0 };
  let last = 0;
  gsap.to(o, {
    v: to,
    duration: Math.min(1.4, 0.5 + to / 120),
    ease: 'power2.out',
    onUpdate: () => {
      const n = Math.round(o.v);
      el.textContent = `${prefix}${n}`;
      if (n !== last && onTick && n % 3 === 0) onTick();
      last = n;
    },
  });
}

const BURST = ['✨', '⭐', '💜', '🪙'];

/** A small burst of particles from a point. Replace the glyphs with your sprites in Phase 2. */
export function burst(x: number, y: number, count = 14, glyphs: string[] = BURST) {
  if (reduced()) return;
  const layer = document.getElementById('fx');
  if (!layer) return;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'particle';
    p.textContent = glyphs[i % glyphs.length];
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    layer.appendChild(p);
    const angle = Math.random() * Math.PI * 2;
    const dist = 60 + Math.random() * 90;
    gsap.fromTo(
      p,
      { scale: 0.4, opacity: 1 },
      {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist - 30,
        rotation: (Math.random() - 0.5) * 240,
        scale: 0.8 + Math.random() * 0.8,
        opacity: 0,
        duration: 0.9 + Math.random() * 0.4,
        ease: 'power2.out',
        onComplete: () => p.remove(),
      },
    );
  }
}

export function burstFrom(el: Element | null, count?: number, glyphs?: string[]) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, count, glyphs);
}

export function bounceIn(el: Element | null) {
  if (!el || reduced()) return;
  gsap.from(el, { scale: 0.5, opacity: 0, duration: 0.6, ease: 'back.out(2)', clearProps: 'all' });
}
