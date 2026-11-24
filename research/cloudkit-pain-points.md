# CloudKit Container and Database Management: Developer Pain Points

**Date:** 2026-11-24
**Purpose:** Input for the Mistico marketing site (native macOS CloudKit database client)

**Methodology.** I ran web searches and then fetched primary sources wherever I could: Apple developer documentation (in its `.md` renderings), Apple technotes TN3162 and TN3164, the cktool page, the CloudKit Web Services archive, WWDC21/22 session pages, and individual Apple Developer Forums threads. Quotes are copied from fetched pages. Forum dates are shown as the forums show them (month and year only). Searches for Reddit and Hacker News returned no CloudKit-specific threads, so nearly all community evidence comes from the Apple Developer Forums. Items marked **[search-only]** appeared in search results but I could not fetch them, or did not try. Items marked **[unverified]** are inferences.

Caveat: most forum evidence is individual reports, not a survey. The recurrence of the same complaints across years (2015–2026) is the signal, not any single thread.

---

## 1. Executive summary

- **Production schema is one-way and permanent.** Apple's docs: "you can't delete record types or fields that are already in production." One developer used up 98 of 250 record-type slots on dead `CD_` types. Apple DTS said there is "no supported way to reclaim record type slots."
- **Dev/Prod schema drift is the #1 cause of broken sync.** "Forgot to deploy" and "deployed but the field isn't there" come up repeatedly. Builds work in Xcode and fail in TestFlight or the App Store with errors like `Cannot create or modify field ... in production schema` and `Field 'recordName' is not marked queryable`. Apple's suggested fix is to dump both schemas with cktool and diff them by hand, or to compare them manually in the Console.
- **The Console's query model is hostile to browsing.** Nothing is listable until you add a `QUERYABLE` index on `recordName`. Indexes build asynchronously, results come back in 200-row pages with an inconsistent "Show more" button, and the error messages can be misleading (for example, a `createdBy is not queryable` error for a query that doesn't filter on that field).
- **There's no undo, no backup, and no audit trail.** Developers asking how to recover deleted or overwritten CloudKit data get no answer, or get told it isn't possible. Dashboard deletes have historically been non-atomic, one round-trip per record.
- **Private data is opaque.** The Console shows only your own private database. "Act As iCloud Account" (WWDC22) needs that user's Apple ID sign-in, covers records only, and can't decrypt encrypted fields.
- **Authentication is a maze.** There are management tokens (schema only, "cannot interact with data"), user tokens (short-lived, so "frequent interactive authentication may be required"), API tokens with web-auth tokens (30-minute expiry, rotate on every request), and server-to-server keys (public database only). Mixing an API token with a server-to-server key fails the request.
- **The Console is a single point of failure.** Threads over many years report "Internal Error," blank "No containers found" screens, timeouts, and deploy buttons that are disabled or fail, sometimes while a release is blocked.
- **Conflicts are easy to get wrong.** `serverRecordChanged` requires merging into the *server* copy. Any write that ignores `recordChangeTag` risks overwriting someone else's change.

---

## 2. Themed pain points

### A. CloudKit Console usability

