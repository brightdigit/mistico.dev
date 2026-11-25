// CloudKit Console comparison and FAQ. Used by /cloudkit-console-alternative/ and llms-full.txt.
// Console claims come from Apple's docs and forum posts; verify against the live Console (mistico.dev#6).
import { PRICING } from '../config';

// [task, Mistico, CloudKit Console]. "yes" renders ✓, "no" renders —, anything else is shown as-is.
export const CONSOLE_COMPARISON: [string, string, string][] = [
  ['Browse and query records', 'yes', 'yes'],
  ['Public, Private, and Shared databases', 'yes', 'yes'],
  ['Native Mac app', 'yes', 'Web'],
  ['Stage edits and review a diff before saving', 'yes', 'no'],
  ['Revert a single change before committing', 'yes', 'no'],
  ['Production read-only until you unlock it', 'yes', 'no'],
  ['Conflict-safe saves with change tags', 'yes', 'no'],
  ['Export to CSV and JSON', 'Pro', 'no'],
  ['Create server-to-server keys and API tokens', 'no', 'yes'],
  ['Deploy and reset schema', 'no', 'yes'],
  ['Logs, telemetry, and alerts', 'no', 'yes'],
  ['Act As another iCloud user', 'no', 'yes'],
];

export const CONSOLE_FAQ: [string, string][] = [
  ['Does Mistico replace the CloudKit Console?', "For working with records, mostly yes: browsing, querying, editing, and committing. You'll still use the CloudKit Console to create keys and tokens, deploy or reset schema, read logs and telemetry, and use Act As."],
  ['Which credentials does Mistico need?', 'A server-to-server key for the Public database. For the Private and Shared databases, an API token plus web sign-in with your iCloud account. A management token is optional and lets Mistico read the live schema. Keys and tokens are stored in your iCloud Keychain.'],
  ["Can I see my users' private data?", "No. CloudKit doesn't allow it, and Mistico doesn't try. With web sign-in you see the private and shared data of the iCloud account you signed in with."],
  ["What happens if someone else changed a record I'm editing?", "Mistico sends each record's original change tag when you commit. If the record changed on the server after you loaded it, CloudKit returns a conflict instead of overwriting the newer version."],
  ['Is it safe to point Mistico at Production?', "Production connections open read-only. You unlock them on purpose, and every commit lists the exact records that will change and asks you to type the record type's name. You can also mark any connection as read-only."],
  ['How much does it cost?', `Mistico is free to download and works fully in Development. Pro is a one-time ${PRICING.pro} purchase with a ${PRICING.trial}, and adds Production commits, unlimited saved queries, and export to CSV and JSON.`],
];
