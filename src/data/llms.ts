// Plain-text summaries for AI assistants (llms.txt convention).
import { APP_NAME, WEBSITE_URL, COMPANY_NAME, COMPANY_WEBSITE_URL, PRICING, CTA, SUPPORT_EMAIL } from '../config';
import { CONSOLE_COMPARISON, CONSOLE_FAQ } from './console';
import { SUPPORT_FAQ } from './support';

const summary = `# ${APP_NAME}

> ${APP_NAME} is a native macOS app for CloudKit databases, made by ${COMPANY_NAME}. It's a CloudKit Console alternative for working with records: browse and query the Public, Private and Shared databases, read the live schema, stage edits and review them as a diff, and commit to Production only after unlocking it on purpose and typing the record type's name.

- Platform: macOS
- Price: free to download; ${PRICING.summary}
- Get it: ${CTA.url}
- Website: ${WEBSITE_URL}/
- Support: ${SUPPORT_EMAIL}
- Developer: ${COMPANY_NAME} (${COMPANY_WEBSITE_URL})`;

const links = `## Pages

- [Home](${WEBSITE_URL}/): features, Production lock
- [CloudKit Console alternative](${WEBSITE_URL}/cloudkit-console-alternative/): side-by-side comparison with Apple's CloudKit Console and FAQ
- [Guides](${WEBSITE_URL}/guides/): fixes for common CloudKit problems
- [Release Notes](${WEBSITE_URL}/releases/): changelog for beta and stable releases
- [Support](${WEBSITE_URL}/support/): setup, querying, commits, purchases
- [Privacy Policy](${WEBSITE_URL}/privacy/)
- [Terms of Use](${WEBSITE_URL}/terms/)
- [Press kit](${WEBSITE_URL}/press/)

## Optional

- [Full text](${WEBSITE_URL}/llms-full.txt): features, comparison table and FAQs in one file`;

export const llmsTxt = `${summary}\n\n${links}\n`;

const features = `## Features

- Connections grouped by app and badged by environment (Development or Production)
- Public, Private and Shared databases (server-to-server key for Public; API token and web sign-in for Private and Shared)
- Query builder: field/operator/value conditions, zone picker, sort by any Sortable field, saved queries in folders, Count Exactly
- Structure view: each field's type and Queryable, Sortable and Searchable indexes, system fields and security roles (live schema with a management token, or from a .ckdb file, or inferred from results)
- References view: what a record points to and what points back, with broken references flagged
- Staged edits with Review Diff, per-change revert, and conflict-safe commits using each record's change tag
- Production opens read-only; unlocking shows a red band, and commits require typing the record type's name
- Export to CSV and JSON (Pro)
- Credentials stored in the user's iCloud Keychain; requests go only to Apple's CloudKit Web Services

## Pricing

- Free: unlimited connections, all three databases, queries, Structure and References, staged edits and commits in Development, Production read-only
- Pro (pricing coming soon, with a free trial): Production commits, unlimited saved queries, CSV and JSON export
- Business (per seat): planned after launch

## What stays in Apple's CloudKit Console

Creating server-to-server keys and API tokens, deploying and resetting schema, logs/telemetry/alerts, and Act As.`;

const cell = (v: string) => (v === 'yes' ? 'Yes' : v === 'no' ? 'No' : v);
const table = `## ${APP_NAME} vs CloudKit Console

| Task | ${APP_NAME} | CloudKit Console |
| --- | --- | --- |
${CONSOLE_COMPARISON.map(([t, m, c]) => `| ${t} | ${cell(m)} | ${cell(c)} |`).join('\n')}`;

const qa = (items: [string, string][]) => items.map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n');
const faqs = `## FAQ: switching from the CloudKit Console\n\n${qa(CONSOLE_FAQ)}\n\n## FAQ: support\n\n${SUPPORT_FAQ.map((t) => qa(t.items)).join('\n\n')}`;

export const llmsFullTxt = `${summary}\n\n${features}\n\n${table}\n\n${faqs}\n\n${links}\n`;
