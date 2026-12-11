#!/usr/bin/env node
// Renders media/brightdigit-logo.svg to media/brightdigit-logo.png (1200px wide, transparent)
// and copies the logo files to public/assets/press/ for the /press/ page.
// Run with `npm run generate:logo`; the outputs are committed.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WIDTH = 1200;

for (const name of ['brightdigit-logo', 'brightdigit-logo-white']) {
  const svg = readFileSync(join(ROOT, 'media', `${name}.svg`));
  const png = join(ROOT, 'media', `${name}.png`);
  // High density so the 192px-wide viewBox is rasterised sharply, then resized to exactly WIDTH.
  await sharp(svg, { density: 72 * (WIDTH / 192) * 2 }).resize({ width: WIDTH }).png().toFile(png);
}

const OUT = join(ROOT, 'public', 'assets', 'press');
mkdirSync(OUT, { recursive: true });
for (const f of ['brightdigit-logo.svg', 'brightdigit-logo.png', 'brightdigit-logo-white.svg', 'brightdigit-logo-white.png']) {
  copyFileSync(join(ROOT, 'media', f), join(OUT, f));
}
console.log('generate:logo — media/brightdigit-logo{,-white}.{svg,png} → public/assets/press/');
