#!/usr/bin/env node
// Processes the assets copied by hand from the Mistico app repo into media/app-assets/.
//
// In the app repo, `make web-assets` (or `make icons`) writes Marketing/Web/:
//   icons/app-icon-1024.png            1024px icon, shaped by Icon Composer (required)
//   icons/app-icon-macos-*.png         macOS renditions, for the press kit (optional)
//   screenshots/NN-slug-<light|dark>.png  2880px screenshots (optional)
//   hero/NN-<light|dark>.png           frames for the homepage hero animation, in order (optional)
//   manifest.json                      app version, git SHA, file list (optional)
// Copy that folder's contents into media/app-assets/, then run `make assets`.
//
// Outputs:
//   media/app-icon-1024.png, media/app-icon-macos-*.png  (read by generate-favicons / press kit)
//   media/screenshots/*.png                              (press kit originals)
//   public/assets/screenshots/web/*.jpg                  (1600px site screenshots)
//   public/assets/screenshots/hero/NN-<light|dark>.jpg   (1600px hero frames; not in the press kit)
//   (then generate-responsive-screenshots writes the 800px copies in .../800/)
//   media/app-assets.json                                (which app build these came from)
//
// Usage: npm run import:app-assets (then npm run generate:icons)

import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DROP = join(ROOT, 'media', 'app-assets');
const ICONS = join(DROP, 'icons');
const SHOTS = join(DROP, 'screenshots');
const WEB_SHOTS = join(ROOT, 'public', 'assets', 'screenshots', 'web');
const HERO = join(DROP, 'hero');
const WEB_HERO = join(ROOT, 'public', 'assets', 'screenshots', 'hero');
const HERO_NAME = /^\d{2}-(light|dark)\.png$/;
const WEB_WIDTH = 1600;
const SHOT_NAME = /^\d{2}-[a-z0-9-]+-(light|dark)\.png$/;

const rel = (p) => relative(ROOT, p);
const fail = (msg) => {
  console.error(`import:app-assets — ${msg}`);
  console.error("Copy the app repo's Marketing/Web/ contents (from `make web-assets`) into media/app-assets/ first.");
  process.exit(1);
};
const copy = (src, dest) => {
  copyFileSync(src, dest);
  console.log(`  ${rel(dest)}`);
};

if (!existsSync(DROP)) fail('media/app-assets/ does not exist.');
const icon = join(ICONS, 'app-icon-1024.png');
if (!existsSync(icon)) fail('media/app-assets/icons/app-icon-1024.png is missing.');

console.log('import:app-assets — from media/app-assets/');

// Icons
const { width, height } = await sharp(icon).metadata();
if (width !== 1024 || height !== 1024) fail(`app-icon-1024.png is ${width}×${height}, expected 1024×1024.`);
copy(icon, join(ROOT, 'media', 'app-icon-1024.png'));
const WEB_ICONS = join(ROOT, 'public', 'assets', 'icons');
mkdirSync(WEB_ICONS, { recursive: true });
copy(icon, join(WEB_ICONS, 'icon-1024.png'));
await sharp(icon).resize(256, 256, { fit: 'cover', kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toFile(join(WEB_ICONS, 'icon-default-256.png'));
console.log(`  ${rel(join(WEB_ICONS, 'icon-default-256.png'))}`);
for (const name of readdirSync(ICONS).filter((n) => /^app-icon-macos.*\.png$/.test(n)).sort()) {
  copy(join(ICONS, name), join(ROOT, 'media', name));
  const variant = name.replace(/^app-icon-macos-?/, '').replace(/\.png$/, '') || 'default';
  const tileDest = join(WEB_ICONS, `icon-${variant}-256.png`);
  await sharp(join(ICONS, name)).resize(256, 256, { fit: 'cover', kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toFile(tileDest);
  console.log(`  ${rel(tileDest)}`);
}

// Screenshots
const shots = existsSync(SHOTS) ? readdirSync(SHOTS).filter((n) => n.endsWith('.png')).sort() : [];
if (shots.length === 0) {
  console.warn('  ⚠️  No screenshots in media/app-assets/screenshots/: icons only.');
} else {
  const existingWeb = new Set(readdirSync(WEB_SHOTS).filter((n) => n.endsWith('.jpg')));
  const imported = new Set();
  for (const name of shots) {
    if (!SHOT_NAME.test(name)) {
      console.warn(`  ⚠️  Skipping ${name}: expected NN-slug-light.png or NN-slug-dark.png.`);
      continue;
    }
    const src = join(SHOTS, name);
    copy(src, join(ROOT, 'media', 'screenshots', name));
    const jpg = name.replace(/\.png$/, '.jpg');
    const dest = join(WEB_SHOTS, jpg);
    await sharp(src)
      .resize({ width: WEB_WIDTH })
      .keepIccProfile() // the originals are Display P3; withMetadata() would convert to sRGB
      .jpeg({ quality: 88, mozjpeg: true })
      .toFile(dest);
    console.log(`  ${rel(dest)}${existingWeb.has(jpg) ? '' : ' (new)'}`);
    imported.add(jpg);
  }
  const stale = [...existingWeb].filter((n) => !imported.has(n)).sort();
  if (stale.length) {
    console.warn(`  ⚠️  Not in this import, left as they were: ${stale.join(', ')}`);
  }
}

// Hero frames: replace the whole set, so a shorter sequence doesn't leave old frames behind.
const frames = existsSync(HERO) ? readdirSync(HERO).filter((n) => n.endsWith('.png')).sort() : [];
if (frames.length > 0) {
  mkdirSync(WEB_HERO, { recursive: true });
  for (const old of readdirSync(WEB_HERO).filter((n) => n.endsWith('.jpg'))) rmSync(join(WEB_HERO, old));
  for (const name of frames) {
    if (!HERO_NAME.test(name)) {
      console.warn(`  ⚠️  Skipping hero/${name}: expected NN-light.png or NN-dark.png.`);
      continue;
    }
    const dest = join(WEB_HERO, name.replace(/\.png$/, '.jpg'));
    await sharp(join(HERO, name))
      .resize({ width: WEB_WIDTH })
      .keepIccProfile()
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(dest);
    console.log(`  ${rel(dest)}`);
  }
}

// Provenance
const manifest = join(DROP, 'manifest.json');
if (existsSync(manifest)) copy(manifest, join(ROOT, 'media', 'app-assets.json'));
else console.warn('  ⚠️  No manifest.json: media/app-assets.json not updated.');
