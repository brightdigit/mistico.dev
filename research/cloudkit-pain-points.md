# CloudKit Container and Database Management: Developer Pain Points

**Date:** 2026-11-24 (first pass); second pass 2026-11-24
**Purpose:** Input for the Mistico marketing site (native macOS CloudKit database client)
**Companion docs:** `cloudkit-competitors.md` (tool landscape), `developer-interview-guide.md` (validation plan)

**Methodology.** I ran web searches and then fetched primary sources wherever I could: Apple developer documentation (in its `.md` renderings), Apple technotes TN3162, TN3163 and TN3164, the cktool page, the CloudKit Web Services archive, WWDC21–26 session pages, and individual Apple Developer Forums threads. Quotes are copied from fetched pages. Forum dates are shown as the forums show them (month and year only). Items marked **[search-only]** appeared in search results but I could not fetch them, or did not try. Items marked **[unverified]** are inferences.

**Second pass (same day).** The first pass relied almost entirely on the Apple Developer Forums. The second pass added:
- **Stack Overflow**, via the Stack Exchange API. Scores (votes) and view counts are as of 2026-11-24 and are written as "*score* / *views*". API reads count as fetched.
- **GitHub issues**, via `gh` (issue bodies read; comment counts as of 2026-11-24).
- **Mastodon** posts (read via the public status API), **Hacker News** (Algolia API), developer **blogs**, Michael Tsai's link blog, and **WWDC23–26** session pages.
- Re-fetches of Apple pages that were search-only in the first pass.

Channels that yielded little or nothing: **Reddit** (search and JSON endpoints blocked; one thread seen only as a citation), **Bluesky** (search API unusable), **Swift Forums** (no threads on Console, schema or CKSyncEngine pain), **podcasts** (Under the Radar only, search-only). The Apple Developer Forums remain the richest single source, but every theme now has at least one independent non-Apple source.

Caveat: most evidence is individual reports, not a survey. The recurrence of the same complaints across years (2014–2026) and across channels is the signal, not any single thread. Since 2026 many GitHub issues in small repos are written by AI coding agents, which inflates recent GitHub counts. §3 treats those counts as "commonly hit", not as independent complaints.

---

## 1. Executive summary