#### A1. Records aren't browsable until you add a `recordName` index
**Description.** Out of the box, querying a record type in the Console fails until you add a `QUERYABLE` index on the `recordName` system field. Developers instinctively add `recordName` as a *field*, which is wrong. Index builds are asynchronous, so the fix doesn't take effect right away.
**Evidence.**
- Apple docs: "You add a `QUERYABLE` index to this field to enable searching for records by type in the CloudKit Database app and in code." ([Apple: Inspecting and Editing an iCloud Container's Schema](https://developer.apple.com/documentation/cloudkit/inspecting-and-editing-an-icloud-container-s-schema.md))
- cktool docs: "queries without filters require the `___recordID` to have a `Queryable` index applied, as do fields specified in the optional `--filters` argument." ([Apple: Using cktool](https://developer.apple.com/icloud/ck-tool/))
- Forum user (Jun '21): fetching in the Console fails with "Field 'recordName' is not marked queryable." Apple staff: "index creation requests are immediate, but the indexes themselves may take time to create." ([Forums 683047](https://developer.apple.com/forums/thread/683047))
- Community fix (Jul '24): "You should not add 'recordName' as a **field** manually. In the **Index** page, press Add and choose it in the form." (same thread)
- Other threads on the same error: [79126](https://developer.apple.com/forums/thread/79126), [764359](https://developer.apple.com/forums/thread/764359), [692512 "cannot create index on recordName"](https://developer.apple.com/forums/thread/692512) **[search-only]**

#### A2. Misleading index errors
**Description.** Error messages sometimes name a field the query never touched.
**Evidence.** Forum post (Sep '25): "CloudKit Query on Custom Indexed Field fails with misleading 'createdBy is not queryable' error." It has 0 replies. ([Forums 799540](https://developer.apple.com/forums/thread/799540))
Related: "Field '___modTime' is not marked sortable" ([Forums 729861](https://developers.apple.com/forums/thread/729861)) **[search-only]**

#### A3. Pagination, truncation and counts
**Description.** The Console lists records in pages of about 200 with an unreliable "Show more" control. There's no obvious way to get an exact count of matching records.
**Evidence.**
- Forum (May '19): "I get the first 200 records. At the bottom of the screen it states '200 Records listed'. Sometimes it also includes an option button 'Show more' - but not always." It has 0 replies. ([Forums 116932](https://developer.apple.com/forums/thread/116932))
- "CloudKit console truncates the rows when there are too many" ([Forums 826759](https://developer.apple.com/forums/thread/826759)) **[search-only]**. "CloudKit query only returns 300 records" ([Forums 41836](https://developer.apple.com/forums/thread/41836)) **[search-only]**

#### A4. Indexed queries silently returning nothing in Production
**Description.** Indexes can end up in a state where only lookups by `recordName` work. The developer has no tool to inspect or rebuild them.
**Evidence.** Forum (Aug '25): "'No records found' ... I can then query for recordName and get that individual record back. BUT no other queries work." Also: "Is there a way to reset indexes on prod?" Apple redirected the question to another thread without answering it. ([Forums 797777](https://developer.apple.com/forums/thread/797777))

#### A5. No bulk edit, import or export in the Console
**Description.** The Console has no CSV/JSON import or export of records and no multi-record edit. Historically, dashboard deletes ran record by record and could be interrupted, after which "deleted" records reappeared.
**Evidence.**
- Forum (Dec '15): "although the dashboard shows them deleted instantly they are actually deleted one-by-one with a roundtrip to the server for each ... Navigating away from this page would have cancelled the delete and then the records would re-appear." ([Forums 6466](https://developer.apple.com/forums/thread/6466)) *(Old thread, and the current Console may behave differently.)*
- A Stack Overflow question, "Is there anyway to import bulk data through the CloudKit dashboard," surfaced in search. Per the search summary, the answer said records can only be created one at a time. **[search-only; mirror URL redirected, so I could not verify it]** (`stackoverflow.com/questions/32574466`)
- I found no Apple documentation describing Console bulk import/export. cktool offers `query-records` and `create-record` but no export of record data. ([Apple: Using cktool](https://developer.apple.com/icloud/ck-tool/)) **[Absence of a feature inferred from the docs I read]**

#### A6. Console reliability: web-only, single point of failure
**Description.** The Console is the only GUI. When it breaks, developers can't inspect data or deploy schema. Apple's status page often shows green during these failures.
**Evidence.**
- "CloudKit Console unresponsive" ([Forums 688962](https://developer.apple.com/forums/thread/688962)) **[search-only]**. Search summary quote: "started to be unresponsive for hours today."
- "CloudKit Dashboard has been down for 24+ hours" ([Forums 653997](https://developer.apple.com/forums/thread/653997)) **[search-only]**
- "CloudKit Console - Stopped working ... 'An error has caused this web page to stop working correctly.'" ([Forums 785122](https://developer.apple.com/forums/thread/785122)) **[search-only]**. "CloudKit Database console crashes" ([Forums 785082](https://developer.apple.com/forums/thread/785082)) **[search-only]**
- "iCloud Dashboard returns 'Internal Error' when querying records across all containers" ([Forums 839302](https://developer.apple.com/forums/thread/839302)) **[search-only]**. "'Internal Error' in CloudKit Dashboard" ([Forums 762122](https://developer.apple.com/forums/thread/762122)) **[search-only]**

### B. Schema management

#### B1. Production schema is additive-only and irreversible
**Description.** After deployment you can't delete or rename types or fields. Mistakes are permanent, and the 250 record-type cap can be exhausted.
**Evidence.**
- Apple: "To prevent conflicts, you can't delete record types or fields that are already in production. Every time you deploy the development schema, its additive changes merge into the production schema." ([Apple: Deploying an iCloud Container's Schema](https://developer.apple.com/documentation/cloudkit/deploying-an-icloud-container-s-schema.md))
- Apple: "You can delete a record type only in the development environment and only when that record type isn't in production." ([Apple: Inspecting and Editing…](https://developer.apple.com/documentation/cloudkit/inspecting-and-editing-an-icloud-container-s-schema.md))
- WWDC21: "Since production changes cannot be reversed, this diff view gives me a quick way to confirm that only my intended changes end up in the production environment." ([WWDC21 10117 Meet CloudKit Console](https://developer.apple.com/videos/play/wwdc2021/10117/))
- Forum: "So 39% of the budget belongs to a framework we no longer use, and because the production schema is append-only we cannot reclaim any of it." Apple DTS replied: "There is no supported way to reclaim record type slots in a CloudKit production environment, because a CloudKit production schema is additive only." ([Forums 841397](https://developer.apple.com/forums/thread/841397))
- Forum asker: "once deployed to production, it's impossible to delete or modify any types or fields." ([Forums 748719](https://developer.apple.com/forums/thread/748719))

#### B2. Forgetting to deploy, or partial deploys, breaks shipped apps
**Description.** Debug builds use Development and TestFlight/App Store builds use Production. If the schema isn't fully deployed, sync fails in the field, sometimes silently for months.
**Evidence.**
- TN3164: "If the debug build of your app synchronizes correctly but the App Store or TestFlight build doesn't, it is most likely because you haven't deployed your CloudKit schema to the production environment." ([Apple TN3164](https://developer.apple.com/documentation/technotes/tn3164-debugging-the-synchronization-of-nspersistentcloudkitcontainer.md))
- Forum (Jun '25): "I forgot to deploy my CloudKit schema changes from development to production - an oversight that unfortunately went unnoticed for 2.5 months." It has 0 replies. ([Forums 790711](https://developer.apple.com/forums/thread/790711))
- Forum (Jan '25): "I made the mistake of distributing my app to users before 'going to prod' with CloudKit." Apple DTS: "the data will stay on the device and will not be synchronized across devices." ([Forums 771966](https://developer.apple.com/forums/thread/771966))
- Forum (Apr '24): "The CloudKit Console says the development schema [...] is indicated as deployed to production. However I DO NOT see it over on the production side." ([Forums 749729](https://developer.apple.com/forums/thread/749729))
- Apple DTS (Feb '26), on "recordName is not marked queryable" in TestFlight: "it will indicate that the CloudKit schema in the development environment is not completely deployed to the production environment." The remedy offered is to use CKTool "to dump the schemas ... and then compare and contrast them." ([Forums 814617](https://developer.apple.com/forums/thread/814617))

#### B3. Deploy itself fails
**Evidence.** Forum (Mar '25): "When attempting to deploy through the CloudKit Dashboard, I either get an 'Internal Error' message or the deployment button is disabled." Apple DTS: "I have no comment about when the issue will be fixed." ([Forums 777449](https://developer.apple.com/forums/thread/777449)) See also [852738](https://developer.apple.com/forums/thread/852738) and [850465](https://developer.apple.com/forums/thread/850465) **[search-only]**, and [774269 "Cannot promote schema with empty type"](https://developer.apple.com/forums/thread/774269) **[search-only]**.

#### B4. Schema-as-code exists, but it's CLI-only, development-only for import, and lossy
**Description.** cktool and the `.ckdb` text schema let teams version their schema. However, import targets Development only, promotion to Production still goes through the dashboard, comments aren't preserved, and omitting a system field from a later import silently drops its index.
**Evidence.**
- Apple: "The CloudKit command line tools download, verify, and install a schema to your container's sandbox environment, while the CloudKit dashboard promotes a schema to the production environment." ([Apple: Integrating a Text-Based Schema](https://developer.apple.com/documentation/cloudkit/integrating-a-text-based-schema-into-your-workflow.md))
- Apple: "CloudKit doesn't preserve the comments in your schema when you upload them to CloudKit." The same page says that if a system field is later unmentioned, "CloudKit drops the index on the field, and the user query performance may degrade or fail as a result." (same page)
- cktool: "Import schema file. This applies a file-based schema definition against the development database for testing." ([Apple: Using cktool](https://developer.apple.com/icloud/ck-tool/))

#### B5. Resetting Development is all-or-nothing, and Production can't be reset
**Evidence.** Apple: "You can reset the development environment ... to remove all records. If your schema isn't in production, resetting the development environment also deletes all record types." ([Apple: Deploying…](https://developer.apple.com/documentation/cloudkit/deploying-an-icloud-container-s-schema.md)) There is no equivalent for Production, and containers can't be deleted, only hidden: "You can hide a CloudKit container using CloudKit Console ... but can't delete an existing container." ([Apple TN3164](https://developer.apple.com/documentation/technotes/tn3164-debugging-the-synchronization-of-nspersistentcloudkitcontainer.md))

### C. Development vs Production confusion and risk

**Description.** Two environments with independent data and schema share one Console UI, toggled by a selector. Debug builds hit Dev and TestFlight hits Prod by default. Forum answers repeatedly say "check you're looking at the right environment." The Console lets you edit Production records directly (the only guard is the team-admin privilege needed for schema deploys). I found no documented confirmation step for Production record edits. **[unverified: based on docs and forum answers, not first-hand Console use]**
**Evidence.**
- Apple: "For testing purposes, your app in development can access either the development or the production environment." ([Apple: Deploying…](https://developer.apple.com/documentation/cloudkit/deploying-an-icloud-container-s-schema.md))
- Forum asker (Nov '21): "I think I messed up my data switching between development and production." ([Forums 694740](https://developer.apple.com/forums/thread/694740))
- Forum (Aug '22): asked whether Production public-DB records can be edited in the Console. Accepted answer: "Yes, you can…" ([Forums 713140](https://developer.apple.com/forums/thread/713140))
- Apple DTS, on how an app can detect its environment: "There isn't." ([Forums 771966](https://developer.apple.com/forums/thread/771966))

### D. Authentication and credentials

#### D1. Four credential types, each with a narrow scope
**Evidence.**
- Management token: per the cktool man page/docs, it is used for schema work and cannot touch data. "Schema Management commands require the Management Token to be provided." ([Apple: Using cktool](https://developer.apple.com/icloud/ck-tool/)). The automation page says tokens have "a default lifespan of one year." ([Apple: Automating CloudKit Development](https://developer-mdn.apple.com/icloud/cloudkit/automating/)) **[search-only snippet]**
- User token: "Note that due to the short lifespan of the user token, frequent interactive authentication may be required." ([Apple: Using cktool](https://developer.apple.com/icloud/ck-tool/))
- Server-to-server key: "Use a server-to-server key to access the public database of a container as the developer who created the key." ([Apple: CloudKit Web Services – Composing Web Service Requests](https://developer.apple.com/library/archive/documentation/DataManagement/Conceptual/CloudKitWebServicesReference/SettingUpWebServices.html))
- Mixing credentials fails: "If you use an API token to access a container, don't use a server-to-server key. If you use both methods, the request will fail." (same page)
- Web auth token: "By default, the web authentication token expires 30 minutes after it is created." It is also single-use: "Each token is intended for a single round trip to the server." (same page)

#### D2. Developers try server-to-server keys on the private DB and get opaque errors
**Evidence.** Forum: "if I change from public to private in the requesturl, I get the response: '500 - Internal Error'." Apple DTS: "A server-to-server key is for a server script to authenticate with CloudKit and make API calls to a **public database** ... To access a **private database** ... consider using an API token." ([Forums 807868](https://developer.apple.com/forums/thread/807868)) A separate thread reports a 401 with a server-to-server key, with 0 replies. ([Forums 785207](https://developer.apple.com/forums/thread/785207))

### E. Can't see users' private or shared data

**Description.** By default the Console shows only the signed-in developer's private database. Act As iCloud Account (WWDC22) helps, but it needs the target account's sign-in, covers records only, and can't read encrypted fields. Shared-database zones are confusing: an owner's shared zone lives in their *private* DB.
**Evidence.**
- Forum (Jan '18): the dashboard only showed the private database for the developer's own account, so test-account data was invisible. A 2022 reply points to "Act As iCloud Account…" ([Forums 94696](https://developer.apple.com/forums/thread/94696))
- WWDC22: "Now you have the ability to sign in as a separate iCloud account to view private data." Also: "Attempting to access schema will halt the Act As session." And: "Only the original user who owns the data can decrypt it." ([WWDC22 10115](https://developer.apple.com/videos/play/wwdc2022/10115/))
- Use Your Loaf: "I can't ever imagine asking a user to give me their iCloud account details." And: "Switching containers, environment, or using the stop button will sign you out of the user." ([Use Your Loaf: CloudKit Console Act As iCloud Account](https://useyourloaf.com/blog/cloudkit-console-act-as-icloud-account/))
- Shared DB: a forum reply in the search results says that on the owner side, "a shared zone is in the private database, not in the shared database." Participant zones didn't appear under Shared Database in the Console. ([Forums 762572](https://developer.apple.com/forums/thread/762572)) **[search-only]**

### F. Sync and conflict debugging

**Description.** Correct conflict handling requires the server's `recordChangeTag`. Saves with a stale tag raise `serverRecordChanged`, and any tool or script that force-overwrites can clobber a concurrent change.
**Evidence.**
- Apple: "This error indicates that the server's version of the record is newer than the local version the client's trying to save." And: "Merging into either of the other two copies of the record results in another conflict error because those records have the old record change tag." ([Apple: CKError.serverRecordChanged](https://developer.apple.com/documentation/cloudkit/ckerror/serverrecordchanged.md))
- A forum thread asks whether a 3-way merge is possible ([Forums 719333](https://developer.apple.com/forums/thread/719333)) **[search-only]**. Another discusses CKSyncEngine conflicts and RecordSavePolicy ([Forums 731540](https://developer.apple.com/forums/thread/731540)) **[search-only]**.

### G. Core Data / SwiftData + CloudKit mirroring visibility

**Description.** `NSPersistentCloudKitContainer` and SwiftData generate `CD_`-prefixed types and fields, plus extra `_ckAsset` companion fields. Developers must cross-reference these in the Console to debug sync. Apple's own debugging workflow assumes you can find the record in the Console.
**Evidence.**
- Apple docs (via search): CloudKit prefixes record types and fields created for Core Data entities with `CD_`, and string/binary/transformable attributes get a `CD_[attribute]_ckAsset` field. ([Apple: Reading CloudKit Records for Core Data](https://developer.apple.com/documentation/coredata/reading-cloudkit-records-for-core-data.md)) **[search-only]**
- TN3164: "To debug a synchronization issue, look into the system logs in Xcode console or a sysdiagnose." It also notes polling for the public DB happens "once every 30 minutes" in development and "up to once every 24 hours in production," and "There is no API for apps to configure the timing." ([Apple TN3164](https://developer.apple.com/documentation/technotes/tn3164-debugging-the-synchronization-of-nspersistentcloudkitcontainer.md))
- TN3163 (via search) suggests looking for the record in CloudKit Console: if the Console can't find it, the data probably wasn't exported. ([Apple TN3163](https://developer.apple.com/documentation/technotes/tn3163-understanding-the-synchronization-of-nspersistentcloudkitcontainer.md)) **[search-only]**
- Dead `CD_` types consumed 98 of 250 slots ([Forums 841397](https://developer.apple.com/forums/thread/841397)). Records not appearing in the Console: [Forums 760899](https://developer.apple.com/forums/thread/760899), [701394](https://developer.apple.com/forums/thread/701394) **[search-only]**.

### H. Assets

**Description.** Asset fields are opaque in web tooling. Older docs say the dashboard shows only the size. When you edit an asset, the previous file is simply gone.
**Evidence.** An Apple Quick Start (legacy) page in search results says that for records with an Asset, "CloudKit Dashboard displays the size of the binary data." ([Apple: Using Asset and Location Fields](https://developer.apple.com/library/ios/documentation/DataManagement/Conceptual/CloudKitQuickStart/AddingAssetsandLocations/AddingAssetsandLocations.html)) **[search-only; legacy doc, so current Console behavior unverified]**. "CKAssets Download Even When desiredKeys Excludes Them" ([Forums 729468](https://developer.apple.com/forums/thread/729468)) **[search-only]**. Evidence on assets is thin. Treat this as a lower-confidence theme.

### I. Zones, subscriptions, telemetry and logs

**Description.** The Console has Telemetry and Logs apps (WWDC21), so their existence isn't the gap. Reliability and depth are the complaints. Subscriptions are visible only per environment and per user context.
**Evidence.**
- WWDC21 describes the Logs app as "a great tool for debugging and investigations, both during development and in production." ([WWDC21 10117](https://developer.apple.com/videos/play/wwdc2021/10117/))
- Forum (2019): "Cannot get Telemetry data or Usage Data, cannot view Logs, cannot see Subscriptions, and notifications are not being sent." No Apple response. ([Forums 115003](https://developer.apple.com/forums/thread/115003))
- The zone limit is 1,000 per container: "The number of record zones in a CloudKit container is limited to 1000." ([Apple TN3164](https://developer.apple.com/documentation/technotes/tn3164-debugging-the-synchronization-of-nspersistentcloudkitcontainer.md))
- "CloudKit Dashboard Does Not Show Custom Zone" ([Forums 53086](https://developer.apple.com/forums/thread/53086)) **[search-only]**

### J. No audit trail, undo or backup

**Evidence.**
- Forum (Nov '21): "Does Apple provide any mechanism to recover a previous version of the private cloudkit database? Like the state it was last week? Probably not, but I thought I'd ask." It has 0 replies. ([Forums 694740](https://developer.apple.com/forums/thread/694740))
- Forum (Jul '22): "On iCloud.com, I see no way to do such a thing. On CloudKit console, I don't see any possibility." A 2025 reply: "I encountered a similar issue but, unfortunately, did not have any backup data available." ([Forums 709701](https://developer.apple.com/forums/thread/709701))
- All records vanished, with no deletion entries in the Console ([Forums 847604](https://developer.apple.com/forums/thread/847604)) **[search-only]**

### K. Rate limits, quotas and hard limits

**Evidence.**
- TN3162: "When the CloudKit server enforces throttles, it returns an error with a `retryAfter` value." Also: "There is no API for an app to configure the expiration time." And: "A retried request is not guaranteed to succeed." ([Apple TN3162](https://developer.apple.com/documentation/technotes/tn3162-understanding-cloudkit-throttles.md))
- TN3164: throttle "expiration time can be hours." Limits: 256 fields per record type, 1 MB per record (excluding assets), 1,000 zones per container. ([Apple TN3164](https://developer.apple.com/documentation/technotes/tn3164-debugging-the-synchronization-of-nspersistentcloudkitcontainer.md))
- A forum quote in search results says the retry-after value was "always 173, so I can't even write smart retry logic." ([Forums 770908](https://developer.apple.com/forums/thread/770908)) **[search-only; attribution to this specific thread uncertain]**
- A per-request batch limit (often cited as 400 records) could **not** be verified in this research. Don't use it in marketing copy.

---

## 3. Pain point to Mistico feature map

| # | Pain point | Mistico feature that addresses it | Strength / honesty note |
|---|---|---|---|
| A1/A2 | `recordName` / "not marked queryable" errors; misleading index errors | Structure view shows Queryable/Sortable/Searchable per field, including system fields | **Partial.** It makes missing indexes visible. Whether Mistico *creates* indexes or explains the error up front isn't stated, so don't claim it. |
| A3 | 200-row pages, unreliable "Show more", no counts | Spreadsheet-style grid; "Count Exactly" | **Good** for counts. Confirm grid paging behavior before claiming "all records." |
| A4 | Prod indexes silently broken | Structure view with live schema (management token) | **Partial.** It shows declared indexes but can't detect or repair an index stuck in a bad state server-side. |
| A5 | No bulk edit | Staged edits across many records, Review Diff, one `modifyRecords` request | **Good.** |
| A5 | No CSV/JSON import or export | — | **Gap** (not in the feature list). |
| A6 | Web-only, crashy Console | Native macOS app | **Partial.** It still depends on CloudKit server availability, so it doesn't fix server-side "Internal Error"s. Avoid implying otherwise. |
| B1 | Irreversible Production schema | Structure view and .ckdb view to inspect before deploying | **Weak.** Mistico doesn't appear to deploy schema, so it can't prevent mistakes there. It only aids review. |
| B2 | Dev/Prod schema drift | Saved connections with Dev/Prod badges; live schema via management token; .ckdb view | **Partial.** A side-by-side Dev vs Prod schema diff would directly answer Apple DTS's "dump and compare" advice. **Gap / opportunity** unless already built. |
| B4 | Schema-as-code is CLI-only | .ckdb view | **Partial.** It's view-only as far as the feature list says. |
| C | Dev/Prod confusion; accidental Prod edits | Dev/Prod badges; Production locked by default; type-the-record-type-name confirmation | **Strong** differentiator vs. the Console. |
| D | Credential sprawl | Saved connections storing server-to-server key / management token per container | **Good** for organizing. Note the server-to-server key is public DB only, so private/shared access still needs a user credential. Verify how Mistico handles that before claiming "all three databases with one key." |
| E | Can't see other users' private data | Browse Private/Shared DBs | **Partial / caution.** The New Connection sheet (`09-new-connection-light.png`) takes a server-to-server key for the Public database and a *user credential* (API token + web sign-in) for the Private and Shared databases. That reaches the signed-in iCloud account's own private and shared data, much like "Act As". It does not, and cannot, read other users' private data, so copy must not imply it does. |
| F | Conflict risk / overwrites | `recordChangeTag` on save; conflicts surface instead of overwriting | **Strong**, and it maps to Apple's documented semantics. |
| G | `CD_` mirroring opacity | Record-type browser, grid, References view | **Partial.** There's no special `CD_` handling in the feature list. A "Core Data mode" that strips prefixes and hides `_ckAsset` companions would be an **opportunity**. |
| H | Assets opaque | Inspector edits assets, with "Was X" originals | **Good** (shows the original before commit). |
| I | Telemetry/logs/subscriptions | — | **Gap.** No logs, telemetry or subscription views listed. |
| J | No audit trail / undo | Staged edits + Review Diff; "Was X" originals | **Partial.** It gives pre-commit review, not post-commit history or backup. Don't claim "undo" or "backup." |
| K | Throttles / limits | Single batched `modifyRecords` request | **Minor.** Fewer requests helps, but no throttle handling or visibility is listed **[unverified]**. |
| — | Saved queries | Saved queries | **Parity.** The Console has saved queries too (WWDC21), so don't market this as unique. |
| — | References between records | References view | **Nice-to-have.** I found no strong forum evidence of this pain. |

---

## 4. Candidate headlines and taglines

1. **"Production is locked. Until you say otherwise."** (C: accidental Prod edits)
2. **"Review the diff before CloudKit does."** (staged edits; the irreversible-deploy mindset from WWDC21's own "production changes cannot be reversed")
3. **"Concurrent edits come back as conflicts, not casualties."** (F: `recordChangeTag`)
4. **"Your CloudKit data, in a real Mac app."** (A6: web-only Console)
5. **"Know your indexes before CloudKit tells you 'not marked queryable.'"** (A1/A2)
6. **"Count Exactly. Not '200 Records listed.'"** (A3, from the forum quote)
7. **"Development or Production? Always know which one you're touching."** (B2/C)
8. **"Every field, every index, every role: _creator, _icloud, _world."** (Structure view; B4)
9. **"Edit fifty records. Send one request."** (A5 bulk edit)
10. **"See what an asset was before you replace it."** (H, "Was X")
11. **"One window for every container, key and token."** (D credential sprawl)
12. **"Because CloudKit has no undo, Mistico has a review step."** (J; honest framing, no claim of real undo)

Avoid: "back up your CloudKit data," "undo production changes," "see any user's private data," "fix sync," and any specific batch limit numbers. None of these are supported by Mistico's features or by verified facts.

---

## 5. Full source list

### Apple documentation (fetched)
- Inspecting and Editing an iCloud Container's Schema: https://developer.apple.com/documentation/cloudkit/inspecting-and-editing-an-icloud-container-s-schema.md
- Deploying an iCloud Container's Schema: https://developer.apple.com/documentation/cloudkit/deploying-an-icloud-container-s-schema.md
- Integrating a Text-Based Schema into Your Workflow: https://developer.apple.com/documentation/cloudkit/integrating-a-text-based-schema-into-your-workflow.md
- CKError.serverRecordChanged: https://developer.apple.com/documentation/cloudkit/ckerror/serverrecordchanged.md
- TN3162 Understanding CloudKit throttles: https://developer.apple.com/documentation/technotes/tn3162-understanding-cloudkit-throttles.md
- TN3164 Debugging the synchronization of NSPersistentCloudKitContainer: https://developer.apple.com/documentation/technotes/tn3164-debugging-the-synchronization-of-nspersistentcloudkitcontainer.md
- Using cktool: https://developer.apple.com/icloud/ck-tool/
- CloudKit Web Services Reference, Composing Web Service Requests (archive): https://developer.apple.com/library/archive/documentation/DataManagement/Conceptual/CloudKitWebServicesReference/SettingUpWebServices.html

### Apple documentation (search results only)
- TN3163 Understanding the synchronization of NSPersistentCloudKitContainer: https://developer.apple.com/documentation/technotes/tn3163-understanding-the-synchronization-of-nspersistentcloudkitcontainer.md
- Reading CloudKit Records for Core Data: https://developer.apple.com/documentation/coredata/reading-cloudkit-records-for-core-data.md
- Automating CloudKit Development: https://developer-mdn.apple.com/icloud/cloudkit/automating/
- cktool man page (third-party mirror): https://keith.github.io/xcode-man-pages/cktool.1.html
- Using Asset and Location Fields (legacy): https://developer.apple.com/library/ios/documentation/DataManagement/Conceptual/CloudKitQuickStart/AddingAssetsandLocations/AddingAssetsandLocations.html

### WWDC (fetched)
- WWDC21 10117 Meet CloudKit Console: https://developer.apple.com/videos/play/wwdc2021/10117/
- WWDC22 10115 What's new in CloudKit Console: https://developer.apple.com/videos/play/wwdc2022/10115/

### Apple Developer Forums (fetched)
- 683047 Console fetch fails, recordName not queryable: https://developer.apple.com/forums/thread/683047
- 814617 recordName not queryable in TestFlight (DTS answer): https://developer.apple.com/forums/thread/814617
- 799540 Misleading "createdBy is not queryable": https://developer.apple.com/forums/thread/799540
- 116932 Dashboard shows only 200 records: https://developer.apple.com/forums/thread/116932
- 797777 Console fails to query indexed records in Production: https://developer.apple.com/forums/thread/797777
- 6466 Deleted CloudKit records reappear: https://developer.apple.com/forums/thread/6466
- 841397 Record-type limit, 98 dead CD_ types: https://developer.apple.com/forums/thread/841397
- 748719 When to deploy schema to Production: https://developer.apple.com/forums/thread/748719
- 790711 Data loss from delayed schema deployment: https://developer.apple.com/forums/thread/790711
- 771966 SwiftData shipped before deploying to Prod: https://developer.apple.com/forums/thread/771966
- 749729 CD_ field missing in Production schema: https://developer.apple.com/forums/thread/749729
- 777449 Cannot deploy schema, Internal Error: https://developer.apple.com/forums/thread/777449
- 807868 Server-to-server key on private DB gives 500: https://developer.apple.com/forums/thread/807868
- 785207 Server-to-server key 401: https://developer.apple.com/forums/thread/785207
- 94696 Viewing test account private data: https://developer.apple.com/forums/thread/94696
- 115003 Dashboard logs and telemetry broken: https://developer.apple.com/forums/thread/115003
- 694740 Any backup of private CloudKit data?: https://developer.apple.com/forums/thread/694740
- 709701 Recover container content deleted by mistake: https://developer.apple.com/forums/thread/709701
- 713140 Updating Production public records from the Console: https://developer.apple.com/forums/thread/713140

### Apple Developer Forums (search results only)
- 79126: https://developer.apple.com/forums/thread/79126
- 764359: https://developer.apple.com/forums/thread/764359
- 692512: https://developer.apple.com/forums/thread/692512
- 729861: https://developers.apple.com/forums/thread/729861
- 826759: https://developer.apple.com/forums/thread/826759
- 41836: https://developer.apple.com/forums/thread/41836
- 688962: https://developer.apple.com/forums/thread/688962
- 653997: https://developer.apple.com/forums/thread/653997
- 785122: https://developer.apple.com/forums/thread/785122
- 785082: https://developer.apple.com/forums/thread/785082
- 839302: https://developer.apple.com/forums/thread/839302
- 762122: https://developer.apple.com/forums/thread/762122
- 852738: https://developer.apple.com/forums/thread/852738
- 850465: https://developer.apple.com/forums/thread/850465
- 774269: https://developer.apple.com/forums/thread/774269
- 762572: https://developer.apple.com/forums/thread/762572
- 719333: https://developer.apple.com/forums/thread/719333
- 731540: https://developer.apple.com/forums/thread/731540
- 760899: https://developer.apple.com/forums/thread/760899
- 701394: https://developer.apple.com/forums/thread/701394
- 729468: https://developer.apple.com/forums/thread/729468
- 53086: https://developer.apple.com/forums/thread/53086
- 847604: https://developer.apple.com/forums/thread/847604
- 770908: https://developer.apple.com/forums/thread/770908

### Blogs and press
- Use Your Loaf, CloudKit Console Act As iCloud Account (fetched): https://useyourloaf.com/blog/cloudkit-console-act-as-icloud-account/
- AppleInsider, "iCloud sync errors that Apple isn't addressing are infuriating developers" (Jan 2022), **search-only; fetch returned 403**: https://appleinsider.com/articles/22/01/24/icloud-sync-errors-that-apple-isnt-addressing-are-infuriating-developers

### Not found
- I found no CloudKit-specific Hacker News or Reddit threads via search. The community evidence is almost entirely Apple Developer Forums. A follow-up pass searching reddit.com/r/iOSProgramming and r/swift directly may add color.
