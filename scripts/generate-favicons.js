#!/usr/bin/env node
// Generates the favicon set and the Open Graph share image from the app icon.
//
// Source icon: media/app-icon-1024.png if present (export it from the app's asset
// catalog), otherwise public/assets/app-icon.png. An icon exported by Icon Composer
// (the app repo's `make icons`) already has Apple's shape and transparent corners and is
// used as-is; a square source is masked to a rounded rect so stray background never shows.
//
// Outputs (committed, so the build doesn't need sharp):
//   public/favicon-32.png, public/apple-touch-icon.png (180px),
//   public/assets/icon-64.png (nav), public/assets/icon-320.png (hero, 160px @2x), public/assets/icon-512.png, public/assets/og-image.png (1200×628)
//
// Usage: npm run generate:icons

import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ICONS_DIR = join(ROOT, 'media', 'icons');
const HI_RES_CANDIDATES = [join(ICONS_DIR, 'app-icon-1024.png'), join(ROOT, 'media', 'app-icon-1024.png')];
const HI_RES = HI_RES_CANDIDATES.find((p) => existsSync(p)) ?? HI_RES_CANDIDATES[0];
const FALLBACK = join(ROOT, 'public', 'assets', 'app-icon.png');
const source = existsSync(HI_RES) ? HI_RES : FALLBACK;
const HERO = join(ROOT, 'media', 'screenshots', '02-main-dark.png');

/** True if the source's top-left pixel is transparent, i.e. it is already shaped. */
async function isShaped() {
  const { data, info } = await sharp(source).ensureAlpha().extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true });
  return data[info.channels - 1] === 0;
}
const SHAPED = await isShaped();

/** The icon at `size`px; a square source is clipped to a rounded rect (corner radius ≈ 22.5%). */
async function icon(size) {
  if (SHAPED) return sharp(source).resize(size, size, { fit: 'cover', kernel: 'lanczos3' }).png().toBuffer();
  const r = Math.round(size * 0.225);
  const mask = Buffer.from(
    `<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" ry="${r}"/></svg>`,
  );
  return sharp(source)
    .resize(size, size, { fit: 'cover', kernel: 'lanczos3' })
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();
}

async function write(buffer, path) {
  await sharp(buffer).png({ compressionLevel: 9 }).toFile(join(ROOT, path));
  console.log(`  ${path}`);
}

async function ogImage() {
  const W = 1200;
  const H = 628;
  const background = Buffer.from(`
    <svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#1b1a23"/>
          <stop offset="1" stop-color="#2a2160"/>
        </linearGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#g)"/>
      <rect y="0" width="${W}" height="6" fill="#7b6cf0"/>
      <text x="72" y="300" font-family="Inter Tight, Inter, Helvetica, Arial, sans-serif" font-size="76" font-weight="700" fill="#f1f0f7">Mistico</text>
      <text x="72" y="362" font-family="Inter, Helvetica, Arial, sans-serif" font-size="32" fill="#a3a1b4">A native Mac app</text>
      <text x="72" y="404" font-family="Inter, Helvetica, Arial, sans-serif" font-size="32" fill="#a3a1b4">for your CloudKit data</text>
      <text x="72" y="540" font-family="JetBrains Mono, Menlo, monospace" font-size="22" fill="#7b6cf0">mistico.dev</text>
    </svg>`);
  const layers = [{ input: await icon(144), left: 72, top: 92 }];
  if (existsSync(HERO)) {
    const shotWidth = 760;
    const shot = await sharp(HERO).resize({ width: shotWidth }).toBuffer();
    const { height } = await sharp(shot).metadata();
    const radius = 14;
    const rounded = await sharp(shot)
      .composite([{ input: Buffer.from(`<svg width="${shotWidth}" height="${height}"><rect width="${shotWidth}" height="${height}" rx="${radius}" ry="${radius}"/></svg>`), blend: 'dest-in' }])
      .png()
      .toBuffer();
    // Bleeds off the right and bottom edges, like the site's hero.
    layers.push({ input: rounded, left: 520, top: 150 });
  }
  const out = await sharp(background).composite(layers).png().toBuffer();
  // Crop anything composited past the canvas.
  return sharp(out).extract({ left: 0, top: 0, width: W, height: H }).toBuffer();
}

console.log(`generate:icons — from ${source.slice(ROOT.length + 1)}${SHAPED ? ' (already shaped, not masked)' : ''}`);
await write(await icon(32), 'public/favicon-32.png');
await write(await sharp(await icon(180)).flatten({ background: '#ffffff' }).toBuffer(), 'public/apple-touch-icon.png');
await write(await icon(64), 'public/assets/icon-64.png');
await write(await icon(320), 'public/assets/icon-320.png');
await write(await icon(512), 'public/assets/icon-512.png');
await write(await ogImage(), 'public/assets/og-image.png');

// Publish 1024px download PNG and 256px macOS appearance tiles for /press/.
const variantDir = existsSync(ICONS_DIR) ? ICONS_DIR : join(ROOT, 'media');
const macosVariants = readdirSync(variantDir)
  .filter((n) => /^app-icon-macos.*\.png$/.test(n))
  .sort();
if (existsSync(HI_RES) || macosVariants.length > 0) {
  const webIconsDir = join(ROOT, 'public', 'assets', 'icons');
  mkdirSync(webIconsDir, { recursive: true });
  for (const old of readdirSync(webIconsDir).filter((n) => n.endsWith('.png'))) {
    rmSync(join(webIconsDir, old));
  }
  if (existsSync(HI_RES)) {
    copyFileSync(HI_RES, join(webIconsDir, 'icon-1024.png'));
    console.log('  public/assets/icons/icon-1024.png');
  }
  for (const name of macosVariants) {
    const slug =
      name
        .replace(/^app-icon-macos-?/, '')
        .replace(/\.png$/, '')
        .replace(/(?:^|-)1024$/, '') || 'default';
    const dest = `public/assets/icons/icon-${slug}-256.png`;
    await sharp(join(variantDir, name))
      .resize(256, 256, { fit: 'cover', kernel: 'lanczos3' })
      .png({ compressionLevel: 9 })
      .toFile(join(ROOT, dest));
    console.log(`  ${dest}`);
  }
}
