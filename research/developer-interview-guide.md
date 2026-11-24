# Developer Interview Guide: CloudKit Data and Schema Management

**Date:** 2026-11-24
**Purpose:** Validate (or kill) the pain points in `cloudkit-pain-points.md` with real developers before Mistico's positioning and roadmap are locked. The guide covers a 20–30 minute interview, a screener, the hypothesis each question tests, and a short survey for developer communities.

**Ground rules for the interviewer**
- Ask about **past behaviour, not opinions about the future**. "Tell me about the last time…" beats "Would you use…?"
- **Don't mention Mistico** until the final wrap-up question, and don't show screenshots before then. Naming the product early turns the interview into a pitch review.
- Don't name a pain point before the participant does. If they never bring up Production edits, that is data too.
- Follow-up probes: "What happened next?", "How long did that take?", "What did you try first?", "How did you know it worked?", "Can you show me?" (screen share is ideal).
- Record frequency and cost in their words (minutes lost, releases blocked, users affected). These feed the ranking in `cloudkit-pain-points.md` §3.
- Note which **database** (public, private, shared), **sync stack** (raw CloudKit, CKSyncEngine, NSPersistentCloudKitContainer, SwiftData, third-party) and **environment** each story involves.

---

## 1. Screener

Goal: talk to people who have touched CloudKit data or schema in the last 6 months. Aim for a mix of the segments in the quota column.

