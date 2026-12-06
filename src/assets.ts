import manifest from './generated/assets.json';

const files = manifest as { img: Record<string, string>; audio: Record<string, string> };

/** Path of your image, if you have put one in public/assets/img with this name. */
export const imgPath = (name: string): string | undefined => files.img[name];
export const audioPath = (name: string): string | undefined => files.audio[name];

/** Your art when it exists, otherwise the emoji placeholder. */
export function art(name: string, emoji: string, cls = ''): string {
  const p = imgPath(name);
  return p
    ? `<img class="art ${cls}" src="${p}" alt="" draggable="false">`
    : `<span class="art emoji ${cls}" aria-hidden="true">${emoji}</span>`;
}
