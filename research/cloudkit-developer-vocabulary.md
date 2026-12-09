# CloudKit Developer Vocabulary: How Developers Say It

**Date:** 2026-12-09
**Purpose:** Input for mistico.dev headlines and subtitles. The homepage's goal is TestFlight sign-ups from Apple-platform developers who ship on CloudKit.
**Companion docs:** `research/cloudkit-pain-points.md` (2026-11-24) records *what* hurts. This doc records *how developers say it*: the nouns, verbs, praise words and exact phrasing. It doesn't repeat that doc's evidence. Where a pain point is already covered there, this doc points to its section (§A1, §B2 and so on). Voice rules and the "what we never say" list are in `docs/positioning.md`.

**Methodology.**
- **Stack Overflow**, via the Stack Exchange API (`api.stackexchange.com`, `site=stackoverflow`). `search/excerpts` gives all-time phrase counts. `search/advanced` gives year-bucketed counts; only bounded `fromdate`+`todate` ranges returned sensible numbers, because an open-ended `fromdate` returned the same total as `todate`. Counts are as of 2026-12-09.
- **GitHub issue search**, via `gh api search/issues`. Counts include PRs. Since 2025, many small-repo issues are written by AI coding agents, so recent GitHub counts show which words are *in circulation*, not how many people independently said them.
- **Hacker News**, via the Algolia API (`hn.algolia.com/api/v1/search`, comments only), counted all-time and since 2024-01-01. Algolia's quoted-phrase matching is loose (for example, "power tool" also matches "power tools"), so treat HN counts as order-of-magnitude.
- **Mastodon**, via public hashtag timelines (`/api/v1/timelines/tag/cloudkit`) on mastodon.social, iosdev.space, hachyderm.io and mas.to, paged back to 2022. That gave 246 unique posts, which I read in full.
- **Apple Developer Forums**: the tag listing pages for "CloudKit Console" and "CloudKit Dashboard" (two pages each, fetched with curl) and three threads read with WebFetch. Curl on individual threads hit a bot-verification page.
- **Michael Tsai's blog** (site search for "Mac-assed", 3 posts read) and **Daring Fireball** (read with WebFetch; the tool returned a summary plus short excerpts only).
- **Tool marketing pages**: 26 homepages downloaded with curl. The H1, `<title>`, meta description and the text under the H1 were extracted by script, so headline text is verbatim.

**Not used:** Reddit and Bluesky. Both were blocked in the earlier pass, so I didn't retry them. Swift Forums and podcasts were thin in the earlier pass and also weren't retried.

**Caveats.**
- Counts are rough signals of *which words people reach for*. They aren't market sizes.
- Mastodon hashtag text renders tags as "# CloudKit". In quotes below I've dropped the hashtag markers and marked the cut with […]; the words are otherwise unchanged.
- **[search-only]** marks anything seen only in a search result or snippet. **[summary]** marks text that WebFetch summarised rather than quoted. Everything else was read from the fetched page or API response.

---

## 1. Naming the tool and the job

### 1a. "CloudKit Console" vs "CloudKit Dashboard"

