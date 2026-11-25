// Support FAQ, grouped by topic. Used by /support/ (and its FAQPage JSON-LD).
import { PRICING } from '../config';

export interface FaqTopic {
  id: string;
  title: string;
  items: [question: string, answer: string][];
}

export const SUPPORT_FAQ: FaqTopic[] = [
  {
    id: 'setup',
    title: 'Setup and credentials',
    items: [
      ['Which credentials do I need?', 'For the Public database, a server-to-server key. For the Private and Shared databases, an API token plus web sign-in with your iCloud account. A management token is optional and lets Mistico read the live schema. Create all of them in Apple\'s CloudKit Console for your container.'],
      ['Where are my keys and tokens stored?', 'In your iCloud Keychain, so they sync to your other Macs signed in to the same Apple Account. They are only ever sent to Apple\'s CloudKit Web Services.'],
      ['Why can\'t I see the Private database for my users?', 'CloudKit doesn\'t allow anyone, including the app\'s developer, to read another user\'s private data. With web sign-in you see the private and shared data of the iCloud account you signed in with.'],
    ],
  },
  {
    id: 'querying',
    title: 'Querying',
    items: [
      ['Why do I get "Field \'recordName\' is not marked queryable"?', 'CloudKit can\'t list records of a type until its recordName field has a Queryable index. Add the index in the CloudKit Console (Schema ▸ Indexes), deploy it if you\'re querying Production, and run the query again.'],
      ['Why can\'t I sort or filter by a field?', 'Sorting needs a Sortable index and filtering needs a Queryable (or Searchable, for text tokens) index on that field. The Structure view shows which indexes each field has.'],
      ['Why is the record count approximate?', 'CloudKit returns results in pages. Use Count Exactly when you need the real total; it pages through every result.'],
    ],
  },
  {
    id: 'editing',
    title: 'Editing and commits',
    items: [
      ['When are my edits saved to CloudKit?', 'Only when you commit. Edits and deletes are staged on your Mac first, and Review Diff shows every old and new value. You can revert any single change before committing.'],
      ['What is a conflict?', 'Mistico sends each record\'s original change tag when it commits. If someone changed the record on the server after you loaded it, CloudKit returns a conflict instead of overwriting their change. Reload the record, then re-apply your edit.'],
      ['Why did some records save and others fail?', 'Commits to the default zone aren\'t atomic, so each record succeeds or fails on its own. Mistico keeps the failed ones staged with the error so you can fix and retry them.'],
    ],
  },
  {
    id: 'production',
    title: 'Production',
    items: [
      ['Why is my Production connection read-only?', 'Production connections open read-only so you can\'t change live data by accident. Unlock the connection on purpose to edit. Committing to Production is a Pro feature and asks you to type the record type\'s name.'],
      ['Can Mistico deploy schema to Production?', 'No. Deploy schema changes from the CloudKit Console. Mistico works with records, not schema deployment.'],
    ],
  },
  {
    id: 'purchases',
    title: 'Purchases and Restore',
    items: [
      ['What does Pro add?', `Production commits, unlimited saved queries, and export to CSV and JSON. Pro is a one-time ${PRICING.pro} purchase with a ${PRICING.trial}.`],
      ['How do I unlock Pro on another Mac?', 'Sign in to the Mac App Store with the same Apple Account and choose Restore Purchases in Mistico\'s settings.'],
      ['How do I get a refund?', 'Purchases go through Apple, so refunds do too. Request one at reportaproblem.apple.com.'],
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy',
    items: [
      ['Does BrightDigit see my CloudKit data?', 'No. Mistico talks directly to Apple\'s CloudKit Web Services. There is no BrightDigit server in between, and the app has no analytics or tracking SDKs.'],
    ],
  },
];