| # | Question | Qualify if | Quota / note |
|---|---|---|---|
| S1 | In the past 6 months, have you worked on an app that stores data in CloudKit (directly, or through Core Data / SwiftData sync)? | Yes | Required |
| S2 | Which of these do you use? (CloudKit APIs directly / CKSyncEngine / NSPersistentCloudKitContainer / SwiftData with CloudKit / CloudKit JS or Web Services / a third-party library / not sure) | Any | Aim for at least 3 participants on Core Data / SwiftData and at least 3 on direct CloudKit or CKSyncEngine |
| S3 | Which databases does your app use? (Public / Private / Shared / not sure) | Any | At least 3 public-DB users (Mistico's server-to-server key path) |
| S4 | In the past 6 months, roughly how many times have you opened the CloudKit Console? (Never / 1–2 / 3–10 / more than 10) | 1–2 or more | Include a few "never" from S1 if they use cktool instead; they are interesting |
| S5 | Is your app live on the App Store with CloudKit enabled in Production? | Any | At least half "yes", since Production pain is a core hypothesis |
| S6 | What is your role? (Solo / indie developer; developer on a team of 2–10; developer on a larger team; agency / contractor; other) | Any | Mix. Agencies matter for multi-container management |
| S7 | Which Mac do you develop on, and do you buy developer tools from the Mac App Store or direct? | Any | Context for distribution and pricing, not a filter |
| S8 | Are you willing to share your screen and show the CloudKit Console or your tooling? (Nothing confidential will be recorded.) | Preferred | Not required |

Disqualify: never shipped or prototyped with CloudKit, or works at Apple on CloudKit.

---

## 2. Interview script (20–30 minutes, 14 questions)

Times are a guide. Skip probes when running long. Q13 and Q14 are the only questions that mention a tool like Mistico.

### Warm-up (3 min)

**Q1. Tell me about the app you're working on that uses CloudKit, and what CloudKit stores for it.**
- Probes: Which databases? Which sync stack? How many record types, roughly? How many users?
- Tests: segment context for every other answer. No hypothesis.

### Recent behaviour with data (8 min)

**Q2. Think about the last time you needed to look at the actual records in CloudKit, not in your app. What were you trying to find out, and what did you do?**
- Probes: Which tool did you open? How long did it take to find the record? Did anything get in the way?
- Tests: **H-A1/A3** (Console browsing and indexing friction, 200-row pages); **H-G** (finding `CD_` records when debugging Core Data / SwiftData sync).

**Q3. Walk me through the last time a query or fetch in the Console or in code didn't return what you expected.**
- Probes: What was the error? How did you figure out the cause? Where did you look for help?
- Tests: **H-A1/A2** ("not marked queryable", misleading index errors); **H-A4** (Production indexes silently returning nothing).

**Q4. Tell me about the last time you changed or deleted data by hand, in any environment. Why did you need to, and how did you do it?**
- Probes: How many records? One at a time or in bulk? Did you write a script? Did you check anything before committing?
- Tests: **H-A5** (no bulk edit / import / export); **H-J** (no undo or audit); whether manual edits happen often enough to justify a product.

**Q5. Has a change to CloudKit data ever gone wrong, by you, a teammate, or your app? What happened?**
- Probes: How did you notice? Could you recover? What did it cost (time, users, reviews)?
- Tests: **H-J** (no backup or undo); **H-C** (accidental Production edits); **H-F** (overwrites and conflicts). Listen for whether it was a *tool* mistake or an *app code* mistake. Mistico only helps with the former.

### Environments and schema (7 min)

**Q6. Tell me about the last time you shipped a schema change. What steps did you take between Development and Production?**
- Probes: How did you know what to deploy? Did you check Production afterwards? Do you use cktool or `.ckdb` files? Is the schema in source control?
- Tests: **H-B2** (Dev/Prod drift and forgotten deploys); **H-B4** (schema-as-code adoption); whether a Dev-vs-Prod schema diff would be valued.

**Q7. Has a build ever worked in Xcode but failed in TestFlight or the App Store because of CloudKit? Tell me about the most recent time.**
- Probes: How long until you found the cause? How did you find it?
- Tests: **H-B2** frequency and cost; **H-C** (environment confusion).

**Q8. When you have the Console open, how do you keep track of whether you're in Development or Production?**
- Probes: Have you ever been in the wrong one? What happened?
- Tests: **H-C** (Dev/Prod confusion; value of locked Production and type-to-confirm). Neutral phrasing: don't suggest that it's hard.

**Q9. Is there anything you've put into the Production schema that you wish you could take back? Tell me about it.**
- Probes: Record-type count? Did it limit you?
- Tests: **H-B1** (irreversible schema; record-type slot exhaustion). Mistico can't fix this, but it informs messaging about reviewing before deploy.

### Access, credentials and visibility (5 min)

**Q10. How do you get access to CloudKit outside of your app: the Console, cktool, scripts, a server? Walk me through how you set that up the last time.**
- Probes: Which tokens or keys? Where do you keep them? How many containers and teams? Did anything expire or fail?
- Tests: **H-D** (credential sprawl; server-to-server key vs user token confusion); value of saved connections.

**Q11. Tell me about the last time a user reported a sync or data problem. How did you investigate it?**
- Probes: Could you see their data? Did you use Act As iCloud Account, logs, telemetry, or ask the user for a sysdiagnose?
- Tests: **H-E** (can't see users' private data); **H-I** (logs and telemetry depth). Important for scoping: Mistico can't read other users' private data, so a high-pain answer here is a risk to manage in copy, not an opportunity.

**Q12. Have you ever hit a CloudKit limit or throttle (rate limit, record size, asset size, quota)? What happened?**
- Probes: What were you doing at the time: a migration, a bulk script, normal app traffic?
- Tests: **H-K** (throttles during bulk operations); **H-H** (asset size and handling).

### Wrap-up (5 min)

**Q13. If you could change one thing about how you inspect or manage CloudKit data today, what would it be?**
- Asked before any product mention so the answer isn't anchored.
- Tests: open-ended check on ranking. Compare against §3 of the pain-point doc.

**Q14. (Show 3–4 Mistico screenshots: grid, staged-edit diff, Structure view, Production lock.) What, if anything, here would have helped in one of the situations you described? What's missing?**
- Probes: Which situation? How often does that happen? What do you pay for developer tools today, and how did you decide?
- Tests: feature–pain fit; **willingness to pay** (hand off to `monetization.md`); table-stakes vs unique features (see `cloudkit-competitors.md`).

**Close:** "Is there anyone else who deals with this whom I should talk to?"

---

## 3. Hypotheses tested

Derived from `cloudkit-pain-points.md`. "Supported" means at least a third of participants describe a concrete, recent instance without prompting.

| ID | Hypothesis | Questions | Kill signal |
|---|---|---|---|
| H-A1/A2 | Index requirements and index errors ("not marked queryable") regularly block browsing and querying | Q2, Q3 | Few participants recall the error, or they fixed it once and forgot it |
| H-A3 | The Console's paging and lack of exact counts get in the way of real tasks | Q2 | Participants rarely have more than a few hundred records per type |
| H-A4 | Production index problems are hard to diagnose | Q3 | No Production query issues mentioned |
| H-A5 | Developers edit data by hand often enough, and in bulk, to want a better tool | Q4 | Manual edits are rare (fewer than once a month) or always scripted |
| H-B1 | Irreversible schema decisions cause lasting regret | Q9 | No regrets, or regret doesn't affect day-to-day work |
| H-B2 | Dev/Prod schema drift is the most costly CloudKit failure mode | Q6, Q7 | Participants use cktool and CI checks and report no drift |
| H-B4 | Teams want schema-as-code but find cktool awkward | Q6, Q10 | Teams are happy with cktool or don't version their schema at all and don't care |
| H-C | Developers fear, or have made, accidental Production edits | Q5, Q8 | Nobody has edited Production by hand, or nobody worries about it |
| H-D | Credential setup is confusing and fragile | Q10 | Participants only use the Console via Apple ID sign-in and never need tokens |
| H-E | Inability to see users' private data is a top investigation blocker | Q11 | Participants rely on logs or user-reported data instead |
| H-F | Overwrites and conflicts from manual edits or scripts are a real risk | Q5 | No overwrite incidents beyond app-code bugs |
| H-G | Core Data / SwiftData users struggle to map `CD_` records back to their model | Q2, Q11 | They never open the Console for sync debugging |
| H-H | Assets are hard to inspect or replace by hand | Q4, Q12 | Assets never come up |
| H-I | Logs, telemetry and subscriptions are too shallow to debug production issues | Q11 | Participants are satisfied with Console logs |
| H-J | Lack of backup or undo makes people avoid touching data | Q4, Q5 | People edit freely and have never lost data |
| H-K | Throttles and limits bite during bulk operations | Q12 | Nobody hits throttles outside app traffic |
| H-WTP | Developers will pay for a native Mac CloudKit client | Q14 | Nobody pays for comparable tools, or the pain is too infrequent |

---

## 4. Short survey (8–10 questions, about 3 minutes)

For posting to developer communities (Swift Forums, r/iOSProgramming, Mastodon / Bluesky iOS dev circles, iOS Dev Weekly readers, BrightDigit newsletter). Keep it anonymous by default and offer an optional email field for interview follow-up. Don't name Mistico in the survey title; use something like "How do you manage CloudKit data? (3-minute survey)".

1. **Which of these do you use with CloudKit?** (Select all) CloudKit APIs directly · CKSyncEngine · NSPersistentCloudKitContainer · SwiftData with CloudKit · CloudKit JS / Web Services · Third-party library · None currently
2. **Which databases does your app use?** (Select all) Public · Private · Shared · Not sure
3. **Is a CloudKit app of yours live in Production on the App Store?** Yes · No, but planned · No
4. **In the last 3 months, how often did you open the CloudKit Console?** Never · Once or twice · Monthly · Weekly · Daily
5. **What did you use the Console (or cktool) for most recently?** (Select up to 2) Finding a specific record · Editing or deleting records · Deploying schema to Production · Checking Dev vs Prod schema · Debugging sync · Viewing logs / telemetry · Managing indexes · Other (text)
6. **In the last 12 months, which of these happened to you?** (Select all) "Field … is not marked queryable" or a similar index error · A build worked in Development but failed in TestFlight / Production because of schema · Edited or deleted data in the wrong environment · Lost or overwrote CloudKit data with no way to recover it · Couldn't see a user's data while investigating a bug · Hit a throttle or rate limit · Couldn't find Core Data / SwiftData (`CD_`) records you expected · None of these
7. **Of the items you selected, which cost you the most time?** (Single choice from the same list, plus "None")
8. **Roughly how much time did that cost you, all told?** Less than 1 hour · 1–4 hours · About a day · More than a day · It blocked a release
9. **Which tools have you used to inspect or manage CloudKit or local Core Data / SwiftData stores?** (Select all) CloudKit Console · cktool · Custom scripts · A debug screen inside my own app · Core Data Lab · A SQLite browser · Other (text)
10. **Optional:** Would you be open to a 25-minute call about how you work with CloudKit? (Email field)

Analysis notes: Q6 and Q7 give a frequency ranking to compare against §3 of the pain-point doc. Cross-tab Q6 by Q1 (Core Data / SwiftData vs direct) and by Q3 (live vs not). Expect self-selection bias toward people with strong opinions; treat the survey as directional.
