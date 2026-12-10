// README.txt inside the press kit. Keep in step with src/pages/press.astro and src/config.ts.
import { readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const config = readFileSync(join(ROOT, 'src', 'config.ts'), 'utf8');
const value = (name) => config.match(new RegExp(`${name}\\s*=\\s*'([^']*)'`))?.[1] ?? '';
const pro = config.match(/pro:\s*'([^']*)'/)?.[1] ?? '';
const trial = config.match(/trial:\s*'([^']*)'/)?.[1] ?? '';

export const pressKitReadme = () => `MISTICO PRESS KIT
=================

Mistico is a native Mac app for CloudKit databases, made by BrightDigit.
Developers use it to browse and query the records in their app's CloudKit
container, read the live schema, review every edit as a diff before it
reaches iCloud, and commit to Production only after unlocking it on purpose.

Key facts
---------
Platform:   macOS
Works with: Apple CloudKit (Public, Private and Shared databases)
Price:      Free to download. Mistico Pro is a one-time ${pro} purchase
            with a ${trial}.
Developer:  BrightDigit (${value('COMPANY_WEBSITE_URL')})
Website:    ${value('WEBSITE_URL')}
Press page: ${value('WEBSITE_URL')}/press/
Contact:    ${value('SUPPORT_EMAIL')}

Features
--------
- Query builder with conditions, zones, sorting and saved queries
- Structure view with each field's indexes and security roles
- References in both directions, with broken references flagged
- Staged edits, Review Diff and conflict-safe commits using change tags
- Production opens read-only; commits ask you to type the record type
- Export to CSV and JSON (Pro)
- Keys and tokens stored in the user's iCloud Keychain

Folders
-------
icon/         App icon in several sizes (PNG, transparent corners)
screenshots/  2880px screenshots, light and dark appearance
share/        1200x628 image for articles and social posts
logo/         BrightDigit logo (when included)

Apple, CloudKit, iCloud, Mac and macOS are trademarks of Apple Inc.
`;
