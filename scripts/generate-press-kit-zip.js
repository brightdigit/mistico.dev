#!/usr/bin/env node
// Builds public/press/mistico-press-kit.zip for /press/. Runs before every build (prebuild).
// The zip is generated, not committed (see .gitignore).
//
// Contents:
//   icon/      app icon at 1024 (if media/app-icon-1024.png exists), 512, 180, 64 and 32px,
//              plus the macOS renditions (light, dark, tinted) in media/app-icon-macos-*.png
//   screenshots/  the 2880px originals from media/screenshots/, light and dark
//   share/     the 1200×628 Open Graph image
//   logo/      the BrightDigit logo (dark and white), if media/brightdigit-logo*.* exists
//   README.txt description, key facts and contact

import { createWriteStream, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import archiver from 'archiver';
import { pressKitReadme } from './press-kit-readme.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'public', 'press');
const OUT = join(OUT_DIR, 'mistico-press-kit.zip');

const files = [];
const add = (src, name) => { if (existsSync(join(ROOT, src))) files.push([join(ROOT, src), name]); };

const iconDir = existsSync(join(ROOT, 'media', 'icons')) ? 'media/icons' : 'media';
add(`${iconDir}/app-icon-1024.png`, 'icon/mistico-icon-1024.png');
for (const name of readdirSync(join(ROOT, iconDir)).filter((n) => /^app-icon-macos.*\.png$/.test(n)).sort()) {
  add(`${iconDir}/${name}`, `icon/mistico-${name.slice('app-'.length)}`);
}
add('public/assets/icon-512.png', 'icon/mistico-icon-512.png');
add('public/apple-touch-icon.png', 'icon/mistico-icon-180.png');
add('public/assets/icon-64.png', 'icon/mistico-icon-64.png');
add('public/favicon-32.png', 'icon/mistico-icon-32.png');
for (const name of readdirSync(join(ROOT, 'media', 'screenshots')).filter((n) => n.endsWith('.png')).sort()) {
  add(`media/screenshots/${name}`, `screenshots/mistico-${name}`);
}
add('public/assets/og-image.png', 'share/mistico-share-1200x628.png');
for (const ext of ['svg', 'png', 'pdf']) add(`media/brightdigit-logo.${ext}`, `logo/brightdigit-logo.${ext}`);
for (const ext of ['svg', 'png']) add(`media/brightdigit-logo-white.${ext}`, `logo/brightdigit-logo-white.${ext}`);

mkdirSync(OUT_DIR, { recursive: true });
const output = createWriteStream(OUT);
const zip = archiver('zip', { zlib: { level: 9 } });
zip.on('warning', (e) => console.warn(e));
zip.on('error', (e) => { throw e; });
zip.pipe(output);
const root = 'Mistico Press Kit';
zip.append(pressKitReadme(), { name: `${root}/README.txt` });
for (const [src, name] of files) zip.file(src, { name: `${root}/${name}` });
await zip.finalize();
await new Promise((r) => output.on('close', r));
console.log(`generate:press-kit — ${files.length + 1} files, ${(zip.pointer() / 1e6).toFixed(1)} MB → public/press/mistico-press-kit.zip`);