Apple renamed the CloudKit Dashboard to the CloudKit Console at WWDC21 ([WWDC21 10117](https://developer.apple.com/videos/play/wwdc2021/10117/)). Both names are still in use. The old name dominates the historical record, and the new name dominates anything written since 2023.

| Source | "CloudKit Dashboard" | "CloudKit Console" | Notes |
|---|---|---|---|
| Stack Overflow, all time (`search/excerpts`) | **355** | 27 | Almost all SO CloudKit content predates 2021 |
| SO questions by year (`search/advanced`) | 2014–15: 55; 2016–17: 56; 2018–19: 33; 2020: 37; 2021: 20; 2022: 9; 2023: 0; 2024: 5; 2025: 0; 2026: 0 | 2021: 2; 2022: 4; **2023: 5**; 2024: 2; 2025: 1; 2026: 0 | Crossover is 2023. SO's overall volume has collapsed, so these numbers are small |
| SO "iCloud Dashboard" | 43 (all time) | n/a | An older informal name |
| GitHub issues, all / since 2025-01-01 / before 2021-06 | 529 / 432 / 75 | **1,171 / 1,134 / 4** | "Console" is about 2.6× "Dashboard" since 2025 (agent-inflated, see Methodology) |
| Apple forum tags | "CloudKit Dashboard" tag: 87 | "CloudKit Console" tag: 95 | Both tags are live and largely overlap |
| Apple forum thread **titles**, newest 40 per tag | 6 titles say "Dashboard" (e.g. "Cloudkit dashboard won't load", "can't reach CloudKit dashboard", "CloudKit Dashboard error 'Failed to execute query'") | about 13 titles say "Console" (e.g. "CloudKit Console: Deploy Schema Changes to Production fails with HTTP 500", "CloudKit console truncates the rows when there are too many", "Login issues on CloudKit Console") | Recent posters prefer "Console" about 2:1 |
| Mastodon #CloudKit (246 posts) | 4 posts ("CloudKit dashboard", "the dashboard") | 4 posts ("CloudKit console", "CK web console") | Even; casual posts often use lower case |
| HN comments | 2 | 0 | HN doesn't talk about the Console at all |

**Sentiment:** neutral as a name. Almost every mention sits in a negative context (errors, logins, deploy failures).
**Takeaway:** use **"CloudKit Console"** in headlines, since it's Apple's name and the current majority. Keep "CloudKit Dashboard" in meta descriptions, alt text and the comparison page, because older search traffic and the long tail of SO answers use it. A one-time "(formerly CloudKit Dashboard)" on the comparison page would cover both.

Variants seen: "CK web console" ([@jaanus, Sep 2023](https://iosdev.space/@jaanus/111025578895747038)), "Cloudkit console", "CloudKit Database console" (forum title, [785082](https://developer.apple.com/forums/thread/785082)), and "the dashboard" ([@ghalldev, Nov 2023](https://mastodon.social/@ghalldev/111358957788075017)). Apple's own docs call the record browser inside the Console the "CloudKit Database app". Nobody else uses that name: 0 SO hits.

### 1b. Nouns for the thing being worked on

Counts are Stack Overflow questions tagged [cloudkit] (2,365 in total) whose text contains the word. These are unquoted single-word matches.

| Word | [cloudkit] SO hits | Sentiment | Notes |
|---|---|---|---|
| **record / records** | 2,053 / 1,875 | neutral | The core noun. Developers say "records", "record type", "CKRecord" |
| **data** | 1,650 | neutral | Used as much as "records", but vaguer. "your CloudKit data" reads naturally (see the Mastodon and HN usage below) |
| **container** | 1,072 | neutral | Well understood. "CloudKit container" on SO: 106 (phrase) |
| **query** | 963 | neutral | Both the verb and the noun |
| **record type** | 470 (unquoted) | neutral | Apple's term. Core Data users also say "entity" |
| **public database / private database** | 388 / 351 (unquoted) | neutral | Developers say "private database", "public DB", "the private db" |
| **zone** | 314 | neutral | Mostly appears in error and sharing contexts |
| **schema** | 179 | neutral to negative | Almost always paired with "deploy", "production" or "migration" |
| **"CloudKit database"** (phrase) | 134 (SO), 2,108 (GitHub) | neutral | Common, and fits Mistico's "database client" eyebrow |

### 1c. Verbs for the job

| Verb | Evidence | Sentiment | Fit |
|---|---|---|---|
| **query** | 963 [cloudkit] SO hits; the Console's own button is "Query Records"; forum titles "CloudKit queries failing", "CloudKit Query (and Dashboard) returns only a few records" | neutral | High. Developers already think in queries |
| **see / view** | Developers describe the job as *seeing* records: "so I can view the records" ([@Tom_frog, Dec 2025](https://mastodon.social/@Tom_frog/115709401987847434)); "why I wasn't seeing anything in the dashboard" ([@ghalldev, Nov 2023](https://mastodon.social/@ghalldev/111358957788075017)) | neutral | High. "See" is the most natural verb in the posts I read |
| **browse** | Only 5 [cloudkit] SO hits; "browse records" 28 across all of SO. Postico's launch thread: "99% of the time I just want to browse some data to see what data is there." ([HN 9078708](https://news.ycombinator.com/item?id=9078708), Feb 2015). The direct competitor CloudKit Explorer leads with "Browse, query, and edit" | positive | Good, but generic and shared with the competitor |
| **inspect** | 24 [cloudkit] SO hits. Apple's TN3163/TN3164 say "inspecting a CloudKit record directly"; Core Data Lab, Proxyman and RocketSim all use "inspect" | neutral | Medium. It sounds like a developer tool, but it's more Apple-doc than conversational |
| **debug** | 154 [cloudkit] SO hits; Apple frames the Console as for "debug[ging] your schema" | neutral to negative | Medium. It frames Mistico as a debugging aid, which matches Apple's positioning of the Console |
| **poke around / poke at** | HN: 2,877 / 1,752 comments overall (624 / 545 since 2024); 0 [cloudkit] SO hits | positive, casual | Good in casual copy such as the beta band (already used: "poke around"). Too informal for an H1 |
| **edit** | Universal. Forum: "Updating Production public records from the Console" | neutral | Use with "review" or "stage" to avoid implying a raw editor |
| **deploy** | 110 [cloudkit] SO hits; "deploy schema" 61 phrase hits; GitHub `"deploy schema changes" cloudkit` 483 | negative context | Pain vocabulary only. Mistico doesn't deploy (positioning.md) |

### 1d. Category nouns for the tool itself

| Term | Evidence | Verdict |
|---|---|---|
| **"database client"** | HN: 307 comments (99 since 2024); "DB client" 155. TablePro: "native database client for macOS"; DbVisualizer: "The database client with the highest user satisfaction" | Strong for the category. Mistico's eyebrow already says "A CloudKit database client for macOS" |
| **"client"** with CloudKit | SO "CloudKit client": 1 | Nobody searches for a "CloudKit client" yet, so "client" needs "database" next to it |
| **"GUI"** | SO "CloudKit GUI": 0. HN "database GUI": 59, "GUI client": 399. Beekeeper: "The Intuitive Database GUI…" | Common for SQL tools and cross-platform apps; reads Linux/Windows-ish. Avoid in H1 |
| **"viewer"** | SO "CloudKit viewer": 0. Core Data Lab H2: "The easy to use Core Data viewer." | Undersells editing. Avoid |
| **"browser"** | SO "CloudKit browser": 0. Dash calls itself an "API Documentation Browser" | Generic; the CloudKit Explorer competitor owns "browse". Avoid as a noun |
| **"editor"** | SO "CloudKit editor": 0 | Conflicts with Apple's "Don't use the CloudKit Database app as a general data editor." Avoid |
| **"admin tool"** | SO "CloudKit admin": 1. Postico's HN thread uses "admin tool" for pgAdmin-style tools | Wrong connotation (server administration). Avoid |
| **"Console alternative"** | Already used on the site's comparison page | Fine for SEO, but positioning.md says "complement, not replacement". Keep it off the homepage H1 |

---

## 2. How developers praise good Mac tools

### 2a. "Mac-assed Mac app"

- **Origin.** Brent Simmons, quoted by John Gruber on 2020-03-20. Simmons says he borrowed the phrase from Collin Donnell. Gruber likes it because "native" is ambiguous, and notes the post was prompted by **Proxyman**. ([Daring Fireball](https://daringfireball.net/linked/2020/03/20/mac-assed-mac-apps)) **[summary]**. Simmons' definition, as quoted in an HN comment: "Mac apps that are unapologetically _Mac_ apps. They're platform-specific and they're not trying to wow us with all their custom not-Mac-like UI (which often isn't very accessible)" ([HN 37866998](https://news.ycombinator.com/item?id=37866998), Oct 2023).
- **Frequency.** HN: 48 comments containing "Mac-assed", **24 of them since 2024**, so use is rising, not fading. Michael Tsai's blog: 9 posts in the first page of site search, 6 of them from 2025–2026.
- **Tone now.** It's still affectionate praise, almost always applied *by users and reviewers to someone else's app*:
  - "I think Bear is one of the best examples of a 'Mac-Assed Mac App' … No LLM, with no amount of prompting, is generating this level of polish" ([HN 50363988](https://news.ycombinator.com/item?id=50363988), 2026-11-04)
  - "Mac-assed software at its best." (NetNewsWire, [HN 46981927](https://news.ycombinator.com/item?id=46981927), 2026-02-11)
  - "the best-in-class Mac-assed Mac app for its purpose and it really did and does save me time or frustration" (Kaleidoscope, [HN 36153219](https://news.ycombinator.com/item?id=36153219), 2023-06-01)
  - It's also used as a put-down: "mac-assed it aint" ([HN 50446145](https://news.ycombinator.com/item?id=50446145), 2026-11-10); "this is clearly not a 'Mac-assed Mac app'" ([HN 37407943](https://news.ycombinator.com/item?id=37407943), 2023).
- **Self-applied in marketing:** "McKinley is a Mac-assed Mac app: a native AppKit UI, Quick Look previews and thumbnails for your documents, a full AppleScript dictionary for batch work, and the whole user guide offline in Help." ([mjtsai.com, 2026-09-07](https://mjtsai.com/blog/2026/09/07/mckinley-1-0/), quoting the developer). This is rare. When it's done, it comes with a list of concrete Mac behaviours as proof.
- **SwiftUI tension.** Dominik Wagner: "From day one I have never seen any SwiftUI based App that felt Mac-assed." ([mjtsai.com, 2026-06-04](https://mjtsai.com/blog/2026/06/04/where-did-swiftui-leave-you-hanging/)) and "there has been almost no major new mac-assed mac app since this shift inside apple" ([mjtsai.com, 2026-05-08](https://mjtsai.com/blog/2026/05/08/building-shopie-for-mac-with-swiftui/)).
- **Sentiment:** positive when earned, mocking when claimed without proof. **Verdict:** don't put it in the H1. It's mildly crude, it reads as self-congratulation, and the audience will test the claim. Earn it with specifics (menus, keyboard, multiple windows, Quick Look) and let reviewers say it.

### 2b. Other praise phrases

| Phrase | HN comments, all / since 2024 | Sentiment | Representative use |
|---|---|---|---|
| **"native Mac app"** | 330 / 91 | positive | "Postico is a nice, native mac app for using the database." ([HN 30800020](https://news.ycombinator.com/item?id=30800020), 2022) |
| **"Mac-native"** | 340 / 112 | positive | Nova's H2: "The next-generation Mac-native editor." |
| **"native macOS app"** | 185 / 103 | positive | Proxyman's H2: "Native macOS app". It's rising fast, mostly in Show HN posts |
| **"feels like a Mac app"** | 10 / 3 | positive | "It's good in the sense that it feels like a Mac app." ([HN 46106750](https://news.ycombinator.com/item?id=46106750), 2025-12-01); "Ghostty feels like a Mac app like iTerm2" ([HN 42518710](https://news.ycombinator.com/item?id=42518710), 2024) |
| **"real Mac app"** | 14 / 4 | positive, often defined against Electron | "Most Markdown editors on the Mac are Electron or some web view wrapped in a window, and you feel it, the text handling never quite behaves like a real Mac app." ([HN 48939608](https://news.ycombinator.com/item?id=48939608), 2026-07-16); "It's such a pleasure to use a real Mac app whose UI is fast, consistent, and predictable." ([HN 20520447](https://news.ycombinator.com/item?id=20520447), 2019) |
| **"proper Mac app"** | 9 / 3 | positive | n/a |
| **"actually native"** | n/a | positive | "TablePlus is actually native and it shows." ([HN 50348068](https://news.ycombinator.com/item?id=50348068), 2026-11-03) |
| **"Electron app"** (the foil) | 4,987 / 1,196 | negative | "As a Mac user, when I hear 'Electron app' I think 'company that was too lazy/cheap to make a real Mac app.'" ([HN 19166613](https://news.ycombinator.com/item?id=19166613), 2019) |
| **"pro app"** | 176 / 60 | positive | Pixelmator Pro is called "a very Mac-assed app" ([HN 38974257](https://news.ycombinator.com/item?id=38974257)) |
| **"power tool"** | 1,141 / 432 (loose match) | neutral | Mostly literal or generic; not Mac-specific |
| **"power user"** | 7,888 / 1,932 | neutral | Generic |

**"Native" is contested in 2026.** A Show HN author argued: "My understanding of native is also that it's essentially natively compiled to the platform, not that it's necessarily using platform native UI." ([HN 50352010](https://news.ycombinator.com/item?id=50352010), 2026-11-03). A reply in the same thread: "This is the kind of project where the death of 'native' as a term is sad." ([HN 50348068](https://news.ycombinator.com/item?id=50348068)). So "native" alone no longer proves Mac-ness. Pairing it with "Mac" ("native Mac app", "Mac-native") or with a behaviour does.

**SwiftUI vs AppKit as a selling point.** Proxyman's own developer, launching a sibling app: "Native macOS app, built with Cocoa (Sorry SwiftUI)" ([HN 49234563](https://news.ycombinator.com/item?id=49234563), 2026-08-09). Others: "Bit disappointing to hear the look and feel of a Mac assed mac app still hasn't been replicated in SwiftUI." ([HN 43942232](https://news.ycombinator.com/item?id=43942232), 2025). Among Mac-tool enthusiasts, "AppKit" and "Cocoa" are badges of honour and "SwiftUI" is a mild warning sign. To CloudKit developers, who mostly write SwiftUI themselves, "SwiftUI" is neutral. Either way, the framework doesn't belong in a headline.

### 2c. How people praise the named tools

- **Proxyman** (the app that prompted "Mac-assed"): "I used Charles for many years but proxyman's performance is a real step up." ([HN 46338505](https://news.ycombinator.com/item?id=46338505), 2025-12-20); "all of us on the team switched to Proxyman and found it much better than Charles. Developer experience wise that is (features, ui/ux, etc.)" ([HN 46334764](https://news.ycombinator.com/item?id=46334764)); "Proxyman is great." ([HN 46343114](https://news.ycombinator.com/item?id=46343114)). Praise is comparative ("better than Charles") and short.
- **TablePlus:** "TablePlus is awesome on macOS, not so awesome" elsewhere ([HN 50351986](https://news.ycombinator.com/item?id=50351986)); "a modern lean UI for databases" ([HN 50805339](https://news.ycombinator.com/item?id=50805339), 2026-12-08). Complaints are about pricing and nag windows, not UX.
- **Postico:** "Postico is a nice, native mac app for using the database." Its developer on what he's proud of: "I'm really proud of the table view in Postico. It's really easy to filter rows by keywords. You can edit multiple rows at once in the sidebar." ([HN 9077363](https://news.ycombinator.com/item?id=9077363), 2015)
- **Kaleidoscope:** "isn't cheap but has a great DX." ([HN 30745200](https://news.ycombinator.com/item?id=30745200), 2022)
- **What users want from a database GUI** (2026): "navigating database rows and cells with arrows and easily editing values as if I'm in a spreadsheet." ([HN 50805246](https://news.ycombinator.com/item?id=50805246), 2026-12-08). "Spreadsheet" is the mental model, and DB Browser for SQLite also sells "a familiar spreadsheet-like interface".
- **Core Data Lab** (closest analogue, on-device data): its pitch is "There is no need to learn anything new, thanks to its familiar interface design, native macOS interaction controls" ([betamagic.nl](https://betamagic.nl/products/coredatalab.html)). HN has 0 comments about it, so praise there was not measurable.

---

## 3. CloudKit pain in developers' own words

These are short verbatim phrases. Evidence for the underlying pain is in `cloudkit-pain-points.md`, and the § numbers refer to that doc.

### 3a. Forgetting to deploy / Production fear (§B2, §C)

| Phrase | Source | Sentiment |
|---|---|---|
| "OK, I'm an idiot. I forgot to deploy the CloudKit schema to production. Classic beginner's error." | Drew McCormack (Forked author), [GitHub drewmccormack/Forked #4](https://github.com/drewmccormack/Forked/issues/4), 2024-12-15 | negative, self-deprecating |
| "I don't remember if i deployed the changes in my cloudkit schema to production" | [Forums 829247 "CloudKit schema messed up!"](https://developer.apple.com/forums/thread/829247), Jun '26 | anxious |
| "This was in haste, without checking the group identifier in the console." (after accidentally resetting the wrong environment) | same thread | regret |
| "only reaches Production when someone clicks **Deploy Schema Changes** in CloudKit Console. Nothing in the repo or CI does or checks that." | [GitHub martinkearn/wiggle-room #40](https://github.com/martinkearn/wiggle-room/issues/40), 2026-09-27 (likely agent-drafted) | neutral |
| "Once you add CloudKit, make sure you're really happy with your models before deploying to production." | [@jonduenas, Mar 2024](https://mastodon.world/@jonduenas/112191825625156566) | cautionary |
| "And the CloudKit schema only ever grows." | [@Tho_stark, 2026-08-13](https://iosdev.space/@Tho_stark/117086717275516382) | wry |
| "…cross-contaminates your account's Production CloudKit env with your local DB you used to debug. Or am I holding it wrong?" | [@stefanpauwels, Oct 2025](https://mastodon.social/@stefanpauwels/115414218208531127) | uneasy |
| "In Testflight auf meinem Gerät in Production funktioniert es dann nicht mehr sauber" ("in TestFlight on my device, in Production, it no longer works properly") | [@Chris_272, 2026-07-21](https://mastodon.social/@Chris_272/116959628455598681) | negative |
| "works in dev but not prod" | [@coughski, Jun 2024](https://iosdev.space/@coughski/112572817278324177) | negative |
| "I forgot to press it and Meal Plans silently stopped syncing for everyone." | Already in pain-points §B2 ([Ambi](https://blog.ambi.se/leaving-cloudkit)) | negative |

Counts: GitHub `"forgot to deploy" cloudkit`: 6 issues. `"deploy schema changes" cloudkit`: 483. `"CloudKit Console" production`: 807. SO "Deploy Schema Changes": 28. Developers name the **button** ("Deploy Schema Changes"), the **environments** ("Development", "Production", "prod", "dev"), and the **symptom** ("works in Xcode/dev but not TestFlight/prod"). A GitHub search for "Deploy Schema Changes" alone (without "cloudkit") returned 73,795, which is clearly a broad match, so ignore it.

### 3b. "Not marked queryable" and indexes (§A1)

| Phrase | Source | Sentiment |
|---|---|---|
| "'recordName' is not marked queryable … I have to modify the schema by adding a queryable index called recordName to the recordName metadata field for each record type so I can view the records." | [@Tom_frog, 2025-12-13](https://mastodon.social/@Tom_frog/115709401987847434) | weary |
| "the ability to add (and take away) recordName to all records using one click. Going through them all one at a time becomes tiresome after the thirtieth time." | [@BillySangster, 2024-01-05](https://mastodon.scot/@BillySangster/111703704904296901) | frustrated |
| "CloudKit queries failing, need reindexing" / "CloudKit: Records not indexing" | Forum titles [829532](https://developer.apple.com/forums/thread/829532), [794183](https://developer.apple.com/forums/thread/794183) (titles read from the tag listing) | negative |

Counts: SO phrase "not marked queryable": 5 excerpts (the top question has 35 votes / 9,065 views, per pain-points §A1). GitHub: 116 issues+PRs (up from the 61 issues counted on 2024-11-24, which may reflect the PR inclusion or agent growth). [cloudkit] SO "queryable": 33. Developers quote the error string **verbatim**, which makes it a good hook.

### 3c. The Console being slow, broken or hard to find (§A6)

| Phrase | Source | Sentiment |
|---|---|---|
| "Once you find the damn thing under […] CloudKit console. Why […] Apple ??? Why?? Why make things so complicated???" | [@andreimatei, 2024-02-26](https://mastodon.social/@andreimatei/111998513052208668) | angry |
| "I hit two bugs in CloudKit Dashboard … No I will not file any feedbacks or radars. This post is my feedback" | [@jaanus, 2025-03-31](https://iosdev.space/@jaanus/114258578991563452) | fed up |
| "Doing the same in CK web console shows me a red box with 'internal error'." | [@jaanus, 2023-09-07](https://iosdev.space/@jaanus/111025578895747038) | negative |
| "I couldn't figure out why I wasn't seeing anything in the dashboard. I was ready to throw my computer out the window until I realized I was logged in with my personal Apple ID" | [@ghalldev, 2023-11-05](https://mastodon.social/@ghalldev/111358957788075017) | exasperated, funny |
| "No errors in logs or CloudKit console." | [@adam, 2023-06-23](https://iosdev.space/@adam/110591242124394031) | helpless |
| "Cloudkit dashboard won't load" / "can't reach CloudKit dashboard" / "Login issues on CloudKit Console" / "CloudKit Database console crashes" / "CloudKit console truncates the rows when there are too many" | Forum titles [773241](https://developer.apple.com/forums/thread/773241), [785002](https://developer.apple.com/forums/thread/785002), [785126](https://developer.apple.com/forums/thread/785126), [785082](https://developer.apple.com/forums/thread/785082), [826759](https://developer.apple.com/forums/thread/826759) (titles from the tag listing; bodies not read) | negative |
| "I really don't understand what kind of cyber crap CloudKit is!" | [Forums 771189](https://developer.apple.com/forums/thread/771189), Dec '24 (about Act As in the Console) | angry |

"Slow" is rare: GitHub `"CloudKit Dashboard" slow` returned 23, and no forum title in the 80 listed says "slow". Developers complain that the Console is **broken** ("won't load", "Internal Error", "crashes", "red box"), not that it's slow. Don't build a headline on speed.

### 3d. No undo, lost data (§J)

| Phrase | Source | Sentiment |
|---|---|---|
| "I have just lost all records of all record types in a cloud kit database." / "There are no mentions of record deletion or zone deletion in the console." | [Forums 847604 "All records in CloudKit database gone..."](https://developer.apple.com/forums/thread/847604), Sep '26 (no answer) | alarmed |
| "Last-write-wins on SQLiteData / CKSyncEngine uploaded zeros instead, all the data gone." | [@aemre, 2026-08-22](https://mastodon.social/@aemre/117139726566480905) | negative |
| "I wish I had delivery log on server side, but no such thing." | [@jaanus, 2026-03-30](https://iosdev.space/@jaanus/116317189947562878) | resigned |

Counts: GitHub `cloudkit "no undo"`: 233. [cloudkit] SO "undo": 9, "backup": 48, "accidentally": 8, "careful": 38. People rarely write "no undo" about CloudKit itself; they describe losing data. positioning.md bans "undo"/"backup" claims, so this vocabulary belongs in pain framing only.

### 3e. General mood words

- "horror show": "the ongoing […] SwiftData with […] CloudKit horror show" ([@jonduenas, 2024-05-18](https://mastodon.world/@jonduenas/112463447691328615))
- "bane of my existence": "CloudKit and APNS is the bane of my existence" ([@jaanus, 2026-03-30](https://iosdev.space/@jaanus/116317189947562878))
- "driving me crazy": "CloudKit is driving me crazy…" ([@vincefried, 2024-02-19](https://mastodon.social/@vincefried/111960743299549358))
- "goes bananas": "everything goes bananas. Why?" ([@teomatteo89, 2024-06-09](https://mastodon.social/@teomatteo89/112587954896684069))
- Positive counterweight: "I'm blown away by how easy it is to make an app that feels Mac native and includes quality of life features like CloudKit sync" ([HN 47628281](https://news.ycombinator.com/item?id=47628281), 2026-04-03), and "This was really so easy!" ([@bestmacfly, Jan 2024](https://troet.cafe/@bestmacfly/111705360717490717)). Developers like CloudKit as a backend and hate its tooling, which matches the homepage's "great backend with a hard-to-love console".

---

## 4. How adjacent Mac developer tools word their headlines

All text below was extracted from the live HTML on 2026-12-09. "Subtitle" is the first sentence under the H1, or the meta description where the page has no sub-line.

| Tool | H1 | Subtitle / sub-line | URL |
|---|---|---|---|
| TablePlus | Database management made easy | A native client for relational and NoSQL databases, including MySQL, PostgreSQL, SQLite, Redis, and MongoDB. (H2: "Modern native designs that match your beloved OS") | https://tableplus.com |
| Proxyman | Capture HTTP(s) in a second | Best-in-class native macOS app to capture, decrypt, and mock your HTTP(s) requests/ responses with powerful debugging tools. (H2: "Native macOS app") | https://proxyman.com |
| Tower | The most powerful Git client for Mac and Windows | Over 100,000 developers and designers are more productive with Tower. | https://www.git-tower.com/mac |
| Core Data Lab | View, analyze and track your Core Data app's data | Core Data Lab offers everything to view and analyze the Core Data database of your app… (H2: "The easy to use Core Data viewer.") | https://betamagic.nl/products/coredatalab.html |
| Kaleidoscope | Spot the differences, merge in seconds | Spot the differences in text and image files, or even folders full of files. Review changes in seconds, with the world's most powerful file comparison and merge app. | https://kaleidoscope.app |
| RapidAPI for Mac (Paw) | (no H1) H2: The most advanced API tool for Mac | "…a full-featured and beautifully designed Mac app that makes interaction with REST services delightful." (meta) | https://paw.cloud |
| Dash | (H1 is the "Kapeli" logo) | Dash is an API Documentation Browser and Code Snippet Manager. Dash instantly searches offline documentation sets for 200+ APIs… | https://kapeli.com/dash |
| Sequel Ace | Sequel Ace | MySQL/MariaDB database management for macOS | https://sequel-ace.com |
| Postico 2 | Postico 2 | The native Mac app for PostgreSQL all new again (a second H1: "A database app for users") | https://eggerapps.at/postico2/ |
| DB Browser for SQLite | DB Browser for SQLite | …a high quality, visual, open source tool designed for people who want to create, search, and edit SQLite or SQLCipher database files. | https://sqlitebrowser.org |
| Charles | Charles | Web Debugging Proxy Application for Windows, Mac OS and Linux | https://www.charlesproxy.com |
| Nova | Nova | The next-generation Mac-native editor. | https://panic.com/nova/ |
| Fork | (no H1; title) Fork - a fast and friendly git client for Mac and Windows | n/a | https://fork.dev |
| Sublime Merge | Git Client, done Sublime | Line-by-line Staging. Commit Editing. Unmatched Performance. (meta) | https://www.sublimemerge.com |
| BBEdit | BBEdit 16 | It doesn't suck.® | https://www.barebones.com/products/bbedit/ |
| Beekeeper Studio | The Intuitive Database GUI That Gets Out Of The Way | A single interface for all your databases, on Linux, MacOS, and Windows. | https://www.beekeeperstudio.io |
| RocketSim | The iOS Simulator companion for developers and AI coding agents | The Simulator, supercharged. | https://rocketsim.app |
| DbVisualizer | The database client with the highest user satisfaction | (G2 rating) | https://www.dbvis.com |
| **CloudKit Explorer** (direct competitor) | CloudKit Explorer | Browse, query, and edit your CloudKit data — a native macOS client for Apple's CloudKit Web Services API. | https://supportsapps.pages.dev/CloudKitExplorer/index.html |

### Patterns

1. **Product name as H1** (Sequel Ace, Postico, DB Browser, Charles, Nova, BBEdit, Dash, CloudKit Explorer): 8 of 19. This only works for known brands, and the subtitle has to do all the work. A beta product can't rely on it.
2. **Superlatives**: "most powerful" (Tower, Kaleidoscope), "most advanced" (RapidAPI), "best-in-class" (Proxyman), "highest user satisfaction" (DbVisualizer). This is the most overused pattern. It's also unprovable for a beta, and positioning.md rules out hype.
3. **"Made easy" / "easy to use" / "intuitive"** (TablePlus, Core Data Lab H2, Beekeeper). Common and forgettable.
4. **Verb-led job in seconds**: "Capture HTTP(s) in a second", "Spot the differences, merge in seconds", "View, analyze and track your … data". These are the most concrete and the most memorable. Core Data Lab's line is the closest structural analogue to Mistico.
5. **"Native" in the sub-line, not the H1**: TablePlus, Proxyman, Postico, Nova, TablePro and CloudKit Explorer all say "native". It's table stakes, so it belongs in the subtitle or eyebrow, where it reassures without differentiating.
6. **Social-proof numbers** in the first H2 ("Trusted by 900,000+ developers", "1M+", "100,000"). That isn't available to a beta.
7. **AI/agents** is the 2026 trend: RocketSim's H1, Proxyman's "MCP + AI Agent" H2, and Dash's MCP line. It's trendy, and it's off-strategy for Mistico unless Mistico ships an MCP integration.
8. **Wit is rare and memorable**: BBEdit's "It doesn't suck.®" and Sublime's "done Sublime". Calm, specific wit fits positioning.md better than superlatives do.

**Collision warning.** CloudKit Explorer's sub-line ("Browse, query, and edit your CloudKit data — a native macOS client") uses the same verbs and nouns as Mistico's current lede ("Browse records, query with real conditions…") and eyebrow ("A CloudKit database client for macOS"). Its page also says it has "a clear warning on Production". Mistico should lead with what CloudKit Explorer doesn't claim: **review the diff before commit**, **Production opens locked/read-only**, **conflicts instead of overwrites**, and **the schema behind each query**.

---

## 5. Words to use (ranked)

1. **"CloudKit Console"**: Apple's current name. It leads "Dashboard" about 2:1 in 2025–26 forum titles and about 2.6:1 on GitHub. Naming the incumbent tells readers exactly what job Mistico does. Put "CloudKit Dashboard" in meta and alt text for older search traffic.
2. **"Production"** (capitalised) and **"Development"**: the words developers use for their fear ("deploying to production", "works in dev but not prod"). Mistico's strongest claim (Production opens locked) is built on this word.
3. **"records"**: the precise noun (2,053 [cloudkit] SO hits for "record"). Use it in subtitles and feature lines, and use "your CloudKit data" for the broad H1.
4. **"Mac app" paired with a qualifier**: "native Mac app" (330 HN), "Mac-native" (340 HN), "feels like a Mac app" (positive every time it appears). The current H1 ("in an app that feels like a Mac") uses phrasing developers already use as praise. Keep it, but add proof (keyboard, windows, menus) below.
5. **"review" + "diff"**: Kaleidoscope's "Review changes in seconds" shows developers respond to diff/review language. It's also the feature CloudKit Explorer doesn't claim. "Review the diff before it reaches iCloud" is specific and true.
6. **"query"**: 963 [cloudkit] SO hits, and the Console's own button is "Query Records". Developers think in queries.
7. **"schema" / "indexes" / "Queryable"**: Apple's exact UI words, quoted by developers verbatim. Use them for the Structure view.
8. **The error string "Field 'recordName' is not marked queryable"**: developers paste it verbatim into SO, Mastodon and GitHub (116 issues+PRs). It's a recognition hook, best used as a section quote (already on the homepage) rather than the H1.
9. **"container"**: universally understood (1,072 [cloudkit] SO hits). It's short and specific to CloudKit.
10. **"see"**: the verb developers actually use ("so I can view the records", "wasn't seeing anything in the dashboard"). It's warmer than "inspect" and less generic than "browse".
11. **"locked" / "read-only" / "on purpose"**: concrete safety words that match a real behaviour. "Read-only" is everyday developer vocabulary (16,791 HN comments).
12. **"TestFlight"**: the audience's own word for the beta, and the word they use when sync breaks ("works in Xcode but not TestFlight"). It doubles as the CTA.

## 6. Words to avoid

| Word / phrase | Why |
|---|---|
| "Mac-assed" (in our own H1/H2) | Earned praise that others give you. It's mildly crude, and self-application invites scrutiny (see the "mac-assed it aint" replies). If Mistico earns it, quote a tester |
| "most powerful", "most advanced", "best-in-class", "highest-rated" | The most overused pattern across the 19 sites, unprovable for a beta, and banned as hype by positioning.md |
| "made easy", "easy to use", "intuitive", "delightful" | Forgettable. CloudKit developers aren't confused by UI; they're afraid of Production |
| "supercharge(d)", "blazing", "game-changer" | positioning.md's banned hype list. RocketSim uses "supercharged" |
| "fast" / "speed" as the lead benefit | Developers complain the Console is *broken* (won't load, Internal Error), not *slow*. Mistico still depends on CloudKit servers (positioning.md: native is "Partial") |
| "GUI", "viewer", "browser" (as nouns), "admin tool" | 0–1 SO hits with "CloudKit". "Viewer" undersells editing, "GUI" reads cross-platform, and "admin" implies server management |
| "editor" / "data editor" | Collides with Apple's "Don't use the CloudKit Database app as a general data editor". Frame edits as "staged" and "reviewed" |
| "Explorer", "Browse, query, and edit … native macOS client" | The direct competitor's name and exact sub-line |
| "SwiftUI" / "AppKit" in headlines | Contested among Mac-tool fans (SwiftUI reads as a minus to them) and irrelevant to CloudKit buyers. Mention it on the About page if at all |
| "Dashboard" in the H1 | Outdated since 2021 and almost absent from 2025–26 SO |
| "undo", "backup", "restore", "fix sync", "deploy schema", "all-or-nothing" | Conflicts with positioning.md's "what we never say" list, even though developers use these words in their pain |
| "AI", "MCP", "agents" | The 2026 trend on dev-tool sites, but off-strategy unless shipped. It would dilute the safety message |
| "poke around" in the H1 | Good casual voice (and already in the beta band), but too loose for the primary promise |

## 7. Five verbatim quotes that could inspire copy

1. **"OK, I'm an idiot. I forgot to deploy the CloudKit schema to production. Classic beginner's error."** Drew McCormack, an experienced sync developer. ([GitHub Forked #4](https://github.com/drewmccormack/Forked/issues/4), 2024-12-15). Shows even experts get Production wrong. Angle: "Production mistakes aren't beginner mistakes."
2. **"I was ready to throw my computer out the window until I realized I was logged in with my personal Apple ID"** ([@ghalldev](https://mastodon.social/@ghalldev/111358957788075017), 2023-11-05). Not knowing *where you are* is the pain. Angle: environment badges and saved connections.
3. **"Going through them all one at a time becomes tiresome after the thirtieth time."** ([@BillySangster](https://mastodon.scot/@BillySangster/111703704904296901), 2024-01-05). One-at-a-time Console work. Angle: staged edits across many records, reviewed once.
4. **"I have just lost all records of all record types in a cloud kit database. … There are no mentions of record deletion or zone deletion in the console."** ([Forums 847604](https://developer.apple.com/forums/thread/847604), Sep 2026). There's no trail. Angle: "See every change before it reaches iCloud", the honest alternative to promising undo.
5. **"Most Markdown editors on the Mac are Electron or some web view wrapped in a window, and you feel it, the text handling never quite behaves like a real Mac app."** ([HN 48939608](https://news.ycombinator.com/item?id=48939608), 2026-07-16). Angle: the Console is a web page; Mistico is "a real Mac app" for the same data.

Runner-up: **"Once you find the damn thing under CloudKit console. Why make things so complicated???"** ([@andreimatei](https://mastodon.social/@andreimatei/111998513052208668), 2024-02-26).

---

## 8. Sources

**Stack Exchange API** (2026-12-09): `search/excerpts` and `search/advanced` on site=stackoverflow; tag info for [cloudkit] (2,365 questions).

**GitHub** (`gh api search/issues`, 2026-12-09); issues read in full:
- https://github.com/drewmccormack/Forked/issues/4
- https://github.com/martinkearn/wiggle-room/issues/40
- https://github.com/paulw11/Seam3/issues/59 (not relevant; it was a different "forgot")

**Hacker News** (Algolia API, comments), items cited: 37866998, 50363988, 46981927, 36153219, 50446145, 37407943, 43942232, 49234563, 30800020, 46106750, 42518710, 48939608, 20520447, 50348068, 50352010, 50351986, 50805339, 50805246, 19166613, 38974257, 46338505, 46334764, 46343114, 9078708, 9077363, 30745200, 47628281.

**Mastodon** (public hashtag timelines, 246 posts read), posts cited: @ghalldev 111358957788075017; @Tom_frog 115709401987847434; @BillySangster 111703704904296901; @andreimatei 111998513052208668; @jaanus 114258578991563452, 111025578895747038, 116317189947562878; @adam 110591242124394031; @jonduenas 112191825625156566, 112463447691328615; @Tho_stark 117086717275516382; @stefanpauwels 115414218208531127; @Chris_272 116959628455598681; @coughski 112572817278324177; @aemre 117139726566480905; @vincefried 111960743299549358; @teomatteo89 112587954896684069; @bestmacfly 111705360717490717.

**Apple Developer Forums:**
- Tag listings (fetched): https://developer.apple.com/forums/tags/cloudkit-console and https://developer.apple.com/forums/tags/cloudkit-dashboard (pages 1–2 each)
- Threads read with WebFetch: 771189, 829247, 847604
- Thread titles cited from the listings (bodies not read): 773241, 785002, 785126, 785082, 826759, 829532, 794183

**Blogs:**
- Daring Fireball, "Mac-Assed Mac Apps" (2020-03-20) **[summary]**: https://daringfireball.net/linked/2020/03/20/mac-assed-mac-apps
- Michael Tsai: https://mjtsai.com/blog/2026/09/07/mckinley-1-0/ ; https://mjtsai.com/blog/2026/06/04/where-did-swiftui-leave-you-hanging/ ; https://mjtsai.com/blog/2026/05/08/building-shopie-for-mac-with-swiftui/ ; site search for "Mac-assed" (9 results on page 1)

**Tool homepages** (curl, 2026-12-09): all URLs in the §4 table, plus https://dbngin.com, https://hoppscotch.com and https://github.com/TableProApp/TablePro. JetBrains DataGrip returned a bot challenge and the RapidAPI product page returned no content; both are excluded.

**Search-only:** a WebSearch for "Mac-assed" 2026 developer-tool roundups found nothing. The CloudKit Explorer page was found via WebSearch and then fetched.
