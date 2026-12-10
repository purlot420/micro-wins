// Scans public/assets for your art and sounds and writes src/generated/assets.json.
// The app only tries to show or play files that exist, so missing art falls back to emoji.
import { readdirSync, existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../public/assets/', import.meta.url));
const out = { img: {}, audio: {} };
const allowed = {
  img: ['.png', '.webp', '.svg', '.jpg'],
  audio: ['.m4a', '.mp3', '.wav'],
};
for (const kind of ['img', 'audio']) {
  const dir = join(root, kind);
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir)) {
    const ext = extname(f).toLowerCase();
    if (allowed[kind].includes(ext)) {
      // A short fingerprint of the file in the address, so a changed file is never served from an old cache.
      const v = createHash('md5').update(readFileSync(join(dir, f))).digest('hex').slice(0, 8);
      out[kind][basename(f, extname(f))] = `assets/${kind}/${f}?v=${v}`;
    }
  }
}
const genDir = fileURLToPath(new URL('../src/generated/', import.meta.url));
mkdirSync(genDir, { recursive: true });
writeFileSync(join(genDir, 'assets.json'), JSON.stringify(out, null, 2));
console.log(`assets: ${Object.keys(out.img).length} images, ${Object.keys(out.audio).length} sounds`);
