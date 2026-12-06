/**
 * Keeps pixel art crisp: every source pixel is drawn as a whole number of screen pixels,
 * on any phone. The size is the closest whole multiple of the picture to the size the layout wants.
 */
const wanted = (img: HTMLImageElement): number =>
  img.closest('.art-box') ? 84 : img.closest('.ico') ? 36 : img.classList.contains('tiny') ? 16 : 0;

export function fit(img: HTMLImageElement) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const target = wanted(img);
  if (!w || !h || !target) return;
  const dpr = window.devicePixelRatio || 1;
  const n = Math.max(1, Math.round((target * dpr) / Math.max(w, h)));
  img.style.width = `${(w * n) / dpr}px`;
  img.style.height = `${(h * n) / dpr}px`;
}

export function fitAll(root: ParentNode = document) {
  root.querySelectorAll<HTMLImageElement>('img.art').forEach(fit);
}

// Images that finish loading after the screen is drawn.
document.addEventListener(
  'load',
  (e) => {
    const t = e.target;
    if (t instanceof HTMLImageElement && t.classList.contains('art')) fit(t);
  },
  true,
);
