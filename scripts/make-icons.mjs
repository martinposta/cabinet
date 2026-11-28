// Site icons from one square-ish photo of the candle (the original stays in assets-inbox, never in git).
// Run from the repo root: node scripts/make-icons.mjs assets-inbox/ikona-svicka.webp
// -> site/favicon-32.png, favicon-48.png (browser tabs), apple-touch-icon.png (180, iOS home screen),
//    icon-192.png / icon-512.png (Android, bookmarks). The crop is the candle with its flame and a little dark
//    around it, so it still reads at 16 px; the black of the photo is the icon's background.
import path from 'node:path';
import sharp from 'sharp';
const src = process.argv[2];
const meta = await sharp(src).metadata();
// the candle in the 1254×1254 photo: flame tip ~y 200, base ~y 1005, body x 415–825 → a square around it
const k = meta.width / 1254, side = Math.round(880 * k);
const crop = { left: Math.round(180 * k), top: Math.round(150 * k), width: side, height: side };
const out = 'site';
for (const [name, px] of [['favicon-32.png', 32], ['favicon-48.png', 48], ['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  await sharp(src).extract(crop).resize(px, px, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toFile(path.join(out, name));
}
console.log('ok');
