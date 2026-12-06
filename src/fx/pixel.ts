/**
 * Pixel art is never smoothed, and every picture in the app uses the SAME scale:
 * one art pixel is drawn as a whole number of screen pixels, identical for all images.
 *
 * PIXEL is how many CSS pixels one art pixel should take up. 2 means a 42x42 picture shows at 84 px.
 * On each phone it is rounded to a whole number of real screen pixels, so pixels stay perfectly square.
 * Change this one number to make all your art bigger or smaller.
 */
export const PIXEL = 2;

export function fit(img: HTMLImageElement) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) return;
  const dpr = window.devicePixelRatio || 1;
  const k = Math.max(1, Math.round(PIXEL * dpr)); // screen pixels per art pixel
  img.style.width = `${(w * k) / dpr}px`;
  img.style.height = `${(h * k) / dpr}px`;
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
