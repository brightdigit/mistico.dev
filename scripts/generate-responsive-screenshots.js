#!/usr/bin/env node
// Writes 800px copies of the 1600px site screenshots and hero frames, so phones
// download a quarter of the pixels (srcset in Shot.astro and HeroSequence.astro).
//
// Inputs:  public/assets/screenshots/{web,hero}/*.jpg       (1600px, from import:app-assets)
// Outputs: public/assets/screenshots/{web,hero}/800/*.jpg   (committed, so the build doesn't need sharp)
//
// Usage: npm run generate:responsive (import:app-assets runs it too)

import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = join(ROOT, 'public', 'assets', 'screenshots');
const WIDTH = 800;

for (const set of ['web', 'hero']) {
  const dir = join(SHOTS, set);
  if (!existsSync(dir)) continue;
  const out = join(dir, String(WIDTH));
  // Rebuild the whole set, so a removed screenshot doesn't leave its small copy behind.
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const name of readdirSync(dir).filter((n) => n.endsWith('.jpg')).sort()) {
    const dest = join(out, name);
    await sharp(join(dir, name))
      .resize({ width: WIDTH })
      .keepIccProfile() // the screenshots are Display P3
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(dest);
    console.log(`  ${relative(ROOT, dest)}`);
  }
}
