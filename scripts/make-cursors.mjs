// Stand-in cursor icons for the site (site/img/cursors): brass lines with a dark outline, readable on the dark
// wall and on a bright photo. Run from the repo root: node scripts/make-cursors.mjs site/img/cursors
// -> <name>.svg (the source) + <name>-32.png + <name>-64.png (2x). Hotspots live in cabinet.css / doors.html.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const BRASS = '#e2bd6e', INK = '#140d04', FILL = 'rgba(20,13,4,.62)';
const out = process.argv[2];
const build = (shapes, dots = '') => {
  // order: dark outline, translucent fill, brass line
  const fills = (shapes.match(/<path[^>]*fill="F"[^>]*\/>/g) || []).map(p => p.replace('fill="F"', `fill="${FILL}"`)).join('');
  const lines = shapes.replace(/fill="F"/g, 'fill="none"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><g stroke-linecap="round" stroke-linejoin="round">
<g fill="none" stroke="${INK}" stroke-width="7.5">${lines}</g><g stroke="none">${fills}</g><g fill="none" stroke="${BRASS}" stroke-width="3.4">${lines}</g></g>${dots}</svg>`;
};
const ICONS = {
  // the eye: look at an exhibit
  eye: build(`<path fill="F" d="M7 32c7-10.5 15.5-16 25-16s18 5.5 25 16c-7 10.5-15.5 16-25 16S14 42.5 7 32z"/><path fill="F" d="M32 24.5a7.5 7.5 0 1 1 0 15a7.5 7.5 0 1 1 0-15z"/><path d="M15 15l3 4.5M32 8.5v5.5M49 15l-3 4.5"/>`,
    `<circle cx="32" cy="32" r="3.2" fill="${BRASS}"/>`),
  // two bare footprints: walk in
  feet: build(`<path fill="F" d="M14.5 34c-1-6 1.5-11 6.5-11.5s8 4 7.5 10c-.4 5-2.2 9-2.5 14c-.3 4.5-2 8-5.5 8s-5-3.5-5-7.5c0-5.5.1-8.5-1-13z"/><path fill="F" d="M36.5 22c-1-6 1.5-11 6.5-11.5s8 4 7.5 10c-.4 5-2.2 9-2.5 14c-.3 4.5-2 8-5.5 8s-5-3.5-5-7.5c0-5.5.1-8.5-1-13z"/>`,
    [[15.5,17.5],[20,15.5],[24.5,16.5],[37.5,5.5],[42,3.5],[46.5,4.5]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="2.7" fill="${BRASS}" stroke="${INK}" stroke-width="1.6"/>`).join('')),
  // open hand: grab the wall
  grab: build(`<path fill="F" d="M21 35V17a3.3 3.3 0 0 1 6.6 0v13V12a3.3 3.3 0 0 1 6.6 0v18V14a3.3 3.3 0 0 1 6.6 0v17.5V21a3.3 3.3 0 0 1 6.6 0v17c0 9.5-6.4 16-15 16h-2.4c-6 0-9.4-3-12.4-8l-6.4-9.5a3.3 3.3 0 0 1 5.4-3.8z"/>`),
  // closed hand: the wall is being dragged
  grabbing: build(`<path fill="F" d="M19 32v-4.5a3.3 3.3 0 0 1 6.6 0V30v-5a3.3 3.3 0 0 1 6.6 0v4.5V25a3.3 3.3 0 0 1 6.6 0v5V27a3.3 3.3 0 0 1 6.6 0v10c0 9.5-6.4 15.5-15 15.5h-2.4c-6 0-9.4-3-11.4-7.4l-3-8a4 4 0 0 1 4-5.4z"/>`),
  // pointing hand: open a drawer
  pull: build(`<path fill="F" d="M25 33V12a3.4 3.4 0 0 1 6.8 0v17.5V27a3.3 3.3 0 0 1 6.6 0v3V29a3.3 3.3 0 0 1 6.6 0v3v-1a3.3 3.3 0 0 1 6.6 0v8.5c0 9-6.2 15-14.6 15h-2.6c-5.6 0-8.8-2.6-11.8-7.4l-6-9.6a3.3 3.3 0 0 1 5.4-3.8z"/>`),
};
fs.mkdirSync(out, { recursive: true });
for (const [n, svg] of Object.entries(ICONS)) {
  fs.writeFileSync(path.join(out, `${n}.svg`), svg);
  for (const px of [32, 64]) await sharp(Buffer.from(svg), { density: 72 * px / 64 * 4 }).resize(px, px).png({ compressionLevel: 9 }).toFile(path.join(out, `${n}-${px}.png`));
}
console.log(fs.readdirSync(out).join(' '));
