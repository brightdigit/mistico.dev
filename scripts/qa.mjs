#!/usr/bin/env node
// Visual and accessibility QA for the built site (mistico.dev#9). Runs in CI on pull requests (deploy.yml, "Run QA" step; qa-output/ is uploaded on failure).
//
// Serves dist/, then for every page × width × color scheme: checks for horizontal
// scroll, images without alt, and console/CSP errors, and saves a screenshot.
// Also checks the type-to-confirm demo, keyboard focus and the FAQ <details>.
//
// Usage: npm run build && npm run qa  [-- --out qa-output]
// Needs Playwright with Chromium, installed locally (npm i --no-save playwright) or globally.

import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { join, extname, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

// Playwright isn't a dependency of the site; use a local or global install (require honours NODE_PATH).
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  console.error('qa — Playwright not found. Run `npx -y playwright@latest install chromium` and `npm i --no-save playwright`.');
  process.exit(1);
}

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const outArg = process.argv.indexOf('--out');
const OUT = resolve(outArg > -1 ? process.argv[outArg + 1] : join(ROOT, 'qa-output'));
mkdirSync(OUT, { recursive: true });

const PAGES = ['/', '/cloudkit-console-alternative/', '/guides/', '/guides/recordname-not-marked-queryable/', '/support/', '/privacy/', '/terms/', '/press/', '/404.html'];
const WIDTHS = [1440, 1024, 768, 390];
const SCHEMES = ['light', 'dark'];
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain', '.xml': 'application/xml', '.zip': 'application/zip' };

const server = createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = join(DIST, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404, { 'Content-Type': 'text/html' }); res.end(readFileSync(join(DIST, '404.html'))); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, r));
const BASE = `http://localhost:${server.address().port}`;

const problems = [];
const fail = (msg) => { problems.push(msg); console.log(`  ✗ ${msg}`); };
const browser = await chromium.launch();

for (const scheme of SCHEMES) {
  for (const width of WIDTHS) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, deviceScaleFactor: 1 });
    // Block third-party requests (Plausible) so QA is offline and deterministic.
    await context.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());
    for (const path of PAGES) {
      const page = await context.newPage();
      const errors = [];
      page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|net::/.test(m.text())) errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(BASE + path, { waitUntil: 'networkidle' });
      const label = `${path} @${width} ${scheme}`;
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 0) {
        const culprits = await page.evaluate(() => [...document.querySelectorAll('body *')]
          .filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 1 && getComputedStyle(el).position !== 'fixed')
          .filter((el) => !el.closest('.hero-shot, .vs-table, pre, .prose table'))
          .slice(0, 3).map((el) => el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ')[0] : '')));
        if (culprits.length) fail(`${label}: horizontal scroll ${overflow}px (${culprits.join(', ')})`);
      }
      const noAlt = await page.$$eval('img:not([alt])', (els) => els.map((e) => e.getAttribute('src')));
      if (noAlt.length) fail(`${label}: images without alt: ${noAlt.join(', ')}`);
      if (errors.length) fail(`${label}: console errors: ${errors.join(' | ')}`);
      // Scroll through the page so lazy images load (and fail loudly if they're broken) before the screenshot.
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
        scrollTo(0, 0);
      });
      await page.waitForLoadState('networkidle');
      const broken = await page.$$eval('img', (els) => els.filter((e) => e.complete && e.naturalWidth === 0 && e.offsetParent !== null).map((e) => e.getAttribute('src')));
      if (broken.length) fail(`${label}: images failed to load: ${broken.join(', ')}`);
      const name = `${path.replace(/\/$/, '').replace(/^\//, '').replace(/[/.]/g, '_') || 'home'}-${width}-${scheme}.png`;
      await page.screenshot({ path: join(OUT, name), fullPage: true });
      await page.close();
    }
    await context.close();
  }
}

// Type-to-confirm demo.
{
  const page = await browser.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  const commit = page.locator('#confirm-commit');
  const input = page.locator('#confirm-input');
  const result = page.locator('#confirm-result');
  for (const [text, enabled] of [['', false], ['player', false], ['Playe', false], ['Player ', false], ['Player', true]]) {
    await input.fill(text);
    if ((await commit.isEnabled()) !== enabled) fail(`demo: Commit ${enabled ? 'disabled' : 'enabled'} for "${text}"`);
  }
  await commit.click();
  if (!/saved/.test(await result.textContent())) fail('demo: no success message after Commit');
  await input.fill('Pla');
  await page.locator('#confirm-cancel').click();
  if (!/Cancelled/.test(await result.textContent())) fail('demo: no message after Cancel');
  if ((await input.inputValue()) !== '') fail('demo: Cancel did not clear the input');
  if ((await result.getAttribute('aria-live')) !== 'polite') fail('demo: result is not a live region');
  await page.close();
}

// Keyboard: every focusable element shows a visible focus indicator.
for (const path of PAGES) {
  const page = await browser.newPage();
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  const count = await page.$$eval('a[href], button, input, summary', (els) => els.filter((e) => e.offsetParent !== null).length);
  const invisible = new Set();
  for (let i = 0; i < count; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      const visible = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none';
      return { visible, label: el.tagName.toLowerCase() + ':' + (el.textContent || el.getAttribute('aria-label') || el.id || '').trim().slice(0, 30) };
    });
    if (info && !info.visible) invisible.add(info.label);
  }
  if (invisible.size) fail(`${path}: no visible focus on ${[...invisible].slice(0, 5).join(', ')}`);
  await page.close();
}

// FAQ opens with the keyboard.
{
  const page = await browser.newPage();
  await page.goto(BASE + '/cloudkit-console-alternative/', { waitUntil: 'networkidle' });
  const second = page.locator('.faq details').nth(1);
  await second.locator('summary').focus();
  await page.keyboard.press('Enter');
  if (!(await second.evaluate((d) => d.open))) fail('FAQ: Enter did not open a question');
  await page.keyboard.press('Space');
  if (await second.evaluate((d) => d.open)) fail('FAQ: Space did not close a question');
  await page.close();
}

await browser.close();
server.close();
console.log(problems.length ? `\nqa — ${problems.length} problem(s). Screenshots in ${OUT}` : `\nqa — all checks passed. Screenshots in ${OUT}`);
process.exit(problems.length ? 1 : 0);
