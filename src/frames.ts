import { imgPath } from './assets';
import { PIXEL } from './fx/pixel';

/**
 * Your own pixel-art frames. Put `frame_<name>.png` in public/assets/img and the matching part of the app
 * switches from its plain CSS look to your frame. Nothing to change in code.
 *
 * `slice` is the thickness of the frame's edge in ART pixels (the border you draw).
 * The frame is cut into 9 pieces: 4 corners stay as drawn, the 4 edges stretch along the side, the middle is filled.
 */
export const FRAMES: Record<string, { sel: string; slice: number }> = {
  card: { sel: '.card', slice: 8 },
  row: { sel: '.row', slice: 8 },
  button: { sel: '.btn:not(.ghost)', slice: 8 },
  button_ghost: { sel: '.btn.ghost', slice: 8 },
  buy: { sel: '.buy', slice: 3 },
  answer: { sel: '.ans:not(.yes)', slice: 8 },
  answer_yes: { sel: '.ans.yes', slice: 8 },
  field: { sel: '.field', slice: 8 },
  chip: { sel: '.chip', slice: 3 },
  nav: { sel: '.nav', slice: 4 },
  toast: { sel: '.toast', slice: 8 },
  artbox: { sel: '.art-box', slice: 3 },
};

/** Writes the CSS for every frame file that exists. Uses the same whole-pixel scale as the other art. */
export function applyFrames() {
  const dpr = window.devicePixelRatio || 1;
  const k = Math.max(1, Math.round(PIXEL * dpr));
  const css = Object.entries(FRAMES)
    .map(([name, f]) => {
      const p = imgPath(`frame_${name}`);
      if (!p) return '';
      const w = `${(f.slice * k) / dpr}px`;
      return `${f.sel}{border:${w} solid transparent;border-image:url("${p}") ${f.slice} fill / ${w} / 0 stretch;border-radius:0!important;background:none!important;box-shadow:none!important;image-rendering:pixelated}`;
    })
    .join('');
  let el = document.getElementById('frame-css');
  if (!el) {
    el = document.createElement('style');
    el.id = 'frame-css';
    document.head.appendChild(el);
  }
  el.textContent = css;
}

/**
 * Repeating background tiles. `bg_app.png` fills the area behind the cards inside the app,
 * `bg_page.png` fills the page around the app on a computer. Any tile size works: it repeats
 * at the same whole-pixel scale as the rest of your art. A plain-colour tile is fine.
 */
const BACKGROUNDS: Record<string, string> = { bg_app: '#app', bg_page: 'body' };

export function applyBackgrounds() {
  const dpr = window.devicePixelRatio || 1;
  const k = Math.max(1, Math.round(PIXEL * dpr));
  for (const [name, sel] of Object.entries(BACKGROUNDS)) {
    const p = imgPath(name);
    if (!p) continue;
    const img = new Image();
    img.onload = () => {
      const w = (img.naturalWidth * k) / dpr;
      const h = (img.naturalHeight * k) / dpr;
      let el = document.getElementById(`${name}-css`);
      if (!el) {
        el = document.createElement('style');
        el.id = `${name}-css`;
        document.head.appendChild(el);
      }
      el.textContent = `${sel}{background-image:linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.5)),url("${p}");background-size:auto,${w}px ${h}px;background-repeat:repeat;image-rendering:pixelated}`;
    };
    img.src = p;
  }
}