- **Production schema is one-way and permanent.** Apple's docs: "you can't delete record types or fields that are already in production." One developer used up 98 of 250 record-type slots on dead `CD_` types. Apple DTS said there is "no supported way to reclaim record type slots." Even containers can't be deleted: "How do I delete a CloudKit container?" is the second most-voted CloudKit question on Stack Overflow (65 / 21,565).
- **Dev/Prod schema drift is the #1 cause of broken sync.** "Forgot to deploy" now shows up in a 2026 "Leaving CloudKit" post ("I forgot to press it and Meal Plans silently stopped syncing for everyone"), in blogs, in Mastodon posts and in GitHub release checklists, as well as in the forums. Apple's suggested fix is still to dump both schemas with cktool and diff them by hand. WWDC24 added **Schema History** and notifications for promotions, which help after the fact but don't prevent drift.
- **The Console's query model is hostile to browsing.** Nothing is listable until you add a `QUERYABLE` index on `recordName`. The Stack Overflow question on that error has 35 / 9,065, GitHub issue search finds 61 issues quoting "not marked queryable", and Apple's own docs carry a note about it. Results come back in pages of about 200, and error messages can be misleading.
- **There's no undo, no backup, and no audit trail.** Developers asking how to recover deleted or overwritten CloudKit data get no answer, or get told it isn't possible. Apple's own docs say "Don't use the CloudKit Database app as a general data editor." Nothing Apple shipped 2023–2026 changes this.
- **Private data is opaque.** The Console shows only your own private database. Act As iCloud Account needs that user's sign-in. Developers leaving CloudKit in 2026 cite "no admin view into the user's zone" as a reason.
- **Throttles and limits now have numbers.** Apple's `limitExceeded` docs give "400 items (records or shares) per operation" and "2 MB per request" as guidelines that "can change at any time". The Web Services API that Mistico uses documents **200 operations per request**. Throttles and quota errors are the most active complaint area in 2026 GitHub issues and Mastodon posts.
- **Authentication is a maze.** Management tokens, user tokens, API tokens with 30-minute single-use web-auth tokens, and server-to-server keys (public database only). Mixing an API token with a server-to-server key fails the request.
- **The Console is a single point of failure.** Threads over many years report "Internal Error," blank screens, timeouts, and deploy buttons that are disabled or fail.
- **Conflicts are easy to get wrong.** `serverRecordChanged` requires merging into the *server* copy. Even well-funded open-source sync libraries (Point-Free's SQLiteData) are still fixing conflict bugs in late 2026.
- **What Apple has fixed since 2023:** CKSyncEngine (WWDC23) handles throttles, batching and retries for app sync. WWDC24 added Console Alerts, Developer Notifications, Schema History, saved and exportable log queries, and usage graphs. Nothing changed for record browsing, indexes, bulk edits, export, backup, Dev/Prod safety or private-data visibility.

---

## 2. Themed pain points

Markers: **[Apple addressed: …]** means Apple shipped something that reduces the pain; it says what and how much.

### A. CloudKit Console usability

#### A1. Records aren't browsable until you add a `recordName` index
**Description.** Out of the box, querying a record type in the Console fails until you add a `QUERYABLE` index on the `recordName` system field. Developers instinctively add `recordName` as a *field*, which is wrong. Index builds are asynchronous, so the fix doesn't take effect right away.
**Evidence.**
- Apple docs: "You add a `QUERYABLE` index to this field to enable searching for records by type in the CloudKit Database app and in code." ([Apple: Inspecting and Editing an iCloud Container's Schema](https://developer.apple.com/documentation/cloudkit/inspecting-and-editing-an-icloud-container-s-schema.md))
- Apple's Console data docs carry a dedicated note: "If you get the error, 'Field recordName is not marked queryable,' see the Enable querying for your record type section." ([Apple: Handling an iCloud Container's Data](https://developer.apple.com/documentation/CloudKit/handling-an-icloud-container-s-data.md))
- cktool docs: "queries without filters require the `___recordID` to have a `Queryable` index applied, as do fields specified in the optional `--filters` argument." ([Apple: Using cktool](https://developer.apple.com/icloud/ck-tool/))
- Stack Overflow, "Field 'recordName' is not marked queryable – cloudkit dashboard" (Oct 2021): **35 / 9,065**. Accepted answer (41 votes): "solved it by adding ___recordID as a queryable index. When it is added… the field changes to recordName." ([SO 69610184](https://stackoverflow.com/q/69610184)) An older variant, "Field '___recordID' is not marked queryable" (Mar 2015): 11 / 4,927, no accepted answer. ([SO 29142717](https://stackoverflow.com/q/29142717))
- Fatbobman (Dec 2025): the Console "shows 'No Records Found' or a completely blank list", and you "must manually add a Queryable index to the recordName field". ([Fatbobman: Show records in CloudKit Dashboard](https://fatbobman.com/en/snippet/show-records-in-cloudkit-dashboard/))
- GitHub: a search for "not marked queryable" returns 61 issues (45 in the last 12 months). Examples: a SwiftUI app where "This error appears multiple times during a session" ([sundee-fundee-ios #121](https://github.com/dustinober1/sundee-fundee-ios/issues/121), Apr 2026), and a migration that stalls on 56 failed count queries ([OpenMinis #475](https://github.com/OpenMinis/OpenMinis/issues/475), Oct 2026).
- Forum user (Jun '21): fetching in the Console fails with "Field 'recordName' is not marked queryable." Apple staff: "index creation requests are immediate, but the indexes themselves may take time to create." ([Forums 683047](https://developer.apple.com/forums/thread/683047))
- Community fix (Jul '24): "You should not add 'recordName' as a **field** manually. In the **Index** page, press Add and choose it in the form." (same thread)
- Other threads on the same error: [79126](https://developer.apple.com/forums/thread/79126), [764359](https://developer.apple.com/forums/thread/764359), [692512 "cannot create index on recordName"](https://developer.apple.com/forums/thread/692512) **[search-only]**
- **Not addressed by Apple** in WWDC21–26 sessions.

#### A2. Misleading index errors
**Description.** Error messages sometimes name a field the query never touched.
**Evidence.** Forum post (Sep '25): "CloudKit Query on Custom Indexed Field fails with misleading 'createdBy is not queryable' error." It has 0 replies. ([Forums 799540](https://developer.apple.com/forums/thread/799540))
Related: "Field '___modTime' is not marked sortable" ([Forums 729861](https://developers.apple.com/forums/thread/729861)) **[search-only]**

#### A3. Pagination, truncation and counts
**Description.** The Console lists records in pages of about 200 with an unreliable "Show more" control. There's no obvious way to get an exact count of matching records.
**Evidence.**
- Forum (May '19): "I get the first 200 records. At the bottom of the screen it states '200 Records listed'. Sometimes it also includes an option button 'Show more' - but not always." It has 0 replies. ([Forums 116932](https://developer.apple.com/forums/thread/116932))
- The Web Services API (which the Console and Mistico both sit on) caps responses: "Maximum number of records in a response | 200". ([Apple: CloudKit Web Services – Data Size Limits](https://developer.apple.com/library/archive/documentation/DataManagement/Conceptual/CloudKitWebServicesReference/PropertyMetrics.html), archive, updated 2016-06-13)
- Native queries are no more predictable: `maximumResults` "doesn't correspond to the actual number of records. CloudKit dynamically determines the actual number according to various conditions at runtime." ([Apple: CKQueryOperation.maximumResults](https://developer.apple.com/documentation/cloudkit/ckqueryoperation/maximumresults.md), fetched by a research subagent)
- Stack Overflow, "CKQuery from private zone returns only first 100 CKRecords" (Apr 2015): 15 / 6,351. ([SO 29592964](https://stackoverflow.com/q/29592964)) "CloudKit: Fetch all records with a certain record type?" (Feb 2015): 13 / 13,174. ([SO 28402846](https://stackoverflow.com/q/28402846))
- "CloudKit console truncates the rows when there are too many" ([Forums 826759](https://developer.apple.com/forums/thread/826759)) **[search-only]**. "CloudKit query only returns 300 records" ([Forums 41836](https://developer.apple.com/forums/thread/41836)) **[search-only]**

#### A4. Indexed queries silently returning nothing in Production
**Description.** Indexes can end up in a state where only lookups by `recordName` work. The developer has no tool to inspect or rebuild them.
**Evidence.** Forum (Aug '25): "'No records found' ... I can then query for recordName and get that individual record back. BUT no other queries work." Also: "Is there a way to reset indexes on prod?" Apple redirected the question to another thread without answering it. ([Forums 797777](https://developer.apple.com/forums/thread/797777))

#### A5. No bulk edit, import or export in the Console
**Description.** The Console has no CSV/JSON import or export of records and no multi-record edit. Apple positions the Console's editing as a debugging aid, not a data tool. Historically, dashboard deletes ran record by record and could be interrupted, after which "deleted" records reappeared.
**Evidence.**
- Apple: "Don't use the CloudKit Database app as a general data editor. Although you can create, modify, and delete records using the CloudKit Dashboard app, the intent of this functionality is to help you debug your schema during the design phase." ([Apple: Handling an iCloud Container's Data](https://developer.apple.com/documentation/CloudKit/handling-an-icloud-container-s-data.md)) The same page describes editing and deleting one selected record at a time.
- Stack Overflow, "Is there anyway to import bulk data through the CloudKit Dashboard?" (Sep 2015): 5 / 1,824. Accepted answer: "No there is not. You have to create an import mechanism in your app." ([SO 32574466](https://stackoverflow.com/q/32574466)) *(First pass had this as search-only. Now read via the API.)*
- Stack Overflow, "Deleting all records CloudKit every day from a particular record type" (Feb 2015): 9 / 7,431. Top answer: "Deleting records from the dashboard is a lot of work if you need to delete multiple records." ([SO 28337168](https://stackoverflow.com/q/28337168)) "Deleted CloudKit records Reappear" (Jun 2015): 16 / 1,556. ([SO 30950081](https://stackoverflow.com/q/30950081))
- Forum (Dec '15): "although the dashboard shows them deleted instantly they are actually deleted one-by-one with a roundtrip to the server for each ... Navigating away from this page would have cancelled the delete and then the records would re-appear." ([Forums 6466](https://developer.apple.com/forums/thread/6466)) *(Old thread, and the current Console may behave differently.)*
- cktool offers `query-records`, `create-record`, `delete-record` and `delete-records` (by filter), but no update command and no record export. ([Apple: Using cktool](https://developer.apple.com/icloud/ck-tool/); subcommand list from local `cktool --help`, version 1.0.23001, run by a research subagent)
- WWDC24 added CSV/JSON download for **log** queries, not for records. ([WWDC24 10122](https://developer.apple.com/videos/play/wwdc2024/10122/)) I found no Apple feature for record export or bulk edit through 2026. **[Absence inferred from the docs and sessions I read]**

#### A6. Console reliability: web-only, single point of failure
**Description.** The Console is the only GUI. When it breaks, developers can't inspect data or deploy schema. Apple's status page often shows green during these failures.
**Evidence.**
- "CloudKit Console unresponsive" ([Forums 688962](https://developer.apple.com/forums/thread/688962)) **[search-only]**. Search summary quote: "started to be unresponsive for hours today."
- "CloudKit Dashboard has been down for 24+ hours" ([Forums 653997](https://developer.apple.com/forums/thread/653997)) **[search-only]**
- "CloudKit Console - Stopped working ... 'An error has caused this web page to stop working correctly.'" ([Forums 785122](https://developer.apple.com/forums/thread/785122)) **[search-only]**. "CloudKit Database console crashes" ([Forums 785082](https://developer.apple.com/forums/thread/785082)) **[search-only]**
- "iCloud Dashboard returns 'Internal Error' when querying records across all containers" ([Forums 839302](https://developer.apple.com/forums/thread/839302)) **[search-only]**. "'Internal Error' in CloudKit Dashboard" ([Forums 762122](https://developer.apple.com/forums/thread/762122)) **[search-only]**
- Stack Overflow, Console failing to load environment status with "HTTP 500" (Jul and Sep 2020, no answers): [SO 62855311](https://stackoverflow.com/q/62855311) (4 / 421), [SO 63715267](https://stackoverflow.com/q/63715267) (4 / 207).

### B. Schema management

#### B1. Production schema is additive-only and irreversible
**Description.** After deployment you can't delete or rename types or fields. Mistakes are permanent, and the 250 record-type cap can be exhausted. Containers can't be deleted either.
**Evidence.**
- Apple: "To prevent conflicts, you can't delete record types or fields that are already in production. Every time you deploy the development schema, its additive changes merge into the production schema." ([Apple: Deploying an iCloud Container's Schema](https://developer.apple.com/documentation/cloudkit/deploying-an-icloud-container-s-schema.md))
- Apple: "You can delete a record type only in the development environment and only when that record type isn't in production." ([Apple: Inspecting and Editing…](https://developer.apple.com/documentation/cloudkit/inspecting-and-editing-an-icloud-container-s-schema.md))
- WWDC21: "Since production changes cannot be reversed, this diff view gives me a quick way to confirm that only my intended changes end up in the production environment." ([WWDC21 10117 Meet CloudKit Console](https://developer.apple.com/videos/play/wwdc2021/10117/))
- Forum: "So 39% of the budget belongs to a framework we no longer use, and because the production schema is append-only we cannot reclaim any of it." Apple DTS replied: "There is no supported way to reclaim record type slots in a CloudKit production environment, because a CloudKit production schema is additive only." ([Forums 841397](https://developer.apple.com/forums/thread/841397))
- Forum asker: "once deployed to production, it's impossible to delete or modify any types or fields." ([Forums 748719](https://developer.apple.com/forums/thread/748719))
- Stack Overflow, "How do I delete a CloudKit container?" (Jul 2014): **65 / 21,565**, the second most-voted [cloudkit] question. No accepted answer. Top answer quotes Apple: "Because you can't delete iCloud containers, verify that your bundle ID is correct…" ([SO 24936626](https://stackoverflow.com/q/24936626))
- Stack Overflow, "Can I delete a Record Type from the Production environment…" (Aug 2017): 5 / 2,470. Quotes the server error: "Invalid attempt to delete a record type which is active in a production container." ([SO 45641034](https://stackoverflow.com/q/45641034))
- Fatbobman (2021): after deployment, "developers cannot rename or delete record types and fields". ([Fatbobman: Core Data with CloudKit – Troubleshooting](https://fatbobman.com/en/posts/coredatawithcloudkit-4/))

#### B2. Forgetting to deploy, or partial deploys, breaks shipped apps
**Description.** Debug builds use Development and TestFlight/App Store builds use Production. If the schema isn't fully deployed, sync fails in the field, sometimes silently for months. This is the theme with the widest spread of independent sources.
**Evidence.**
- TN3164: "If the debug build of your app synchronizes correctly but the App Store or TestFlight build doesn't, it is most likely because you haven't deployed your CloudKit schema to the production environment." ([Apple TN3164](https://developer.apple.com/documentation/technotes/tn3164-debugging-the-synchronization-of-nspersistentcloudkitcontainer.md))
- César Pinto Castillo, "Leaving CloudKit" (May 2026): "Last summer I forgot to press it and Meal Plans silently stopped syncing for everyone." ([Ambi blog](https://blog.ambi.se/leaving-cloudkit)) Linked and discussed by Michael Tsai. ([mjtsai.com, May 2026](https://mjtsai.com/blog/?p=51981))
- Leo Kwan (Nov 2023), "Don't forget to deploy your CloudKit-backed SwiftData entities to production": "It worked fine in Xcode though". ([leojkwan.com](https://www.leojkwan.com/swiftdata-cloudkit-deploy-schema-changes/))
- Fatbobman (Jan 2025, updated Dec 2025) on why Core Data / SwiftData sync stops after App Store release: "CloudKit rejects all read and write requests." ([Fatbobman snippet](https://fatbobman.com/en/snippet/why-core-data-or-swiftdata-cloud-sync-stops-working-after-app-store-login/))
- Mastodon (Jul 2024): "We still have to use CloudKit console to deploy schema updates from development to production before CloudKit sync will work in production?" ([@Drmarkpowell@iosdev.space](https://iosdev.space/@Drmarkpowell/112821746767649603))
- GitHub, a SwiftData app (Oct 2026, in German): the deploy to Production listed `CD_PurchaseRecord`, `CD_ShoppingItem` and `CD_Store` as *new* record types with 130 indexes, so private sync in TestFlight/App Store builds up to build 31 "probably never exported; the data stayed local". ([Restock #155](https://github.com/johannesemmrich-cell/Restock/issues/155))
- GitHub release checklists now carry the deploy step as a gate, e.g. "Gate releases on deployed CloudKit Production schema" (kvn8888/OpenFoodJournal #60, Oct–Nov 2026; seen via `gh` search). A GitHub search for cloudkit "deploy" schema production returns 526 issues, 509 of them from the last 12 months; this count is inflated by agent-written checklists (see Methodology).
- Stack Overflow: "Core Data + Cloudkit works in development but doesn't work on production" (Mar 2023): 3 / 1,270; answer: "select Deploy Schema Changes." ([SO 75763775](https://stackoverflow.com/q/75763775)) "Core Data + CloudKit Migration: Cannot create or modify field … in production schema" (Jul 2020): 4 / 1,319. ([SO 63175149](https://stackoverflow.com/q/63175149))
- Forum (Jun '25): "I forgot to deploy my CloudKit schema changes from development to production - an oversight that unfortunately went unnoticed for 2.5 months." It has 0 replies. ([Forums 790711](https://developer.apple.com/forums/thread/790711))
- Forum (Jan '25): "I made the mistake of distributing my app to users before 'going to prod' with CloudKit." Apple DTS: "the data will stay on the device and will not be synchronized across devices." ([Forums 771966](https://developer.apple.com/forums/thread/771966))
- Forum (Apr '24): "The CloudKit Console says the development schema [...] is indicated as deployed to production. However I DO NOT see it over on the production side." ([Forums 749729](https://developer.apple.com/forums/thread/749729))
- Apple DTS (Feb '26), on "recordName is not marked queryable" in TestFlight: "it will indicate that the CloudKit schema in the development environment is not completely deployed to the production environment." The remedy offered is to use CKTool "to dump the schemas ... and then compare and contrast them." ([Forums 814617](https://developer.apple.com/forums/thread/814617))
- Hacking with Swift forums have several solved "syncs in Xcode but not TestFlight" threads, e.g. [thread 10714](https://www.hackingwithswift.com/forums/swiftui/swiftui-app-failing-to-sync-cloudkit-data-but-only-in-testflight-version/10714) **[search-only]**.
- **[Apple addressed: partially, after the fact.]** WWDC24 added Schema History ("This new page in the Console details your team's changes to your container's schema over time") and Developer Notifications for "schema changes, promotions, resets, and authorization token status." ([WWDC24 10122](https://developer.apple.com/videos/play/wwdc2024/10122/)) Neither warns that Development has changes Production lacks.

#### B3. Deploy itself fails
**Evidence.** Forum (Mar '25): "When attempting to deploy through the CloudKit Dashboard, I either get an 'Internal Error' message or the deployment button is disabled." Apple DTS: "I have no comment about when the issue will be fixed." ([Forums 777449](https://developer.apple.com/forums/thread/777449)) See also [852738](https://developer.apple.com/forums/thread/852738) and [850465](https://developer.apple.com/forums/thread/850465) **[search-only]**, and [774269 "Cannot promote schema with empty type"](https://developer.apple.com/forums/thread/774269) **[search-only]**. Stack Overflow has the same "HTTP 500" environment-status failures from 2020 (see A6).

#### B4. Schema-as-code exists, but it's CLI-only, development-only for import, and lossy
**Description.** cktool and the `.ckdb` text schema let teams version their schema. However, import targets Development only, promotion to Production still goes through the dashboard, comments aren't preserved, and omitting a system field from a later import silently drops its index.
**Evidence.**
- Apple: "The CloudKit command line tools download, verify, and install a schema to your container's sandbox environment, while the CloudKit dashboard promotes a schema to the production environment." ([Apple: Integrating a Text-Based Schema](https://developer.apple.com/documentation/cloudkit/integrating-a-text-based-schema-into-your-workflow.md))
- Apple: "CloudKit doesn't preserve the comments in your schema when you upload them to CloudKit." The same page says that if a system field is later unmentioned, "CloudKit drops the index on the field, and the user query performance may degrade or fail as a result." (same page)
- cktool: "Import schema file. This applies a file-based schema definition against the development database for testing." ([Apple: Using cktool](https://developer.apple.com/icloud/ck-tool/))
- Third parties are now selling schema-as-code as a feature: Bitrig (an AI app builder) says it keeps the schema "in sync with your code, making schema changes versioned, reviewable, and easy to evolve." ([Bitrig blog](https://bitrig.com/blog/bitrig-builds-apps-with-cloudkit)) See `cloudkit-competitors.md`.

#### B5. Resetting Development is all-or-nothing, and Production can't be reset
**Evidence.** Apple: "You can reset the development environment ... to remove all records. If your schema isn't in production, resetting the development environment also deletes all record types." ([Apple: Deploying…](https://developer.apple.com/documentation/cloudkit/deploying-an-icloud-container-s-schema.md)) There is no equivalent for Production, and containers can't be deleted, only hidden: "You can hide a CloudKit container using CloudKit Console ... but can't delete an existing container." ([Apple TN3164](https://developer.apple.com/documentation/technotes/tn3164-debugging-the-synchronization-of-nspersistentcloudkitcontainer.md))

### C. Development vs Production confusion and risk

**Description.** Two environments with independent data and schema share one Console UI, toggled by a selector. Debug builds hit Dev and TestFlight hits Prod by default. Forum answers repeatedly say "check you're looking at the right environment." The Console lets you create, edit and delete Production records directly.

**Confirmation steps (resolved from Apple's docs).** Apple's Console docs describe the same steps for both environments. Editing has **no documented confirmation**: "To edit a record, enter new values in the text fields and click Save." Deleting has a **generic confirmation dialog**, not a Production-specific one: "To delete a record, click the Delete button. Then, in the dialog that appears, click Delete to confirm the deletion." ([Apple: Handling an iCloud Container's Data](https://developer.apple.com/documentation/CloudKit/handling-an-icloud-container-s-data.md)) By contrast, environment-level actions are guarded: Reset requires you to "read the warning, select the checkbox, and click Reset", and deploy shows a review of pending changes. ([Apple: Deploying…](https://developer.apple.com/documentation/CloudKit/deploying-an-icloud-container-s-schema.md)) The WWDC21 and WWDC22 Console sessions don't mention record-edit confirmations. *Docs can lag the UI, so a first-hand check of the live Console is still worth doing before using this in copy.*

**Evidence.**
- Apple: "In the development and production environment, you can modify and delete records in public databases. If your developer account is also an iCloud account, you can do the same for your private or shared databases." ([Apple: Handling an iCloud Container's Data](https://developer.apple.com/documentation/CloudKit/handling-an-icloud-container-s-data.md))
- Apple: "For testing purposes, your app in development can access either the development or the production environment." ([Apple: Deploying…](https://developer.apple.com/documentation/cloudkit/deploying-an-icloud-container-s-schema.md))
- Stack Overflow, "Use production CloudKit during development?" (May 2015): **60 / 20,978**. The top answer (135 votes) adds the `com.apple.developer.icloud-container-environment` entitlement, with "Note: Will not work with simulator". ([SO 30182521](https://stackoverflow.com/q/30182521)) Also "Using TestFlight with CloudKit development environment" (Nov 2014): 27 / 7,301 ([SO 26790086](https://stackoverflow.com/q/26790086)); "CloudKit: switch container environment from Development to Production" (Dec 2014): 12 / 5,408 ([SO 27364035](https://stackoverflow.com/q/27364035)).
- GitHub (Oct 2022): "Worked fine in TestFlight, doesn't seem to be working in production." ([Sobretium #3](https://github.com/TarballCoLtd/Sobretium/issues/3))
- Forum asker (Nov '21): "I think I messed up my data switching between development and production." ([Forums 694740](https://developer.apple.com/forums/thread/694740))
- Forum (Aug '22): asked whether Production public-DB records can be edited in the Console. Accepted answer: "Yes, you can…" ([Forums 713140](https://developer.apple.com/forums/thread/713140))
- Apple DTS, on how an app can detect its environment: "There isn't." ([Forums 771966](https://developer.apple.com/forums/thread/771966))
- **Not addressed by Apple** in WWDC21–26 sessions. The only third-party competitor found (CloudKit Explorer) shows "a clear warning on Production" but does not lock it (see `cloudkit-competitors.md`).

### D. Authentication and credentials

#### D1. Four credential types, each with a narrow scope
**Evidence.**
- Management token: "A CloudKit management token is scoped to a team and user, and allows access to the CloudKit management APIs. The management tokens have a default lifespan of one year and can be revoked from the Settings section of CloudKit Dashboard." ([Apple: Automating CloudKit Development](https://developer.apple.com/icloud/cloudkit/automating/)) *(First pass had this from a search snippet on a mirror; now fetched by a research subagent.)* "Schema Management commands require the Management Token to be provided." ([Apple: Using cktool](https://developer.apple.com/icloud/ck-tool/))
- User token: "A user token is scoped to a user. It's created using an interactive login and cannot be automated." (Automating page, same source.) cktool: "Note that due to the short lifespan of the user token, frequent interactive authentication may be required." ([Apple: Using cktool](https://developer.apple.com/icloud/ck-tool/))
- Server-to-server key: "Use a server-to-server key to access the public database of a container as the developer who created the key." ([Apple: CloudKit Web Services – Composing Web Service Requests](https://developer.apple.com/library/archive/documentation/DataManagement/Conceptual/CloudKitWebServicesReference/SettingUpWebServices.html))
- Mixing credentials fails: "If you use an API token to access a container, don't use a server-to-server key. If you use both methods, the request will fail." (same page)
- Web auth token: "By default, the web authentication token expires 30 minutes after it is created." It is also single-use: "Each token is intended for a single round trip to the server." (same page)
- Stack Overflow, "CloudKit server-to-server authentication" (Feb 2016): 29 / 4,687. The accepted answer's fix is that the signed URL path "must not include the domain". ([SO 35247436](https://stackoverflow.com/q/35247436)) "Cloudkit JS && Node JS" (Jun 2015): 26 / 5,397 ([SO 30954472](https://stackoverflow.com/q/30954472)).
- GitHub (BrightDigit's own repo, so not independent): "Advanced Data Protection accounts cannot obtain a CloudKit web-auth token" ([MistKit #486](https://github.com/brightdigit/MistKit/issues/486)), and the web-auth token rotation is never consumed ([MistKit #462](https://github.com/brightdigit/MistKit/issues/462)). These are implementation pitfalls Mistico itself must handle.
- Under the Radar (Marco Arment) reportedly called server access to CloudKit "terrible and unreliable"; Overcast dropped iCloud sign-in partly because corporate iCloud blocking would have cut off about 10% of users. **[search-only for the podcast quote]**; the 10% figure is from a fetched news report. ([iphone-ticker.de, Jan 2023](https://www.iphone-ticker.de/overcast-rueckzieher-icloud-sync-birgt-zu-viele-unwaegbarkeiten-204726))
- **[Apple addressed: marginally.]** WWDC24 Developer Notifications include "authorization token status." ([WWDC24 10122](https://developer.apple.com/videos/play/wwdc2024/10122/))

#### D2. Developers try server-to-server keys on the private DB and get opaque errors
**Evidence.** Forum: "if I change from public to private in the requesturl, I get the response: '500 - Internal Error'." Apple DTS: "A server-to-server key is for a server script to authenticate with CloudKit and make API calls to a **public database** ... To access a **private database** ... consider using an API token." ([Forums 807868](https://developer.apple.com/forums/thread/807868)) A separate thread reports a 401 with a server-to-server key, with 0 replies. ([Forums 785207](https://developer.apple.com/forums/thread/785207))

### E. Can't see users' private or shared data

**Description.** By default the Console shows only the signed-in developer's private database. Act As iCloud Account (WWDC22) helps, but it needs the target account's sign-in, covers records only, and can't read encrypted fields. Shared-database zones are confusing: an owner's shared zone lives in their *private* DB. In 2026 this became a stated reason for leaving CloudKit.
**Evidence.**
- César Pinto Castillo (May 2026): "There are no server logs we can pull, no admin view into the user's zone." Diagnosing one issue took "a months-long email thread with Apple while they investigated (FB20684746)." ([Ambi: Leaving CloudKit](https://blog.ambi.se/leaving-cloudkit))
- Michael Tsai's roundup of developers leaving CloudKit: "When a user's data won't sync, we have no view into what happened on Apple's side." ([mjtsai.com](https://mjtsai.com/blog/?p=51981))
- Apple's Logs page: "Log entries only display anonymous, container-specific CloudKit user IDs… The reports can show record modifications per account, but not the actual data that has changed." ([Apple: CloudKit Logs](https://developer.apple.com/icloud/logs/))
- Forum (Jan '18): the dashboard only showed the private database for the developer's own account, so test-account data was invisible. A 2022 reply points to "Act As iCloud Account…" ([Forums 94696](https://developer.apple.com/forums/thread/94696))
- WWDC22: "Now you have the ability to sign in as a separate iCloud account to view private data." Also: "Attempting to access schema will halt the Act As session." And: "Only the original user who owns the data can decrypt it." ([WWDC22 10115](https://developer.apple.com/videos/play/wwdc2022/10115/))
- Use Your Loaf: "I can't ever imagine asking a user to give me their iCloud account details." And: "Switching containers, environment, or using the stop button will sign you out of the user." ([Use Your Loaf: CloudKit Console Act As iCloud Account](https://useyourloaf.com/blog/cloudkit-console-act-as-icloud-account/))
- Shared DB: a forum reply in the search results says that on the owner side, "a shared zone is in the private database, not in the shared database." Participant zones didn't appear under Shared Database in the Console. ([Forums 762572](https://developer.apple.com/forums/thread/762572)) **[search-only]**
- Stack Overflow, "Sharing SwiftData with iCloud users" (Jul 2023): 14 / 1,388, unanswered. ([SO 76768444](https://stackoverflow.com/q/76768444))
- **Not addressed by Apple** since WWDC22, and structurally can't be: Mistico can't fix it either (see §4).

### F. Sync and conflict debugging

**Description.** Correct conflict handling requires the server's `recordChangeTag`. Saves with a stale tag raise `serverRecordChanged`, and any tool or script that force-overwrites can clobber a concurrent change. The Web Services API makes the choice explicit: `update` fails on conflict, `forceUpdate` doesn't.
**Evidence.**
- Apple: "This error indicates that the server's version of the record is newer than the local version the client's trying to save." And: "Merging into either of the other two copies of the record results in another conflict error because those records have the old record change tag." ([Apple: CKError.serverRecordChanged](https://developer.apple.com/documentation/cloudkit/ckerror/serverrecordchanged.md))
- Web Services: "If you want the operation to fail when there is a conflict, use `update`; otherwise, use `forceUpdate`. The `forceUpdate` operation updates the record regardless of a conflict." And: "If `operationType` is `update`, set the `recordChangeTag` key to the value of the existing record." ([Apple: Modifying Records (Web Services archive)](https://developer.apple.com/library/archive/documentation/DataManagement/Conceptual/CloudKitWebServicesReference/ModifyRecords.html))
- WWDC23, CKSyncEngine: "serverRecordChanged indicates that the record changed on the server… You should resolve the conflict and reschedule the work." The engine handles retries but not merging. ([WWDC23 10188](https://developer.apple.com/videos/play/wwdc2023/10188/))
- Stack Overflow, "After record changed, upload triggers 'Service Record Changed'" (Aug 2016): 7 / 3,096 ([SO 39156145](https://stackoverflow.com/q/39156145)). "How (and when) do I use encodeSystemFields" (Sep 2016): 22 / 2,736 ([SO 39737190](https://stackoverflow.com/q/39737190)).
- GitHub, Point-Free's SQLiteData (built on CKSyncEngine) still has open conflict bugs in late 2026: "Inserted child record silently dropped when batched with a conflicting parent" ([#315](https://github.com/pointfreeco/sqlite-data/issues/315), Nov 2025, 18 comments); "Data divergence between devices after concurrent offline edits" ([#274](https://github.com/pointfreeco/sqlite-data/issues/274)); a late fetch resetting the last known server record so the next save conflicts ([#585](https://github.com/pointfreeco/sqlite-data/issues/585), Nov 2026).
- A GitHub search for `serverRecordChanged` returns 69 issues (60 in the last 12 months).
- A forum thread asks whether a 3-way merge is possible ([Forums 719333](https://developer.apple.com/forums/thread/719333)) **[search-only]**. Another discusses CKSyncEngine conflicts and RecordSavePolicy ([Forums 731540](https://developer.apple.com/forums/thread/731540)) **[search-only]**.
- **[Apple addressed: partially, for app sync code only]** via CKSyncEngine (WWDC23). Nothing for manual or tool edits.

### G. Core Data / SwiftData + CloudKit mirroring visibility

**Description.** `NSPersistentCloudKitContainer` and SwiftData generate `CD_`-prefixed types and fields, `_ckAsset` companion fields, and `CDMR` join records for many-to-many relationships. Apple's own debugging workflow sends developers to the Console to find the mirrored record, which means reading those generated names. Mirroring also means the Production schema has to receive every `CD_` type, which ties G to B2.
**Evidence.**
- Apple: "CloudKit prefixes the CKRecord types and fields it creates for your Core Data entities with `CD_`." "Core Data adds a custom field to the record type, `CD_entityName`, to store the name of the current entity." So a subentity like `ImagePost` is stored under `recordType=CD_Post`. ([Apple: Reading CloudKit Records for Core Data](https://developer.apple.com/documentation/coredata/reading-cloudkit-records-for-core-data.md)) *(First pass had this as search-only; now fetched.)*
- Same page: "All variable length attribute types—String, Binary Data, and Transformable—generate an additional field with a key in the form `CD_[attribute.name]_ckAsset`. If a field's value grows too large to store within the record size limit of 1MB, Core Data automatically converts the value to an external asset… When inspecting a CloudKit record directly, check the length of the original field's value; if it is zero, look in the asset field." Many-to-many relationships use `CDMR` records with `CD_entityNames`, `CD_recordNames` and `CD_relationships`.
- TN3163: "Use CloudKit Console to determine if the issue happens on the exporting or importing side." "Try to find the associated CloudKit record with CloudKit Console." "If CloudKit Console can't find the record, you determine that the data wasn't exported." Also: "Sysdiagnose analysis is the only means for peeking at the details inside the synchronization." ([Apple TN3163](https://developer.apple.com/documentation/technotes/tn3163-understanding-the-synchronization-of-nspersistentcloudkitcontainer.md)) *(Now fetched.)*
- TN3164: "To debug a synchronization issue, look into the system logs in Xcode console or a sysdiagnose." Public DB polling happens "once every 30 minutes" in development and "up to once every 24 hours in production," and "There is no API for apps to configure the timing." ([Apple TN3164](https://developer.apple.com/documentation/technotes/tn3164-debugging-the-synchronization-of-nspersistentcloudkitcontainer.md))
- Stack Overflow, "NSPersistentCloudKitContainer: How to check if data is synced to CloudKit" (Dec 2019): **38 / 8,209**. The top answer quotes an Apple framework engineer: "This is a fallacy". ([SO 59138880](https://stackoverflow.com/q/59138880)) "Disable CloudKit debugging logs" (Nov 2019): 27 / 4,070, answer `-com.apple.CoreData.CloudKitDebug 0`. ([SO 58938377](https://stackoverflow.com/q/58938377)) "CoreData with CloudKit: record types not showing in dashboard" (Jun 2021): 1 / 1,859. ([SO 68154241](https://stackoverflow.com/q/68154241)) The most-voted [cloudkit] question of all is about how Core Data, iCloud and CloudKit fit together (119 / 33,318, Jun 2014). ([SO 24441909](https://stackoverflow.com/q/24441909)) The [nspersistentcloudkitcontainer] tag has 112 questions.
- GitHub, SwiftData app (Oct 2026): the `CD_` types for three models were missing from Production until build 32, and two more (`CD_FeedbackItem`, `CD_TodoItem`) were "missing in Development and Production". The developer planned to verify the fix by counting records in the Console. ([Restock #155](https://github.com/johannesemmrich-cell/Restock/issues/155))
- Fatbobman: the Console shows "No Records Found" for mirrored types until `recordName` is indexed ([snippet](https://fatbobman.com/en/snippet/show-records-in-cloudkit-dashboard/)); CloudKit sync logs "can be misleading" ([troubleshooting post](https://fatbobman.com/en/posts/coredatawithcloudkit-4/)).
- César Pinto Castillo: "Core Data + CloudKit stores binary attributes inline, which ballooned our meal-plan storage to a critical level." ([Ambi: Leaving CloudKit](https://blog.ambi.se/leaving-cloudkit))
- Dead `CD_` types consumed 98 of 250 slots ([Forums 841397](https://developer.apple.com/forums/thread/841397)). Records not appearing in the Console: [Forums 760899](https://developer.apple.com/forums/thread/760899), [701394](https://developer.apple.com/forums/thread/701394) **[search-only]**.
- **Not addressed by Apple.** WWDC25–26 SwiftData sessions mention CloudKit only in passing. Local-store tools (Core Data Lab, DataScout etc.) show the on-device copy, not the server copy (see `cloudkit-competitors.md`).

### H. Assets

**Description.** Asset fields are opaque in web tooling, have different size limits depending on the API, and can be silently orphaned or cleared. When you replace an asset, the previous file is gone once CloudKit garbage-collects it.
**Evidence.**
- **Size limits differ by API.** Web Services (which Mistico uses): "Maximum file size of an Asset field | 50 MB" and "Maximum record size (not including Asset fields) | 1 MB". ([Apple: Web Services Data Size Limits](https://developer.apple.com/library/archive/documentation/DataManagement/Conceptual/CloudKitWebServicesReference/PropertyMetrics.html), updated 2016-06-13) Native CloudKit, per an Apple Frameworks Engineer (May 2026, accepted answer): "Each `CKAsset` supports up to 50GB assuming the user has enough remaining iCloud Storage, be sure to handle CKError.quotaExceeded." ([Forums 827897](https://developer.apple.com/forums/thread/827897), fetched by a research subagent) So an asset an app uploaded natively may be too large to re-upload through Web Services.
- **Replaced assets are orphaned, then deleted.** CKAsset docs: "use assets when a field's value is more than a few kilobytes"; to remove one, "orphan the asset by setting any fields that contain the asset to nil… CloudKit periodically deletes orphaned assets." ([Apple: CKAsset](https://developer.apple.com/documentation/cloudkit/ckasset.md))
- **What tools see.** CKTool JS's asset type exposes `size`, `fileChecksum`, `referenceChecksum`, `wrappingKey`, `receipt` and `downloadUrl` ("The size of the asset in bytes"). ([Apple: CKDBAsset](https://developer.apple.com/documentation/cktooljs/ckdbasset.md)) A legacy Quick Start page says "CloudKit Dashboard displays the size of the binary data." ([Apple: Using Asset and Location Fields](https://developer.apple.com/library/ios/documentation/DataManagement/Conceptual/CloudKitQuickStart/AddingAssetsandLocations/AddingAssetsandLocations.html)) **[search-only; legacy doc]**. Forum posts in search results suggest the current Console shows checksums and a download link. **[search-only]** **How the current Console displays and previews assets remains unresolved** from Apple's docs.
- **Mirroring puts large values in assets** (`CD_…_ckAsset`, see G), so Core Data developers meet assets without asking for them.
- Stack Overflow: "How to properly send an image to CloudKit as CKAsset?" (May 2016): 10 / 6,585 ([SO 36969341](https://stackoverflow.com/q/36969341)); "Fetching CKAsset Image From CloudKit is Very Slow" (Feb 2016): 12 / 3,227 ([SO 35448287](https://stackoverflow.com/q/35448287)); "Obtaining CKAsset URL without downloading data" (Jan 2016): 12 / 3,171 ([SO 35104247](https://stackoverflow.com/q/35104247)).
- GitHub: "A save conflict writes NULL into BLOB columns, and the cleared asset is then saved back to CloudKit"; "The `CKAsset` values on that record have no file on disk" ([sqlite-data #584](https://github.com/pointfreeco/sqlite-data/issues/584), Nov 2026). "record too large" errors in Apple's own CKSyncEngine sample ([apple/sample-cloudkit-sync-engine #7](https://github.com/apple/sample-cloudkit-sync-engine/issues/7), Dec 2023). A GitHub search for `CKAsset` returns 185 issues (126 in the last 12 months), most about upload/download handling rather than tooling.
- "CKAssets Download Even When desiredKeys Excludes Them" ([Forums 729468](https://developer.apple.com/forums/thread/729468)) **[search-only]**.
- Confidence: **moderate**, up from low. The evidence shows assets are a frequent *coding* topic; evidence that developers want to inspect or replace assets *by hand* is still thin.

### I. Zones, subscriptions, telemetry and logs

**Description.** The Console has Telemetry and Logs (WWDC21), and WWDC24 made them much better. The complaints that remain are depth (no view into a user's data or the sync engine's state), retention, and unreliable subscriptions and push delivery, which spiked with iOS 26.4 in 2026. Subscriptions are visible only per environment and per user context.
**Evidence.**
- **[Apple addressed: substantially, for monitoring.]** WWDC24 10122: "Alerts are managed through the new Alerts page"; Developer Notifications cover "database alerts, schema changes, promotions, resets, and authorization token status"; log queries "can be saved. They are also shareable, by clicking the copy log link button"; logs can be exported: "Download CSV or Download JSON"; and Usage graphs show "whether data being stored consists mostly of records or assets, how many active users you have". ([WWDC24 10122](https://developer.apple.com/videos/play/wwdc2024/10122/)) Apple's CloudKit page also lists "Alerts. Create customizable alerts on key Telemetry metrics." ([Apple: CloudKit](https://developer.apple.com/icloud/cloudkit/))
- **Limits that remain.** Logs: "View all events that happened in the past week" and show only anonymous user IDs, "not the actual data that has changed." ([Apple: CloudKit Logs](https://developer.apple.com/icloud/logs/)) Telemetry "displays only aggregate data." ([Apple: CloudKit Telemetry](https://developer.apple.com/icloud/telemetry/)) TN3163: "Sysdiagnose analysis is the only means for peeking at the details inside the synchronization." ([TN3163](https://developer.apple.com/documentation/technotes/tn3163-understanding-the-synchronization-of-nspersistentcloudkitcontainer.md))
- **Subscriptions and push, iOS 26.4 (Mar–Apr 2026).** Steve Troughton-Smith: "the very distinct potential to lead to catastrophic data loss… Apps only receive changes from the cloud after being quit and relaunched." (39 boosts / 63 favourites) ([Mastodon](https://mastodon.social/@stroughtonsmith/116306280183930496)) Lukas Kubanek: "Looks like Apple broke #CloudKit sync in OS 26.4." ([Mastodon](https://mastodon.social/@lukaskubanek/116299581006179836)) Sean Heber: "Has anyone had a CKSubscription just... stop?" ([Mastodon](https://mastodon.social/@bigzaphod/116302305363834076)) Roundup with 5 comments: [Michael Tsai, "CloudKit Problems With iOS 26.4"](https://mjtsai.com/blog/2026/04/01/cloudkit-problems-with-ios-26-4). Also [apple/sample-cloudkit-sync-engine #18](https://github.com/apple/sample-cloudkit-sync-engine/issues/18), "Regression failure with iOS26.4 - receiving notifications delayed massively". A Reddit PSA, "CloudKit push notifications are broken on iOS…", is cited by Tsai ([r/iOSProgramming](https://www.reddit.com/r/iOSProgramming/comments/1s4ig02/psa_cloudkit_push_notifications_are_broken_on_ios/)) **[search-only; Reddit blocked]**. An earlier report (Feb 2024): "background notifications get delivered to the device, but not to the app unless it's restarted." ([Mastodon @nikhil](https://social.dezinezync.com/@nikhil/112001326390485691))
- **Zones.** "Records saved to the default zone are never synced down" ([apple/sample-cloudkit-sync-engine #14](https://github.com/apple/sample-cloudkit-sync-engine/issues/14), Mar 2024, +3). "Zone not found, first sync fail" ([IceCream #83](https://github.com/caiyue1993/IceCream/issues/83), 11 comments). "How to fix ZONE_NOT_FOUND error in CloudKit Dashboard?" (Apr 2020): 3 / 1,487 ([SO 61027102](https://stackoverflow.com/q/61027102)). WWDC23 notes CKSyncEngine "will always attempt to save zones first, and then records." ([WWDC23 10188](https://developer.apple.com/videos/play/wwdc2023/10188/)) The Console browses "starting with the database, then the zone, and finally the record type" ([WWDC21 10117](https://developer.apple.com/videos/play/wwdc2021/10117/)). The zone limit is 1,000 per container. ([TN3164](https://developer.apple.com/documentation/technotes/tn3164-debugging-the-synchronization-of-nspersistentcloudkitcontainer.md))
- Forum (2019): "Cannot get Telemetry data or Usage Data, cannot view Logs, cannot see Subscriptions, and notifications are not being sent." No Apple response. ([Forums 115003](https://developer.apple.com/forums/thread/115003))
- "CloudKit Dashboard Does Not Show Custom Zone" ([Forums 53086](https://developer.apple.com/forums/thread/53086)) **[search-only]**
- **Unresolved:** whether and how the current Console lists subscriptions; telemetry retention. No fetched Apple doc covers either.

### J. No audit trail, undo or backup

**Evidence.**
- Forum (Nov '21): "Does Apple provide any mechanism to recover a previous version of the private cloudkit database? Like the state it was last week? Probably not, but I thought I'd ask." It has 0 replies. ([Forums 694740](https://developer.apple.com/forums/thread/694740))
- Forum (Jul '22): "On iCloud.com, I see no way to do such a thing. On CloudKit console, I don't see any possibility." A 2025 reply: "I encountered a similar issue but, unfortunately, did not have any backup data available." ([Forums 709701](https://developer.apple.com/forums/thread/709701))
- All records vanished, with no deletion entries in the Console ([Forums 847604](https://developer.apple.com/forums/thread/847604)) **[search-only]**
- GitHub, SQLiteData: "CloudKit data loss after deleting then re-inserting record with the same UUID" ([#418](https://github.com/pointfreeco/sqlite-data/issues/418), Mar 2026); "There is no recovery path to restore the missing records" ([#565](https://github.com/pointfreeco/sqlite-data/issues/565), Oct 2026); child records deleted locally after a `quotaExceeded` failure ([#547](https://github.com/pointfreeco/sqlite-data/issues/547), Sep 2026).
- Hacker News (Sep 2025, SQLiteData launch, 56 points / 45 comments): "World-class doesn't help me if there is no off the shelf or easily made solution to CloudKit sync." ([HN 45275582](https://news.ycombinator.com/item?id=45275582)) A 2016 comment: "fairly common to have a decent amount the production support issues related to iCloud." ([HN 12359546](https://news.ycombinator.com/item?id=12359546))
- Logs record that "record modifications per account" happened but "not the actual data that has changed", and only for "the past week." ([Apple: CloudKit Logs](https://developer.apple.com/icloud/logs/)) WWDC24 Schema History is an audit trail for *schema*, not data.
- The only export tool found is in-app and per-user: CloudKitGDPR exports a user's private data to JSON/CSV (last push Nov 2022). See `cloudkit-competitors.md`.
- **Not addressed by Apple** for data.

### K. Rate limits, quotas and hard limits

**Description.** Throttles are undocumented in size, can last hours, and in 2026 are one of the most active complaint areas. Per-request limits are now documented as guidelines and **differ between the native framework and Web Services**, which matters for any tool that sends a batch as one request.
**Evidence.**
- **Native limits (resolves the first-pass open item).** Apple's `limitExceeded` docs: "The server can change its limits at any time, but the following are general guidelines: 400 items (records or shares) per operation; 2 MB per request (not counting asset sizes)." And: "If your app receives `CKError.Code.limitExceeded`, it must split the operation in half and try both requests again." ([Apple: CKError.Code.limitExceeded](https://developer.apple.com/documentation/cloudkit/ckerror/code/limitexceeded.md)) The server's own error text matches: "Your request contains 561 items which is more than the maximum number of items in a single request (400)" (Stack Overflow, Aug 2016, 4 / 1,969, [SO 38874712](https://stackoverflow.com/q/38874712)). The top answer warns "you can't count on it being 400 either – the server may decide to reject a request of any size."
- **Web Services limits.** "Maximum number of operations in a request | 200"; "Maximum number of records in a response | 200"; "Maximum number of tokens in a request | 200". ([Apple: Web Services Data Size Limits](https://developer.apple.com/library/archive/documentation/DataManagement/Conceptual/CloudKitWebServicesReference/PropertyMetrics.html), archive, 2016) The `atomic` flag on modify requests "only applies to custom zones." ([Apple: Modifying Records](https://developer.apple.com/library/archive/documentation/DataManagement/Conceptual/CloudKitWebServicesReference/ModifyRecords.html)) Other caps on Stack Overflow: "Query filter exceeds the limit of values: 250" (11 / 860, [SO 45346613](https://stackoverflow.com/q/45346613)).
- TN3162: "When the CloudKit server enforces throttles, it returns an error with a `retryAfter` value." Also: "There is no API for an app to configure the expiration time." And: "A retried request is not guaranteed to succeed." ([Apple TN3162](https://developer.apple.com/documentation/technotes/tn3162-understanding-cloudkit-throttles.md))
- TN3164: throttle "expiration time can be hours." Limits: 256 fields per record type, 1 MB per record (excluding assets), 1,000 zones per container. ([Apple TN3164](https://developer.apple.com/documentation/technotes/tn3164-debugging-the-synchronization-of-nspersistentcloudkitcontainer.md))
- Sean Heber (Mar 2026): "There are so many annoying limits and throttles when dealing with iCloud/CloudKit… subscriptions… are also throttled… push-notification-jail for 24 hours". ([Mastodon](https://mastodon.social/@bigzaphod/116296329317023184))
- GitHub, SQLiteData: "SyncEngine drops records on transient CloudKit errors (serviceUnavailable, requestRateLimited)": "the SyncEngine silently drops those records from the sync queue. They are never retried" ([#432](https://github.com/pointfreeco/sqlite-data/issues/432), Mar 2026, 19 comments). "When a user's iCloud storage is full, saving parent records in CloudKit fails with `quotaExceeded`" ([#547](https://github.com/pointfreeco/sqlite-data/issues/547)). "CloudKit sync can stall when syncing large datasets" ([#565](https://github.com/pointfreeco/sqlite-data/issues/565)). IceCream: "Hangs when there are too many changes" ([#88](https://github.com/caiyue1993/IceCream/issues/88), 18 comments).
- Michael Tsai, "CloudKit Throttles and Debugging" (May 2024), with a commenter asking for retry intervals to be shown so "it doesn't just look like everything is broken". ([mjtsai.com](https://mjtsai.com/blog/2024/05/29/cloudkit-throttles-and-debugging/))
- Stack Overflow: `requestRateLimited` questions are low-vote (e.g. [SO 29836127](https://stackoverflow.com/q/29836127), 2 / 413; "This operation has been rate limited", 2 / 1,787, [SO 29661561](https://stackoverflow.com/q/29661561)). GitHub issue search: `requestRateLimited` 25 (21 in 12 months), `quotaExceeded cloudkit` 35 (30), `limitExceeded` 15 (7), `zoneBusy` 13 (10).
- Quotas: Apple's CloudKit page advertises "up to 1PB of storage for your app's public data" but publishes no current quota or pricing table. ([Apple: CloudKit](https://developer.apple.com/icloud/cloudkit/))
- A forum quote in search results says the retry-after value was "always 173, so I can't even write smart retry logic." ([Forums 770908](https://developer.apple.com/forums/thread/770908)) **[search-only; attribution to this specific thread uncertain]**
- **[Apple addressed: for app sync only.]** CKSyncEngine "automatically handles transient errors such as network issues, throttling, and account issues", and because "there's a limit on how much can be sent to the server in a single request, the sync engine asks for these changes in batches." ([WWDC23 10188](https://developer.apple.com/videos/play/wwdc2023/10188/)) WWDC24 Logs can surface "Quota Exceeded errors" per user. Neither helps a developer making manual or scripted bulk edits.

---

## 3. How often each problem comes up (rough ranking)

**This is a rough, evidence-weighted ranking, not a measurement.** No survey exists. It ranks how strongly the *public record* shows each pain, which is biased toward problems people search for and write about. Problems that are painful but quiet (for example, nervousness about editing Production) are under-counted. The interview guide and survey in `developer-interview-guide.md` are designed to test this ranking.

**Signals used.** For each theme I scored five signals 0–2 and summed them (max 10):
1. **Independent sources:** how many distinct channels (Apple forums, Stack Overflow, GitHub, blogs, Mastodon/HN) carry it. 0 = one channel, 1 = two or three, 2 = four or more.
2. **Stack Overflow demand:** the best question's score and views. 0 = nothing above 10 votes, 1 = 10–34 votes or 5k+ views, 2 = 35+ votes or 15k+ views. Most high-vote questions date from 2014–2016, so this signal measures long-run, early-adopter demand.
3. **Recency:** evidence from 2025–2026. 0 = none, 1 = some, 2 = several independent 2025–26 sources.
4. **Apple acknowledgement:** technote, doc note, WWDC session or DTS answer that names the problem. 0 = none, 1 = mentioned, 2 = dedicated guidance. *A high score here also means "Apple confirms it's real".*
5. **Cost when it happens:** 0 = minor annoyance, 1 = hours lost, 2 = broken shipped app, data loss, or a blocked release.

GitHub issue-search counts are noted but not scored, because agent-written issues inflate 2026 numbers.

| Rank | Theme | Sources | SO | Recency | Apple | Cost | **Total** | Change vs first pass | Mistico fit |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **A1/A2** `recordName` index / "not marked queryable" | 2 | 2 | 2 | 2 | 1 | **9** | Up: strongest SO signal, a dedicated doc note, 61 GitHub issues | Partial (Structure view) |
| 2 | **K** Throttles, quotas, per-request limits | 2 | 1 | 2 | 2 | 2 | **9** | **Up sharply** (was thin): 2026 GitHub and Mastodon, and documented limits | Risk for Mistico (see §4) |
| 3 | **G** Core Data / SwiftData `CD_` mirroring visibility | 2 | 2 | 2 | 2 | 1 | **9** | **Up sharply** (was thin): TN3163 sends devs to the Console; top SO questions | Opportunity ("Core Data mode") |
| 4 | **B2** Dev/Prod schema drift, forgotten deploy | 2 | 0 | 2 | 2 | 2 | **8** | Still top tier; now has independent non-Apple sources. SO scores 0 because questions are framed as sync symptoms, not "forgot to deploy" | Partial (no deploy; diff is an opportunity) |
| 5 | **B1** Irreversible Production schema / containers | 2 | 2 | 1 | 2 | 1 | **8** | Steady; SO "delete a container" adds weight | Weak |
| 6 | **E** Can't see users' private data | 2 | 1 | 2 | 2 | 1 | **8** | **Up** in recency ("Leaving CloudKit" posts) | Can't solve; copy risk |
| 7 | **F** Conflicts / overwrites | 2 | 1 | 2 | 2 | 0–1 | **7–8** | Steady; most evidence is sync-library code, not tools | Strong |
| 8 | **I** Zones, subscriptions, logs, telemetry | 2 | 0 | 2 | 2 | 1 | **7** | **Up** in volume (iOS 26.4) but Apple addressed monitoring in WWDC24; much of it is app-side sync, outside Mistico's job | Gap (and mostly out of scope) |
| 9 | **C** Dev/Prod confusion, editing Production | 2 | 2 | 1 | 1 | 1 | **7** | Confirmation question resolved from docs | **Strong** |
| 10 | **J** No backup, undo, audit | 2 | 0 | 2 | 0 | 2 | **6** | Steady | Partial |
| 11 | **A5** No bulk edit / import / export | 2 | 1 | 0 | 1 | 1 | **5** | Verified, but evidence is mostly old (2015) | Good for bulk edit; export is a gap |
| 12 | **D** Credentials / auth | 1 | 1 | 1 | 2 | 0 | **5** | Steady; little independent recent evidence | Good |
| 13 | **A3/A4/A6** Paging, Prod indexes, Console outages | 1 | 1 | 1 | 0–1 | 1 | **4–5** | Steady; mostly Apple forums | Partial |
| 14 | **H** Assets, as a *tooling* need | 1 | 0 | 1 | 1 | 0 | **3** | Up from "low" to "moderate" overall, but only as a coding topic (scored as coding: 2+1+2+1+0 = **6**) | Good, but unvalidated |

**How to read it.**
- The top four are close. Treat ranks 1–4 as a tier, not an order. A1 and B2 are the safest marketing claims because they have the widest sources and Apple's own acknowledgement. B2 has the highest cost per incident (silently broken shipped apps).
- K and G moved the most. Both were thin in the first pass and now have strong, recent, multi-channel evidence.
- I scores well on volume, but most of the 2026 noise is an iOS push regression in app sync, which a data browser doesn't fix. Don't let its rank pull Mistico toward telemetry.
- H is ranked on its tooling score. As an API/coding topic it would sit mid-table, but evidence that developers want to inspect or swap assets *by hand* is still thin; validate in interviews before featuring "asset drop" prominently.
- C ranks mid-table on evidence but is under-counted by nature: nobody posts "I was nervous but nothing happened." It remains Mistico's clearest differentiator.

---

## 4. Pain point to Mistico feature map

| # | Pain point | Mistico feature that addresses it | Strength / honesty note |
|---|---|---|---|
| A1/A2 | `recordName` / "not marked queryable" errors; misleading index errors | Structure view shows Queryable/Sortable/Searchable per field, including system fields | **Partial.** It makes missing indexes visible. Whether Mistico *creates* indexes or explains the error up front isn't stated, so don't claim it. A plain-language explainer for this error would hit the #2-ranked pain. |
| A3 | 200-row pages, unreliable "Show more", no counts | Spreadsheet-style grid; "Count Exactly" | **Good** for counts. Web Services returns at most 200 records per response, so Count Exactly must page through results. Confirm its speed and throttle behaviour on large types before claiming "all records." |
| A4 | Prod indexes silently broken | Structure view with live schema (management token) | **Partial.** It shows declared indexes but can't detect or repair an index stuck in a bad state server-side. |
| A5 | No bulk edit | Staged edits across many records, Review Diff, one `modifyRecords` request | **Good, with a limit to handle.** Web Services documents a maximum of **200 operations per request** (native guideline: 400 items, 2 MB). A larger staged batch must be split or blocked. `atomic` "only applies to custom zones", so a commit to the public DB's default zone can partially succeed. **Don't market commits as all-or-nothing** unless Mistico handles this; do surface per-record results. |
| A5 | No CSV/JSON import or export | — | **Gap** (not in the feature list). Competitor scan found no maintained record exporter; this is an open opportunity. |
| A6 | Web-only, crashy Console | Native macOS app | **Partial.** It still depends on CloudKit server availability, so it doesn't fix server-side "Internal Error"s. Avoid implying otherwise. |
| B1 | Irreversible Production schema | Structure view and .ckdb view to inspect before deploying | **Weak.** Mistico doesn't appear to deploy schema, so it can't prevent mistakes there. It only aids review. |
| B2 | Dev/Prod schema drift | Saved connections with Dev/Prod badges; live schema via management token; .ckdb view | **Partial.** A side-by-side Dev vs Prod schema diff ("Production is missing 3 record types") would directly answer Apple DTS's "dump and compare" advice and the #1-ranked pain. Apple's WWDC24 Schema History shows what changed, not what's missing. **Biggest opportunity** unless already built. |
| B4 | Schema-as-code is CLI-only | .ckdb view | **Partial.** It's view-only as far as the feature list says. |
| C | Dev/Prod confusion; accidental Prod edits | Dev/Prod badges; Production locked by default; type-to-confirm; read-only connections | **Strong** differentiator. Apple's docs describe no confirmation for edits and only a generic one for deletes. The nearest third-party tool shows a warning badge only. |
| D | Credential sprawl | Saved connections storing server-to-server key / management token per container | **Good** for organizing. The server-to-server key is public DB only, so private/shared access needs a user credential. Known pitfalls to handle: web-auth token rotation and Advanced Data Protection accounts (MistKit #462, #486). |
| E | Can't see other users' private data | Browse Private/Shared DBs | **Partial / caution.** The New Connection sheet (`09-new-connection-light.png`) takes a server-to-server key for the Public database and a *user credential* (API token + web sign-in) for the Private and Shared databases. That reaches the signed-in iCloud account's own private and shared data, much like "Act As". It does not, and cannot, read other users' private data, so copy must not imply it does. |
| F | Conflict risk / overwrites | `recordChangeTag` on save; conflicts surface instead of overwriting | **Strong**, and it maps to Apple's documented `update` vs `forceUpdate` semantics. |
| G | `CD_` mirroring opacity | Record-type browser, grid, References view | **Partial.** There's no special `CD_` handling in the feature list. A "Core Data mode" that strips prefixes, groups `CD_entityName` subentities, resolves `CDMR` join records and reads through to `_ckAsset` companions when the inline field is empty would be an **opportunity**, now backed by a top-4 ranked pain. |
| H | Assets opaque | Inspector edits assets, with "Was X" originals | **Good** (shows the original before commit). Note the 50 MB Web Services asset cap vs 50 GB native: Mistico may be unable to re-upload assets that apps created natively. After commit, the old asset is orphaned and eventually deleted, so "Was X" is pre-commit only. |
| I | Telemetry/logs/subscriptions | — | **Gap**, but Apple improved this area in WWDC24, and most recent pain is app-side push delivery. Low priority. |
| J | No audit trail / undo | Staged edits + Review Diff; "Was X" originals | **Partial.** It gives pre-commit review, not post-commit history or backup. Don't claim "undo" or "backup." |
| K | Throttles / limits | Single batched `modifyRecords` request | **Minor benefit, real risk.** Fewer requests help, but large commits and Count Exactly on big types will hit `limitExceeded` and throttles (`retryAfter`, possibly hours). Mistico should split batches, honour `retryAfter`, and show it, which a commenter on Tsai's blog explicitly asked tools to do. |
| — | Saved queries | Saved queries | **Parity.** The Console has saved queries too (WWDC21), so don't market this as unique. |
| — | References between records | References view | **Nice-to-have.** I found no strong evidence of this pain, though Core Data's `CDMR` records make relationships harder to follow (G). |

---

## 5. Candidate headlines and taglines

1. **"Production is locked. Until you say otherwise."** (C: accidental Prod edits)
2. **"Review the diff before CloudKit does."** (staged edits; the irreversible-deploy mindset from WWDC21's own "production changes cannot be reversed")
3. **"Concurrent edits come back as conflicts, not casualties."** (F: `recordChangeTag`)
4. **"Your CloudKit data, in a real Mac app."** (A6: web-only Console)
5. **"Know your indexes before CloudKit tells you 'not marked queryable.'"** (A1/A2, rank 2)
6. **"Count Exactly. Not '200 Records listed.'"** (A3, from the forum quote)
7. **"Development or Production? Always know which one you're touching."** (B2/C)
8. **"Every field, every index, every role: _creator, _icloud, _world."** (Structure view; B4)
9. **"Edit fifty records. Review once."** (A5 bulk edit; revised from "Send one request", since batches above the Web Services limit must be split and default-zone commits aren't atomic)
10. **"See what an asset was before you replace it."** (H, "Was X")
11. **"One window for every container, key and token."** (D credential sprawl)
12. **"Because CloudKit has no undo, Mistico has a review step."** (J; honest framing, no claim of real undo)
13. **"See what actually reached iCloud."** (G; positions against local Core Data / SwiftData inspectors, which only show the on-device store)

Avoid: "back up your CloudKit data," "undo production changes," "see any user's private data," "fix sync," "all-or-nothing commits" (unless Mistico handles the default-zone `atomic` limitation), and any specific batch-limit numbers in copy. Apple says the 400-item and 2 MB figures are guidelines the server "can change at any time".

---

## 6. Full source list

### Apple documentation (fetched)
- Inspecting and Editing an iCloud Container's Schema: https://developer.apple.com/documentation/cloudkit/inspecting-and-editing-an-icloud-container-s-schema.md
- Handling an iCloud Container's Data: https://developer.apple.com/documentation/CloudKit/handling-an-icloud-container-s-data.md
- Deploying an iCloud Container's Schema: https://developer.apple.com/documentation/cloudkit/deploying-an-icloud-container-s-schema.md
- Integrating a Text-Based Schema into Your Workflow: https://developer.apple.com/documentation/cloudkit/integrating-a-text-based-schema-into-your-workflow.md
- CKError.serverRecordChanged: https://developer.apple.com/documentation/cloudkit/ckerror/serverrecordchanged.md
- CKError.Code.limitExceeded: https://developer.apple.com/documentation/cloudkit/ckerror/code/limitexceeded.md
- CKAsset: https://developer.apple.com/documentation/cloudkit/ckasset.md
- CKQueryOperation.maximumResults (via research subagent): https://developer.apple.com/documentation/cloudkit/ckqueryoperation/maximumresults.md
- CKTool JS CKDBAsset: https://developer.apple.com/documentation/cktooljs/ckdbasset.md
- Reading CloudKit Records for Core Data: https://developer.apple.com/documentation/coredata/reading-cloudkit-records-for-core-data.md
- TN3162 Understanding CloudKit throttles: https://developer.apple.com/documentation/technotes/tn3162-understanding-cloudkit-throttles.md
- TN3163 Understanding the synchronization of NSPersistentCloudKitContainer: https://developer.apple.com/documentation/technotes/tn3163-understanding-the-synchronization-of-nspersistentcloudkitcontainer.md
- TN3164 Debugging the synchronization of NSPersistentCloudKitContainer: https://developer.apple.com/documentation/technotes/tn3164-debugging-the-synchronization-of-nspersistentcloudkitcontainer.md
- Using cktool: https://developer.apple.com/icloud/ck-tool/
- Automating CloudKit Development: https://developer.apple.com/icloud/cloudkit/automating/
- CloudKit product page: https://developer.apple.com/icloud/cloudkit/
- CloudKit Logs: https://developer.apple.com/icloud/logs/
- CloudKit Telemetry: https://developer.apple.com/icloud/telemetry/
- CloudKit Web Services Reference, Composing Web Service Requests (archive): https://developer.apple.com/library/archive/documentation/DataManagement/Conceptual/CloudKitWebServicesReference/SettingUpWebServices.html
- CloudKit Web Services Reference, Data Size Limits (archive): https://developer.apple.com/library/archive/documentation/DataManagement/Conceptual/CloudKitWebServicesReference/PropertyMetrics.html
- CloudKit Web Services Reference, Modifying Records (archive): https://developer.apple.com/library/archive/documentation/DataManagement/Conceptual/CloudKitWebServicesReference/ModifyRecords.html

### Apple documentation (search results only)
- cktool man page (third-party mirror): https://keith.github.io/xcode-man-pages/cktool.1.html
- Using Asset and Location Fields (legacy): https://developer.apple.com/library/ios/documentation/DataManagement/Conceptual/CloudKitQuickStart/AddingAssetsandLocations/AddingAssetsandLocations.html

### WWDC (fetched)
- WWDC21 10117 Meet CloudKit Console: https://developer.apple.com/videos/play/wwdc2021/10117/
- WWDC22 10115 What's new in CloudKit Console: https://developer.apple.com/videos/play/wwdc2022/10115/
- WWDC23 10188 Sync to iCloud with CKSyncEngine: https://developer.apple.com/videos/play/wwdc2023/10188/
- WWDC24 10122 Use CloudKit Console to monitor and optimize database activity: https://developer.apple.com/videos/play/wwdc2024/10122/
- WWDC25 291 SwiftData: Dive into inheritance and schema migration (CloudKit mentioned in passing): https://developer.apple.com/videos/play/wwdc2025/291/
- WWDC26 274 What's new in SwiftData (no CloudKit mention): https://developer.apple.com/videos/play/wwdc2026/274/
- No CloudKit Console session found for WWDC23, WWDC25 or WWDC26. WWDC24 SwiftData sessions were not checked.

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
- 827897 CKAsset size limit, Apple engineer answer (via research subagent): https://developer.apple.com/forums/thread/827897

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

### Stack Overflow (read via the Stack Exchange API, 2026-11-24; score / views)
- Tag totals: [cloudkit] 2,365 questions; [nspersistentcloudkitcontainer] 112; [ckrecord] 108; no [cksyncengine] tag exists.
- 24441909 Core Data, iCloud and CloudKit for syncing and backup (119 / 33,318): https://stackoverflow.com/q/24441909
- 24936626 How do I delete a CloudKit container? (65 / 21,565): https://stackoverflow.com/q/24936626
- 30182521 Use production CloudKit during development? (60 / 20,978): https://stackoverflow.com/q/30182521
- 59138880 NSPersistentCloudKitContainer: check if data is synced (38 / 8,209): https://stackoverflow.com/q/59138880
- 69610184 Field 'recordName' is not marked queryable (35 / 9,065): https://stackoverflow.com/q/69610184
- 29142717 Field '___recordID' is not marked queryable (11 / 4,927): https://stackoverflow.com/q/29142717
- 35247436 CloudKit server-to-server authentication (29 / 4,687): https://stackoverflow.com/q/35247436
- 30954472 Cloudkit JS && Node JS (26 / 5,397): https://stackoverflow.com/q/30954472
- 58938377 Disable CloudKit debugging logs (27 / 4,070): https://stackoverflow.com/q/58938377
- 26790086 Using TestFlight with CloudKit development environment (27 / 7,301): https://stackoverflow.com/q/26790086
- 27364035 Switch container environment from Development to Production (12 / 5,408): https://stackoverflow.com/q/27364035
- 45641034 Delete a Record Type from Production (5 / 2,470): https://stackoverflow.com/q/45641034
- 62855311 Console environment status HTTP 500 (4 / 421): https://stackoverflow.com/q/62855311
- 63715267 Console environment status HTTP 500 (4 / 207): https://stackoverflow.com/q/63715267
- 63175149 Cannot create or modify field in production schema (4 / 1,319): https://stackoverflow.com/q/63175149
- 75763775 Core Data + CloudKit works in development but not production (3 / 1,270): https://stackoverflow.com/q/75763775
- 28337168 Deleting all records of a record type (9 / 7,431): https://stackoverflow.com/q/28337168
- 28402846 Fetch all records with a certain record type (13 / 13,174): https://stackoverflow.com/q/28402846
- 32574466 Bulk import through the CloudKit Dashboard (5 / 1,824): https://stackoverflow.com/q/32574466
- 30950081 Deleted CloudKit records reappear (16 / 1,556): https://stackoverflow.com/q/30950081
- 29592964 CKQuery returns only first 100 records (15 / 6,351): https://stackoverflow.com/q/29592964
- 38874712 Batch processing "Limit Exceeded" (400) (4 / 1,969): https://stackoverflow.com/q/38874712
- 45346613 Query filter exceeds the limit of values: 250 (11 / 860): https://stackoverflow.com/q/45346613
- 29836127 requestRateLimited retry (2 / 413): https://stackoverflow.com/q/29836127
- 29661561 This operation has been rate limited (2 / 1,787): https://stackoverflow.com/q/29661561
- 39156145 Upload triggers "Service Record Changed" (7 / 3,096): https://stackoverflow.com/q/39156145
- 39737190 How and when to use encodeSystemFields (22 / 2,736): https://stackoverflow.com/q/39737190
- 36969341 Send an image to CloudKit as CKAsset (10 / 6,585): https://stackoverflow.com/q/36969341
- 35448287 Fetching CKAsset image is very slow (12 / 3,227): https://stackoverflow.com/q/35448287
- 35104247 CKAsset URL without downloading data (12 / 3,171): https://stackoverflow.com/q/35104247
- 68154241 Core Data record types not showing in dashboard (1 / 1,859): https://stackoverflow.com/q/68154241
- 76768444 Sharing SwiftData with iCloud users (14 / 1,388): https://stackoverflow.com/q/76768444
- 61027102 ZONE_NOT_FOUND in CloudKit Dashboard (3 / 1,487): https://stackoverflow.com/q/61027102

### GitHub issues (read via `gh`, 2026-11-24)
- pointfreeco/sqlite-data #432, #547, #565, #584, #585, #315, #274, #418: https://github.com/pointfreeco/sqlite-data/issues/432 (and /547, /565, /584, /585, /315, /274, /418)
- apple/sample-cloudkit-sync-engine #18, #14, #7: https://github.com/apple/sample-cloudkit-sync-engine/issues/18 (and /14, /7)
- dustinober1/sundee-fundee-ios #121: https://github.com/dustinober1/sundee-fundee-ios/issues/121
- OpenMinis/OpenMinis #475: https://github.com/OpenMinis/OpenMinis/issues/475
- johannesemmrich-cell/Restock #155: https://github.com/johannesemmrich-cell/Restock/issues/155
- TarballCoLtd/Sobretium #3: https://github.com/TarballCoLtd/Sobretium/issues/3
- caiyue1993/IceCream #83, #88: https://github.com/caiyue1993/IceCream/issues/83 (and /88)
- brightdigit/MistKit #486, #462 (BrightDigit's own repo): https://github.com/brightdigit/MistKit/issues/486 (and /462)
- Issue-search counts (all time / last 12 months) were taken with `gh search issues` on 2026-11-24.

### Blogs, newsletters and press
- César Pinto Castillo, "Leaving CloudKit" (May 2026, fetched): https://blog.ambi.se/leaving-cloudkit
- Michael Tsai, "Leaving CloudKit" roundup (May 2026, fetched): https://mjtsai.com/blog/?p=51981
- Michael Tsai, "CloudKit Problems With iOS 26.4" (Apr 2026, fetched by research subagent): https://mjtsai.com/blog/2026/04/01/cloudkit-problems-with-ios-26-4
- Michael Tsai, "CloudKit Throttles and Debugging" (May 2024, fetched by research subagent): https://mjtsai.com/blog/2024/05/29/cloudkit-throttles-and-debugging/
- Fatbobman, Show records in CloudKit Dashboard (fetched by research subagent): https://fatbobman.com/en/snippet/show-records-in-cloudkit-dashboard/
- Fatbobman, Why sync stops working after App Store release (fetched by research subagent): https://fatbobman.com/en/snippet/why-core-data-or-swiftdata-cloud-sync-stops-working-after-app-store-login/
- Fatbobman, Core Data with CloudKit: Troubleshooting (fetched by research subagent): https://fatbobman.com/en/posts/coredatawithcloudkit-4/
- Leo Kwan, Don't forget to deploy your SwiftData entities to production (fetched by research subagent): https://www.leojkwan.com/swiftdata-cloudkit-deploy-schema-changes/
- Use Your Loaf, CloudKit Console Act As iCloud Account (fetched): https://useyourloaf.com/blog/cloudkit-console-act-as-icloud-account/
- Bitrig, Bitrig builds apps with CloudKit (fetched): https://bitrig.com/blog/bitrig-builds-apps-with-cloudkit
- iphone-ticker.de, Overcast drops iCloud sign-in (Jan 2023, fetched by research subagent): https://www.iphone-ticker.de/overcast-rueckzieher-icloud-sync-birgt-zu-viele-unwaegbarkeiten-204726
- Hacking with Swift forums thread 10714 **[search-only]**: https://www.hackingwithswift.com/forums/swiftui/swiftui-app-failing-to-sync-cloudkit-data-but-only-in-testflight-version/10714
- AppleInsider, "iCloud sync errors that Apple isn't addressing are infuriating developers" (Jan 2022), **search-only; fetch returned 403**: https://appleinsider.com/articles/22/01/24/icloud-sync-errors-that-apple-isnt-addressing-are-infuriating-developers

### Mastodon (read via public status API by a research subagent)
- Steve Troughton-Smith (Mar 2026): https://mastodon.social/@stroughtonsmith/116306280183930496
- Lukas Kubanek (Mar 2026): https://mastodon.social/@lukaskubanek/116299581006179836
- Sean Heber (Mar 2026): https://mastodon.social/@bigzaphod/116296329317023184 and https://mastodon.social/@bigzaphod/116302305363834076
- Mark Powell (Jul 2024): https://iosdev.space/@Drmarkpowell/112821746767649603
- Nikhil Nigade (Feb 2024): https://social.dezinezync.com/@nikhil/112001326390485691

### Hacker News (Algolia API)
- SQLiteData launch thread (Sep 2025, 56 points / 45 comments): https://news.ycombinator.com/item?id=45275582
- 2016 comment on iCloud production support issues: https://news.ycombinator.com/item?id=12359546

### Reddit (search-only)
- r/iOSProgramming PSA on CloudKit push notifications (cited by Michael Tsai; Reddit blocked automated fetches): https://www.reddit.com/r/iOSProgramming/comments/1s4ig02/psa_cloudkit_push_notifications_are_broken_on_ios/

### Not found or thin
- Reddit and Bluesky could not be searched automatically. Swift Forums had no relevant threads. Hacker News had no CloudKit Console or schema story above 3 points (e.g. Leo Kwan's post: https://news.ycombinator.com/item?id=38450218, 3 points). Podcast evidence is limited to search summaries of Under the Radar. A manual pass on Reddit and Bluesky is the obvious next step.
