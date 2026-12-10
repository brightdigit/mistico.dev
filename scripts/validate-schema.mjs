#!/usr/bin/env node
// Validates the JSON-LD in the built site.
//
// Every <script type="application/ld+json"> in dist/**/*.html must parse, have
// @context https://schema.org and a known @type, and carry the fields Google's
// rich results need for that type. Pages listed in EXPECTED must have their types.
//
// Usage: npm run check:schema  (after npm run build)

import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');

// Page → schema types it must contain.
const EXPECTED = {
  '/index.html': ['SoftwareApplication'],
  '/cloudkit-console-alternative/index.html': ['FAQPage'],
  '/support/index.html': ['FAQPage'],
};

const nonEmpty = (v) => typeof v === 'string' ? v.trim() !== '' : v !== undefined && v !== null;

const RULES = {
  SoftwareApplication(d, err) {
    for (const k of ['name', 'operatingSystem', 'applicationCategory', 'offers']) if (!nonEmpty(d[k])) err(`missing ${k}`);
    const offers = Array.isArray(d.offers) ? d.offers : [d.offers];
    offers.filter(Boolean).forEach((o, i) => {
      if (o['@type'] !== 'Offer') err(`offers[${i}] is not an Offer`);
      if (!/^\d+(\.\d+)?$/.test(String(o.price ?? ''))) err(`offers[${i}].price "${o.price}" is not a number`);
      if (!/^[A-Z]{3}$/.test(String(o.priceCurrency ?? ''))) err(`offers[${i}].priceCurrency is not an ISO 4217 code`);
    });
  },
  FAQPage(d, err) {
    if (!Array.isArray(d.mainEntity) || d.mainEntity.length === 0) return err('mainEntity must be a non-empty array');
    d.mainEntity.forEach((q, i) => {
      if (q['@type'] !== 'Question') err(`mainEntity[${i}] is not a Question`);
      if (!nonEmpty(q.name)) err(`mainEntity[${i}] has no name`);
      if (q.acceptedAnswer?.['@type'] !== 'Answer' || !nonEmpty(q.acceptedAnswer?.text)) err(`mainEntity[${i}] has no acceptedAnswer text`);
      if (/<[a-z]/i.test(q.acceptedAnswer?.text ?? '')) err(`mainEntity[${i}] answer contains HTML`);
    });
  },
  Article(d, err) {
    for (const k of ['headline', 'datePublished', 'author']) if (!nonEmpty(d[k])) err(`missing ${k}`);
    if (d.headline && d.headline.length > 110) err('headline is longer than 110 characters');
  },
  BreadcrumbList(d, err) {
    if (!Array.isArray(d.itemListElement) || d.itemListElement.length === 0) err('itemListElement must be a non-empty array');
  },
};

if (!existsSync(DIST)) {
  console.error('check:schema — dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

function htmlFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...htmlFiles(full));
    else if (name.endsWith('.html')) out.push(full);
  }
  return out;
}

const BLOCK = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
const errors = [];
let count = 0;

for (const file of htmlFiles(DIST)) {
  const page = '/' + file.slice(DIST.length + 1);
  const html = readFileSync(file, 'utf8');
  const found = new Set();
  let match;
  while ((match = BLOCK.exec(html)) !== null) {
    count++;
    const err = (msg) => errors.push(`${page}: ${msg}`);
    let data;
    try {
      data = JSON.parse(match[1]);
    } catch (e) {
      err(`invalid JSON (${e.message})`);
      continue;
    }
    if (data['@context'] !== 'https://schema.org') err('@context must be https://schema.org');
    const type = data['@type'];
    const rule = RULES[type];
    if (!rule) {
      err(`unknown @type "${type}" (add a rule to scripts/validate-schema.mjs)`);
      continue;
    }
    found.add(type);
    rule(data, (msg) => err(`${type}: ${msg}`));
  }
  for (const type of EXPECTED[page] ?? []) if (!found.has(type)) errors.push(`${page}: expected ${type} JSON-LD`);
}

for (const page of Object.keys(EXPECTED)) {
  if (!existsSync(join(DIST, page))) errors.push(`${page}: page not built`);
}

if (errors.length > 0) {
  console.error(`check:schema — ${errors.length} problem(s):\n`);
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
console.log(`check:schema — ${count} JSON-LD block(s) valid.`);
