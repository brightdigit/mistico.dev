# Monetizing Mistico: Pricing, Licensing and App Store Mechanics

**Date:** 2026-11-24
**Purpose:** Decide how Mistico (a native macOS CloudKit database client from BrightDigit) makes money on the Mac App Store, possibly as an open-source app.

**Method.** I ran web searches and fetched primary sources where I could: Apple's App Store Review Guidelines, Apple's Small Business Program and subscriptions pages, vendor pricing pages, GitHub repos (licenses checked with the GitHub API), and licence texts (FSL, BSL, Elastic License 2.0). A claim that rests only on a search-result snippet is marked **[search-only]**. Inferences, and claims I could not confirm, are marked **[unverified]**. Prices are in USD unless noted, as shown on 2026-11-24, and several vendors were running Black Friday promotions.

**Already decided (taken as given):** freemium; the free tier allows exactly **one** saved connection; more than one connection requires Pro.

**MistKit licence:** MistKit (github.com/brightdigit/MistKit) is under the **MIT License**. Both the GitHub API (`MIT | MIT License`) and the README ("MistKit is released under the MIT License") confirm this. So anyone can already build a competing CloudKit client on MistKit, and the app's licence can't change that.

---

## 1. Recommendation summary

### 1.1 Free vs Pro feature split

The rule: **Free covers looking at and fixing one container safely. Pro covers working across containers and environments, and writing to Production.** The paywall then sits where the money and the risk are, at Production and at multiple apps.

| Capability | Free | Pro | Rationale |
|---|---|---|---|
| Saved connections | **1** (decided) | Unlimited | Already decided. It is close to TablePlus's tab and window caps (see §2). |
| Browse Public, Private and Shared databases | Yes | Yes | This is the core value. If browsing were gated, the free tier would prove nothing. |
| Query builder (ad-hoc queries) | Yes | Yes | It shows off the app's main improvement over the CloudKit Console. |
| Saved queries | Up to 3 **[unverified: suggested number]** | Unlimited | A convenience feature that grows with use. A small free allowance teaches the feature. |
| Structure (schema) view and References view | Yes | Yes | Read-only insight that sells the app. |
| Staged edits with diff review in **Development** | Yes | Yes | Lets free users trust the edit workflow. |
| **Commits to Production** (type-to-confirm) | Read-only | Yes | Production writes are the highest-stakes, most "professional" action. Production is already locked by default, so the paywall fits the existing UX. |
| **Development vs Production schema comparison** | No | Yes | Dev/Prod schema drift is the top pain point in `research/cloudkit-pain-points.md`. This feature also needs two environments, which in practice means two connections (see the open question in §6). |
| Export (CSV/JSON) and bulk operations | No | Yes | Typical Pro gate **[unverified: these features are not in the current feature list]**. |

### 1.2 Pricing model

- **Primary: a one-time, non-consumable in-app purchase, "Mistico Pro", in a free app.**
  - Apple requires IAP to unlock functionality (guideline 3.1.1).
  - Comparable direct-sale developer tools are mostly perpetual licences: Fork, Postico, Proxyman and TablePlus (§2).
  - Mac buyers resist subscriptions for utilities. In one MacPaw survey cited secondhand, 80% of developers had not tried subscriptions and only 8% saw revenue rise after switching **[search-only]**.
- **Trial:** add a **"14-Day Pro Trial"** non-consumable at Price Tier 0, as guideline 3.1.1 allows, so users can test Production commits and schema comparison before buying.
- **Upgrades later:** the Mac App Store has no paid-upgrade pricing (§5.2). For a future major version, either sell a new non-consumable ("Pro 2") while existing buyers keep the features they paid for, or add an optional annual subscription next to the lifetime unlock. That mix (monthly, annual and lifetime) is the one TablePlus uses on the App Store **[search-only]**.

### 1.3 Price range

- **Recommended: $29.99–$49.99 one-time. Launch at $39.99.**
- Evidence (details in §2):
  - Narrow single-purpose developer utilities sell for $10–$20: Core Data Lab at $19.99 and Maccy at $9.99 on the Mac App Store.
  - Full database and Git clients sell direct for $59–$99 per user: Fork $59.99, Postico Personal $69, Proxyman $89, TablePlus $99 (with one year of updates).
  - Subscription developer tools cost about $50–$130 per year: RocketSim $49.99/yr **[search-only]**, Kaleidoscope $96/yr (2023 price), Tower $69–$129/yr.
- Mistico sits between the two groups. It is a real database client, but for a far smaller audience than PostgreSQL or Git. It is also a v1 sold only on the Mac App Store, with no upgrade pricing to recover revenue later. Starting near the bottom of the database-client band and raising the price later beats starting at TablePlus prices. **[unverified: this is judgment from comparables, not measured conversion data. I found no public revenue numbers for a niche Mac developer tool.]**

### 1.4 Licence for the app

- **Recommended: Functional Source License, FSL-1.1-MIT (or FSL-1.1-ALv2).** Add a CLA that grants BrightDigit the right to distribute contributions under proprietary terms, including the App Store EULA. Keep MistKit under MIT. Hold the "Mistico" name and icon as trademarks.
  - Anyone may read, build and modify the source for any purpose except a **Competing Use**: offering it commercially as a substitute.
  - Each version becomes MIT after two years.
  - Developers get the trust benefit of reading the code that handles their server-to-server keys and web tokens.
  - A paywall-stripped fork can't legally be sold as a competitor.
- **Fallback:** if OSI-approved open source is a hard requirement, use **GPLv3 plus a CLA**. BrightDigit, as copyright holder, can still ship on the App Store. Accept that forks with the paywall stripped will exist outside the App Store, as happens with IINA and Ice, which are both GPL-3.0.
- **Not recommended:** MIT or Apache-2.0 for the app itself. Someone can then repackage it and sell it on the Mac App Store. This is legal, and the Maccy precedent shows a $9.99 App Store build of free MIT source. In that case the owner was the seller, but nothing stops a third party from doing the same.

### 1.5 Launch tactics

1. **Enrol in the App Store Small Business Program before launch.** The commission drops from 30% to 15%.
2. **Launch price:** use a scheduled price change, or IAP **offer codes**, which have worked for non-consumables since October 2025. Give codes to MistKit users, newsletter or podcast audiences, and conference attendees. Codes expire after at most six months.
3. **Put the free tier in the App Store listing and screenshots,** as guideline 2.3.2 requires. Screenshots must say which features require purchase.
4. **Show the paywall at the moment of need:** adding a second connection, pressing Commit on a Production connection, or opening schema comparison. For the Production case, offer the 14-day trial.
5. **If open source:** take GitHub Sponsors (no fee from personal accounts) and add an optional tip IAP, as CotEditor does with $4.99 and $19.99 tips. Make "Buy on the Mac App Store" the main call to action in the README, as Maccy does ("sold on the App Store to support the development").
6. **Consulting funnel:** add a "CloudKit help from BrightDigit" link in the About or Help menu **[unverified: check guideline 3.1.3(e) wording on outside services before adding]**.

### 1.6 Time and usage limits (follow-up, §6)

**Recommendation: don't add session timers, launch caps or post-trial nag screens to the free tier.** Keep the one-connection cap as the only permanent limit, and use time only for the 14-day Pro trial.

- **App Review risk.** A forum report shows a desktop app rejected under 4.2 because it "requires an in-app purchase after 1 week to continue use". A usage-capped free app sits close to that line.
- **Data safety.** A session timer that ends mid-way through a staged edit or a Production commit works against Mistico's main promise of safe edits.
- **Easy to bypass.** In an open or FSL codebase, a time or launch gate is one `if` statement plus a counter in `UserDefaults`. Users can also get around one without the source, by relaunching or resetting preferences.
- **No benefit when combined with the connection cap.** A free tier that is both narrow and short is really just a trial, with the downsides of both approaches.

### 1.7 Channels and business licences (follow-up, §7–§9)

- **Phase 1 (launch): Mac App Store only.**
  - The Personal tier is the Pro in-app purchase.
  - The App Store can't sell seats, invoices or commercial licences.
- **Phase 2, only if companies ask for it: a direct Developer ID build.** It would be:
  - notarized and updated with Sparkle;
  - sold through Paddle Billing (5% + 50¢ per sale, Paddle acts as merchant of record);
  - activated by a licence server: Keygen, or a small server of BrightDigit's own.
- **Proposed direct tiers.** They follow the Proxyman and TablePlus pattern: one year of updates, then keep the last version forever.

  | Tier | Seats | Price per seat |
  |---|---|---|
  | Personal | 1 | Same as the App Store price |
  | Business | 1, invoiceable, commercial use | About $59–$79 |
  | Team | 5 or more, with a licence manager | About 20% off the Business price |

  Optional renewal at about 55–60% of the seat price.
- **Keep the two channels separate.** A key bought on Paddle never unlocks the App Store build. Guideline 3.1.1 bans licence keys, and the 3.1.3(b) exception needs IAP parity and an account system. 3.1.3(c) Enterprise Services covers only apps "only sold directly… to organizations", so it doesn't cover a consumer IAP app (§8.4.3).
- **Apple's business channels don't help a freemium app yet.**
  - Apple Business volume purchasing can't buy or assign in-app purchases.
  - The volume discount is education-only (50% off for 20+ copies).
  - Custom Apps are labelled "iOS only" in App Store Connect help.
  - Revisit WWDC26's seat-based subscriptions, which support volume purchasing through Apple Business, if they come to macOS (§8.4).
- **Setapp: not now.** It needs a separate fully featured build with a different bundle ID. It pays from a usage-weighted pool, and it suits broad-appeal utilities better than a niche CloudKit tool.

---

## 2. Comparables

"Gate" says what the free or trial tier limits. **Bold** marks a gate on connections, tabs, windows or rules: the close analogues to Mistico's one-connection cap.

| App | Price | Model | Free / trial limits (gate) | Mac App Store | Source |
|---|---|---|---|---|---|
| **TablePlus** | Basic $99 (1 device); Standard $129 (2 devices); Team $79/seat (min 3). Renewal $59. MAS: free + IAP subscription €4.49/mo, €42.99/yr (Finland) **[search-only]** | One-time, 1 year of updates; keep using after expiry | **2 open tabs, 2 open windows, 2 advanced filters** at a time. "Can change… without any notifications." Official docs list no connection cap. A 2-connection cap appears only in a third-party review **[unverified]** | Yes (free + IAP) | Closed |
| **Proxyman** | Standard $89 (1 seat); Personal $99 (2 seats); Team $99/seat/yr (min 5) or $12/seat/mo; renewal $49 | One-time, 1 year of updates; optional team subscription | Trial: **1 debugging-tools rule**. Breakpoint, Map Local/Remote, Scripting, Diff and more are disabled | Main Mac app not found on MAS **[search-only]**; on Setapp | Closed |
| **Postico 2** | Personal $69 (3 devices); Commercial $99/device; Team $799 (10 devices); Student $29. MAS ~$59.99 **[search-only]** | One-time, perpetual; discounted upgrades on direct licences only | Direct: free evaluation, no time limit, "some features are disabled" (specifics not published). MAS: "No trial version", "No Upgrade Pricing" | Yes (paid up front) | Closed |
| **Core Data Lab** | $19.99 (US MAS) | One-time paid app | None in the MAS listing. One reviewer mentions a trial on the developer's site **[unverified]** | Yes | Closed |
| **RapidAPI for Mac (Paw)** | Free; paid team plans (prices not shown) | Free + subscriptions or licences | "Free for personal and professional use" | Page mentions MAS **[unverified]** | Closed |
| **Tower** | Basic $69, Pro $129, Enterprise $149 per user per year | Subscription | 30-day full trial; no free tier "by design" | Not checked **[unverified]** | Closed |
| **Fork** | $59.99 | One-time; 1 user, up to 3 machines | Free evaluation (terms not stated) | Direct download only (per site) | Closed |
| **Kaleidoscope 4** | $14/mo, or $8/mo billed yearly (March 2023 announcement) | Subscription (moved from paid upgrades in v4) | Trial (length not checked) | Reportedly not on MAS **[search-only]** | Closed |
| **RocketSim** | $9.99/mo, $49.99/yr (US) **[search-only]** | MAS subscription | Free tier exists **[unverified]** | Yes | Closed |
| **Rectangle / Rectangle Pro** | Pro price not visible on page | Open-source free app + closed paid "Pro" | Pro: 10-day trial | Pro is a direct DMG | Rectangle open (licence listed as "Other" by GitHub API); Pro closed |
| **Maccy** | $9.99 MAS; free from GitHub and Homebrew | Pay on MAS for convenience and to support development | None; same app | Yes (paid) | **MIT** |
| **CotEditor** | Free; optional tip IAPs $4.99 / $19.99 | Free + tips | None. "All features… are available for free" | Yes (free) | **Apache-2.0** (images CC BY-NC-ND) |
| **Sequel Ace** | Free | Donations (Open Collective, GitHub Sponsors) | None | Yes (free) | **MIT** (fork of Sequel Pro) |
| **NetNewsWire** | Free | Donations | None | Mac: direct download; iOS on App Store | **MIT** |
| **CodeEdit** | Free | Donations | None | Not checked **[unverified]** | **MIT** |
| **IINA** | Free | Donations | None | Not checked **[unverified]** | **GPL-3.0** |
| **Ice** (menu bar) | Free | Donations | None | Not checked **[unverified]** | **GPL-3.0** |
| **Ice Cubes** (Mastodon, iOS/Mac) | Free | Tips in app + GitHub Sponsors | None | Yes | **AGPL-3.0** |
| **Aseprite** | $19.99 minimum for official binaries (1.x) | Source-available paid binary | Compile it yourself for personal use (commercial asset creation allowed); no redistribution of builds | Not on MAS (Steam/direct) **[unverified]** | **Custom EULA**, GPLv2 until August 2016 |

**SF Symbols-style utilities:** not researched in depth, so no figures are given.

**Who gates on connections, tabs or rules?**
- TablePlus gates on tabs, windows and filters, and does not officially gate connections.
- Proxyman gates on the number of debugging rules.
- I found no comparable that officially gates on the number of saved connections. Mistico's cap is a cleaner version of the same idea: usage-shaped limits that a casual user never hits but a professional hits on the first day.
- Postico gates by disabling features without publishing which ones. That is the least transparent option and should not be copied.

**Takeaways**
1. Database and API clients that sell direct use perpetual licences with one year of updates (Proxyman, TablePlus). That is their workaround for paid upgrades, and **it is not available on the Mac App Store**.
2. When these vendors go to the App Store, they change model. TablePlus moved to IAP subscriptions. Postico went paid up front, with no trial and no upgrade pricing.
3. Most open-source Mac apps make little direct revenue (donations or tips). Maccy, a paid build on the Mac App Store, is the main example of open source plus App Store sales.

---

## 3. Open-source licensing options

### 3.1 Background facts

- **The FSF's view: GPL and App Store terms conflict.** In 2010 the FSF said Apple's distribution of GNU Go violated the GPL: "Apple imposes numerous legal restrictions on use and distribution of GNU Go," and they "cannot take advantage of the license's permissions while turning a blind eye to the conditions." Apple removed the app rather than change its terms.
- **The VLC case.** Apple pulled VLC for iOS on 7 January 2011, after VLC contributor Rémi Denis-Courmont filed a copyright complaint in October 2010 arguing that the App Store's terms conflict with the GPL. The port was made by a third party, Applidium. Any one copyright holder could block it, and the port's maker could not override them.
- **The copyright holder can still ship.** The GPL constrains people who receive the code, not its owner. If BrightDigit owns all of the copyright, it can publish the source under GPL and also ship the App Store binary under Apple's EULA. Signal (AGPL-3.0) and Ice Cubes (AGPL-3.0) both ship AGPL apps on the App Store. **[unverified: the legal reasoning is the standard dual-licensing argument, not legal advice.]**
- **Hence CLAs.** Once outside contributions arrive, BrightDigit needs the right to ship them under non-GPL terms. Signal's CLA grants a broad, sublicensable licence but says Signal "will make Your Contributions available under an OSI-approved open source license." A Mistico CLA should **explicitly** allow proprietary and App Store distribution.

### 3.2 Options compared

| Option | What it permits | Effect on forks that strip the paywall | Pros | Cons |
|---|---|---|---|---|
| **Closed source** (status quo) | Nothing | No source to fork | Simplest. No CLA. | Loses the trust argument for a credentials-handling tool. No community contributions. |
| **MIT / Apache-2.0** (as MistKit) | Anything, including selling it | **Legal**, even on the Mac App Store under another name. Only trademark law protects the name and icon. | Maximum goodwill; OSI-approved. Maccy and CotEditor show it can coexist with App Store sales and tips. | A copycat App Store listing is a real risk. Revenue depends on people choosing to pay for convenience. |
| **GPL-3.0 / AGPL-3.0 + CLA** | Use and modify; redistribution must include source under the same licence | **Legal outside the App Store** (GitHub builds, Homebrew). Third-party App Store forks conflict with GPL, per the FSF and the VLC case, so BrightDigit could have them removed. | OSI-approved, so "open source" is literally true. Discourages proprietary forks. The owner can still ship on the MAS. | Free, paywall-free builds will circulate (as with IINA and Ice). Needs a CLA. Some companies avoid GPL code. |
| **FSL-1.1-MIT / -ALv2** (Sentry's "Fair Source") | Any **Permitted Purpose**, meaning anything except a **Competing Use**: "making the Software available to others in a commercial product or service" that substitutes for it. Becomes MIT or Apache **two years** after each release. | A **commercial** paywall-stripped fork is prohibited. A personal build with the paywall removed is allowed. A *free* public fork's status is unclear, since the definition targets "commercial" offerings **[unverified]**. Two-year-old versions are fully forkable. | Source visible for trust and audit. Clear, short, standard text. Eventually becomes real open source. | Not OSI open source, so some people will object to calling it "open source". Version-by-version MIT conversion lets anyone resell an old build. |
| **BSL 1.1** (MariaDB) | Copying, modification and **non-production** use, plus any "Additional Use Grant". Converts to a GPL-compatible "Change License" by the 4th anniversary at the latest. | Production use without the grant needs a commercial licence. A local developer tool blurs "production", so it needs a carefully written Additional Use Grant. | Well-known; flexible. | The production/non-production split suits servers, not desktop clients. More drafting work. |
| **PolyForm Shield** | Any use except competing with the licensor's line of business (noncompete) | Competing forks are prohibited. Personal use is fine. | Plain-language, standardised family. | Not OSI. I could not fetch the canonical text (404). The noncompete wording came from search snippets **[search-only]**. |
| **PolyForm Noncommercial** | Non-commercial use only | Commercial users can't use any build | Strong protection | **Poor fit:** most CloudKit developers use it commercially, so it would block the core audience from even the free source. |
| **Elastic License 2.0** | Broad use, except (1) hosting as a managed service and (2) "You may not move, change, disable, or circumvent the license key functionality" | **Most direct ban on stripping the paywall.** | Speaks exactly to the paywall concern. | Not OSI. Built for server software. Seen as hostile by parts of the OSS community. |
| **Source-available custom EULA** (Aseprite) | Read, compile for personal use; no redistribution | Redistributing builds is prohibited; personal stripping is allowed | Proven model: the minimum $19.99 for convenient binaries | Bespoke licence; the backlash Aseprite saw when leaving GPL **[unverified]**. |

**Recommendation:** FSL-1.1-MIT, with a CLA and trademark policy (see §1.4). If the owner wants a literal "open source" label, use GPLv3 plus a CLA and accept free GitHub builds as marketing.

**Any open licence needs these in place:**
- No secrets in the repo. Keep IAP product IDs public, as that's harmless, and never embed private keys.
- A `TRADEMARKS.md` that bars forks from using the name and icon.
- App Store receipt validation that degrades gracefully in self-built copies **[unverified: implementation detail]**.

---

## 4. App Store mechanics and rules

### 4.1 Non-consumable IAP vs subscription

- **3.1.1:** "If you want to unlock features or functionality within your app… you must use in-app purchase. Apps may not use their own mechanisms to unlock content or functionality, such as license keys…" So the App Store build can't accept license keys bought elsewhere (see §4.6 for the multiplatform nuance).
- **3.1.2(a):** subscriptions "must provide ongoing value" and last at least seven days. Mistico has no server cost. A subscription is still allowed, but its "ongoing value" would have to come from continuing updates. **[unverified: how strictly App Review applies "ongoing value" to developer tools]**
- **Revenue share:** under the Small Business Program, 85% from the first sale for both IAP types. Outside it, subscriptions earn 70% in year one and 85% after a subscriber has a year of paid service.

### 4.2 No paid-upgrade pricing, and the workarounds

- Postico's App Store FAQ states it plainly: "No Upgrade Pricing is available". Its direct sales do offer discounted upgrades.
- **Workarounds:**
  1. **New app plus App Bundle with "Complete My Bundle"** (Kaleidoscope, Panic). The upgrade price varies with what each customer paid. Bundles can't be edited after creation. Complete My Bundle covers only people who bought the standalone app, not people who bought the bundle (Jeff Johnson, 2024) **[search-only]**.
  2. **New app SKU** (1Password 7): customers have to find and download the new app.
  3. **A versioned non-consumable IAP** inside the same app (for example "Pro 2", for new features only). Existing Pro buyers keep what they paid for. **[unverified: no fetched source describes this; it is common practice]**
  4. **Move to a subscription,** as Kaleidoscope 4 did in 2023 at $14/mo or $8/mo billed yearly, with existing owners getting the first year at half price.

### 4.3 Free trials

- **Subscriptions:** introductory offers can be a free trial, pay-as-you-go, or pay up front, with one per subscription group per customer. RevenueCat's 2025 report says trials of 17–32 days convert best (45.7% median), and its 2026 report gives 42.5% **[search-only]**.
- **Non-consumables:** guideline 3.1.1 allows "a free time-based trial period… by setting up a Non-Consumable IAP item at Price Tier 0" named "XX-day Trial". Before the trial starts, the app must state the trial's duration, what stops working, and the price.
- **Offer codes:** since October 2025, offer codes work for consumables, non-consumables and non-renewing subscriptions, not just auto-renewables. Limits: up to 1 million codes per quarter, one redemption per customer per offer, and expiry after at most six months. Creating legacy IAP promo codes ended on 26 March 2026 **[search-only: 9to5Mac and MacRumors summaries]**. One forum thread reports redemption failures for non-consumable codes **[unverified]**.

### 4.4 Small Business Program

- **15% commission** on paid apps and IAP for developers with at most $1M in proceeds in the prior calendar year, and new developers qualify too.
- If proceeds pass $1M during the year, the standard rate applies to sales after that.
- Associated developer accounts count toward the total.

### 4.5 Is a one-connection free tier allowed?

- Yes. Guideline 3.1.1 explicitly lists "unlocking a full version" as a use for IAP, and a usage cap is just a partial unlock.
- TablePlus ships a free Mac App Store app with IAP and a capped free tier **[search-only for its MAS IAP details]**.
- **The rules that do apply:**
  - **2.3.2:** the description, screenshots and previews must "clearly indicate whether any featured items… require additional purchases."
  - **2.3.1(a):** no misleading marketing.
  - **4.2 Minimum Functionality:** the free tier must be a real app. One working connection with browse, query and edit easily qualifies **[unverified: App Review discretion]**.
- I found **no guideline aimed at paywalls in developer tools.** The guidelines treat developer tools like any other app.

### 4.6 Selling outside the Mac App Store as well

- **Merchants of record:**
  - Paddle charges **5% + 50¢** per transaction and handles tax and VAT, fraud and chargebacks.
  - Lemon Squeezy also lists **5% + 50¢**, but its pricing page now says it "will shut down on March 31, 2027" and takes no new sign-ups (it moved to Stripe Managed Payments). **Don't start on Lemon Squeezy.**
  - RevenueCat's Arborist write-up uses Stripe Managed Payments as merchant of record at "a few extra percent" per sale.
- **Benefits of a direct build:**
  - Real trials and discounted upgrades (Postico's direct build has both; its App Store build has neither).
  - Team and volume licences.
  - Features the sandbox blocks (Postico's App Store build omits pre-connect shell scripts because they need a privileged helper).
  - A 2018 survey of 814 developers found 59% earning more outside the Mac App Store **[search-only]**.
- **Costs of a direct build:**
  - Two builds to sign, notarize and update (Sparkle for the direct build).
  - A licence-key system.
  - Support for two purchase paths.
  - Guideline 3.1.3 forbids pointing App Store users to other purchase methods inside the app, except on the **US storefront** and as 3.1.1(a) and 3.1.3(a) allow.
- **Cross-entitlement:** 3.1.3(b) lets apps "allow users to access… features they have acquired… on other platforms or your web site… provided those items are also available as in-app purchases within the app." In principle, a direct-sale licence tied to an account could unlock the App Store build. How that fits with 3.1.1's ban on license keys is **[unverified]**, so ask App Review first.
- **Recommendation:** launch on the Mac App Store only. Add a direct-sale build (Paddle) later, only if team-licence demand appears.

---

## 5. Other revenue

- **GitHub Sponsors:** GitHub charges no fee on sponsorships from personal accounts, and up to 6% on sponsorships from organizations. Ice Cubes, Sequel Ace and CotEditor all use Sponsors. Expect it to cover tips, not a salary. Sequel Ace and CotEditor are entirely free, so they show only that free Mac apps attract sponsorship, not how much **[unverified]**.
- **Team and volume licences:**
  - The direct-sale market has team pricing: TablePlus $79/seat (min 3), Proxyman $99/seat/yr (min 5), Postico Team $799 for 10 devices.
  - The Mac App Store has no per-seat team SKU.
  - Apple Business Manager (formerly VPP) supports volume app purchases but **not in-app purchases**. Apple confirms this (§8.4.1), so a freemium IAP app can't be bought in bulk by a company. That is an argument for a later direct "Team" licence (§8.4.4).
- **Consulting lead generation:**
  - Mistico plus MistKit (MIT, 269 GitHub stars at time of check) shows real CloudKit Web Services expertise.
  - A low-key "Need CloudKit help?" link in the Help menu and README, plus case studies on the site, turns users into consulting leads.
  - Probably worth more per user than the Pro unlock in a niche this size **[unverified: no data]**.
- **Setapp:** Proxyman and TablePlus are both on Setapp. For details, see §9.

---

## 6. Time and usage limits as a free-tier gate

### 6.1 Who uses which gate

| App | Gate | Detail | Source quality |
|---|---|---|---|
| **Charles Proxy** | Time trial, then **30 minutes per session** plus a start-up delay or splash | Official page: "You may try Charles for 30 days before purchasing a license". $50 per user, $40 each for 5+, $30 each for 10+, $400 site licence. Third-party guides describe the 30-minute session limit and a splash of about 10 seconds at launch, repeating about every 5 seconds afterwards. | Price and trial fetched. Session limit and delay **[search-only]**. |
| **Sublime Text** | Unlimited evaluation with a **periodic nag** dialog | Users describe a popup that "can be dismissed". Staff say "we don't show the nag popup for customers". Some users complain about the nag and ask for a non-commercial build without it. | **[search-only]** (Sublime forum) |
| **Proxyman** | **Feature and rule cap** (1 debugging rule), not time | Free with no time limit, but Breakpoint, Map Local, Scripting and more are disabled. Setapp listing: "Free for 7 days" (a Setapp trial). | Fetched |
| **Tower** | **30-day full trial**, no free tier "by design" | Tower prefers a full trial to a limited free plan. | Fetched |
| **Kaleidoscope** | **7-day full trial**, then subscription | | Fetched |
| **Rectangle Pro** | **10-day trial** | | Fetched |
| **Postico 2 (direct)** | Unlimited evaluation, some features disabled | The App Store build has "No trial version available". | Fetched |
| **TablePlus** | **Concurrency caps**: 2 tabs, 2 windows, 2 filters | No time limit | Fetched |
| **Astropad Workbench** (not a developer tool) | **30 minutes of remote access per day** | The upgrade prompt appears when the daily minutes run out. | **[search-only]** |

- **Launch caps:** I found **no** Mac developer tool that limits launches per day.
- **The pattern:** developer tools use full-featured time trials (Tower, Kaleidoscope, Charles, Rectangle Pro) or feature and concurrency caps (Proxyman, TablePlus). Only Charles stacks a per-session time limit on top, and it sells direct, not through the Mac App Store.
- **User reaction:** evidence is anecdotal. The Sublime forum threads show recurring complaints about nags, and Charles's 30-minute restarts are commonly described as a workaround users put up with **[search-only]**. I found no conversion data that compares gate types for developer tools.

### 6.2 What the Mac App Store allows

- **Time-based trials are allowed through IAP only.** Guideline 3.1.1 says non-subscription apps "may offer a free time-based trial period before presenting a full unlock option by setting up a Non-Consumable IAP item at Price Tier 0", named "XX-day Trial". The app must state the trial's duration, what stops working, and the price.
  - In a 2026 forum thread, Apple DTS called "free app download with functionality gated by a free and paid non-consumable IAP purchase" the current approach, and that app was approved.
- **Older wording no longer in the guidelines.** Older guidelines said apps that are "demo", "trial", or "test" versions will be rejected (former 2.9). That wording comes from a forum quote, and the current guidelines express the trial path through 3.1.1 instead **[search-only]**.
- **4.2 Minimum Functionality is the real risk.** A desktop app was rejected under 4.2 because "the app requires an in-app purchase after 1 week to continue use". The thread doesn't report how it was resolved.
  - Michael Tsai (2023) collects a similar case. An app was rejected because it "needed some free functionality", even though no guideline says so.
  - Rob Jonson reports that Apple has accepted apps with no functionality after the trial.
  - **Conclusion: enforcement is inconsistent.** A permanent free tier, as Mistico has, is the safe position.
- **Other reported rejections:**
  - A trial shorter than **3 days** **[search-only, single report]**.
  - A trial whose in-app wording didn't match its App Store Connect setup **[search-only]**.
  - A 2.3 metadata rejection over how a trial was described in the listing **[search-only]**.
- **Session timers and launch caps:** no guideline covers them directly. A usage-capped free app falls under 4.2 and under 2.3.2's rule that listings must disclose paid features **[unverified: no rejection report found either way]**.

### 6.3 How each gate interacts with the one-connection cap

| Gate | Combined with the 1-connection cap | Verdict |
|---|---|---|
| **1-connection cap only** (current) | A permanent, useful free tier, clear upgrade moments, and the lowest App Review risk | **Keep** |
| **+ 14-day Pro trial ($0 IAP)** | The free tier stays permanent. Pro features (more connections, Production commits, schema comparison) can be tried for 14 days. | **Add** |
| + Session timer (e.g. 30 minutes) | The free tier becomes narrow and short. A timer can interrupt a staged edit or commit. Higher 4.2 risk. | Reject |
| + Launches per day | Developers open and close tools often, so the cap would bite on normal use. No developer-tool precedent found. | Reject |
| Trial, then nag (instead of the cap) | Replaces the owner's decision. On the App Store a nag needs IAP-trial wording, and the 4.2 risk applies if nothing works after the trial. | Reject on the App Store. A direct build could use it, but there's no need. |

### 6.4 How easy each gate is to bypass

All of these gates are client-side checks. With the source available (FSL or GPL), **every** gate is removed by editing one condition. Licence text is the only real barrier: FSL bans *commercial competing* forks, and Elastic License 2.0 bans circumventing licence-key functionality.

| Gate | Bypass without the source | Bypass with the source |
|---|---|---|
| Connection cap | Hard. The user would need to edit the app's saved-connections store **[unverified: depends on the storage format]**. | Trivial (one constant) |
| Session timer | Trivial: relaunch | Trivial |
| Launch count | Easy: `defaults delete` or a reinstall resets a `UserDefaults` counter. It can be hardened with the Keychain or receipt data **[unverified]**. | Trivial |
| Date-based trial | Store the purchase date from the App Store transaction, not the local clock. That's robust in the App Store build. | Trivial |
| Pro unlock (IAP) | App Store receipt or transaction verification | Trivial |

So no gate gives technical protection in an open codebase. Pick the gate for user experience and App Review safety. The connection cap wins on both.

---

## 7. Direct sales through Paddle

### 7.1 Paddle as merchant of record

- **Fees:** Paddle charges **5% + 50¢ per checkout transaction**, with no monthly fee, and custom pricing for products under $10. It is the merchant of record, so it collects and files sales tax and VAT and handles fraud, chargebacks and buyer support.
- **Comparison:** on a $39.99 sale, Paddle keeps about $2.50 (6%), versus $6.00 (15%) under Apple's Small Business Program **[unverified: my arithmetic, before payment-method surcharges]**.
- **Lemon Squeezy** charges the same 5% + 50¢ but is shutting down on 31 March 2027 (§4.6).

### 7.2 Licence keys and activation

- **Paddle Classic vs Paddle Billing:**
  - Paddle Classic's help page covers trials and licensing, but it is "only applicable to Paddle Classic". It delivered licence codes by list or webhook fulfilment, and Paddle said "We don't currently allow 3rd party licensing to be used in conjunction with our own SDK."
  - Eternal Storms (ScreenFloat and Yoink, 2024): "Paddle Classic did have direct support for creating and/or handling license keys, whereas Paddle Billing does not." **New Paddle accounts get Billing**, so licensing has to be built or bought **[unverified: whether Classic still accepts new sellers]**.
- **Build your own (the Eternal Storms model):**
  - A small backend (his is in PHP) that reacts to Paddle webhooks (`transaction.complete`, refunds).
  - Cryptographically signed licence files.
  - Limits on activations and resets.
  - Licence delivery through a URL-scheme link.
  - His estimate: hours of work, "But I sleep so much better at night." He sells on the Mac App Store and directly at the same time.
- **Keygen:**
  - Licensing API with a free Dev tier of up to 100 active licensed users (ALUs) and 10 releases.
  - Paid tiers are priced by ALU; prices weren't visible.
  - **Keygen CE** is free and self-hosted. Offline licences are supported.
  - Its Paddle example integration uses Classic-era webhooks, so it needs updating for Billing **[search-only]**.
  - Keygen is itself Fair Source **[search-only]**.
- **DevMate successors:**
  - MacPaw's DevMate (licensing, updates and crash reports in one SDK) announced end of life in August 2019, and its site now says it closes to external developers on 1 September 2025 **[search-only: dates conflict]**.
  - In 2019, Christian Tietze found no drop-in replacement.
  - Licensing services named in search results include Keygen, Keymint, Keyforge, LicenseSpring and Cryptlex. Cryptlex has a Paddle Billing integration **[search-only]**.
- **For Mistico:** a signed offline licence file (Ed25519), plus a small webhook server or Keygen CE.
  - It suits the audience, since developers dislike phone-home checks.
  - It avoids lock-in to Paddle.
  - It is no less secure in an open codebase, where nothing is truly secure anyway **[unverified: design judgment]**.

### 7.3 Running both channels: Apple's rules

- **The App Store build must unlock through IAP.** Guideline 3.1.1: "Apps may not use their own mechanisms to unlock content or functionality, such as license keys". So the App Store build must not accept Paddle keys.
- **The 3.1.3(b) exception.** Multiplatform services may let users access features "acquired… on other platforms or your web site… provided those items are also available as in-app purchases within the app." That suggests a sign-in-based entitlement could work, but it needs an account system. Whether App Review accepts it for a Mac-only app sold on two Mac channels is **[unverified]**.
- **In-app links to the website:** 3.1.3 bars encouraging other purchase methods inside the app, "except for apps on the United States storefront". Communication outside the app, such as the website or email, is always allowed.
- **Practice:** Postico, ScreenFloat and PopClip all ship separate App Store and direct builds, each with its own licensing. PopClip has "no difference at all in functionality between the three editions" (standalone, App Store and Setapp) **[search-only]**.
- **Recommendation:** two builds, two entitlement systems, no cross-unlocking. One codebase, with an `#if APPSTORE` flag around StoreKit vs licence-file code.

### 7.4 Sparkle (updates for the direct build)

- Sparkle is MIT-licensed.
- It supports EdDSA update signatures alongside Apple code signing, works with sandboxed apps, generates delta updates, and requires macOS 12 or later.
- App Store builds update through the App Store, so Sparkle belongs in the direct build only. Postico's comparison makes the same split: direct "Automatic Updates via Sparkle" vs App Store "Automatic Updates via Mac App Store".
- Postico's direct build also offers development builds, which the App Store can't.

### 7.5 Notarization

- Apple: "Beginning in macOS 10.15, all software built after June 1, 2019, and distributed with Developer ID must be notarized." App Store software is exempt, because App Review "already includes equivalent security checks."
- Requirements:
  - a Developer ID certificate;
  - the **Hardened Runtime**;
  - a secure timestamp;
  - no `get-task-allow` entitlement.
- Submission is through Xcode's Organizer or `notarytool`; `altool` has been rejected since 1 November 2023. The ticket is stapled to the app, DMG or package.
- **Practical cost:** a second signing and distribution pipeline, a DMG, an appcast for Sparkle, and CI secrets for Developer ID and notarytool. That's a few days of setup, then routine work **[unverified: estimate]**.

### 7.6 Direct sales vs App Store only

| | App Store only | App Store + Paddle direct |
|---|---|---|
| Fees | 15% (Small Business Program) | Paddle 5% + 50¢ on direct sales |
| Trials | $0 IAP trial | Any trial model (Postico has an unlimited evaluation) |
| Upgrades | No paid upgrades (§4.2) | Discounted upgrades and renewals (Proxyman, TablePlus) |
| Business | No seats, invoices or commercial licences. Apple Business volume purchasing doesn't support IAP (§8.4.1) | Seats, invoices, wire transfer, licence manager |
| Work | One build | Two builds, licence server, Sparkle, notarization, support for two purchase paths |
| Discovery | App Store search and trust | Website only |

**Verdict:** start on the App Store only. Add the direct channel when Business and Team demand is real, for example three or more companies asking for invoices or seats **[unverified threshold]**.

---

## 8. Business and team licences

### 8.1 Proxyman in detail

All figures are from proxyman.com/pricing, fetched 2026-11-24, during a Black Friday promotion (30% off with code BF2026).

| Tier | Price | Billing | Seats | Updates |
|---|---|---|---|---|
| Trial / Free | $0 | | 1 | Limited: 1 debugging rule; Breakpoint, Map Local/Remote, Scripting, Diff, Network Conditions disabled; "No credit card required" |
| Standard | **$89** | One-time ("Not a subscription, no auto-renewal") | 1 Mac, Windows or Linux device | 1 year, then "continue to use the last version you have with all PRO features" |
| Personal | **$99** (shown struck through from $178) | One-time | 2 seats + 2 mobile seats | Same as Standard |
| Team (perpetual) | **$99 per seat** | One-time, with "Optional renewal: $79 per seat" | Minimum 5 | 1 year. Adds License Manager, priority private support, invoice and wire transfer, custom licences, bulk discounts |
| Team Subscription | **$12 per seat per month**, billed yearly | Subscription | Minimum 5 | Always latest. Adds cloud features (Sharing Logs Online, Team Workspaces, 10 GB storage). SSO "coming soon" |
| Enterprise | Contact sales | "custom license, enterprise plan, or volume pricing" | | |
| Education | 50% off by email | | | |
| Bundles | PRO $138, Lifetime $183, Ultimate $242 | One-time | 2 seats per app | Includes TinyShield, TCP Viewer, Device MCP |

- **Renewals and add-ons:**
  - Renewal $49 for individuals, $79 per seat for Team.
  - Extra seats $89, or $12 per seat per month on the subscription.
  - Team perpetual can convert to the subscription at $10 per seat per month.
- **Activation:**
  - Licence key by email.
  - Entered in the app, with `proxyman-cli activate <key>`, or with `proxyman://activate?key=`.
  - "1 Mac device per seat".
  - Seats are moved with "Revoke this Device…" or the License Manager.
- **Payment processor:**
  - The pricing page says "Secure payment via Stripe".
  - A Proxyman docs snippet tells past buyers to contact **Paddle** with VAT details, and an older reseller FAQ mentions Stripe. The processor has changed over time, or differs by product **[search-only]**.
- **Channels:**
  - The Mac app sells direct and through **Setapp**: "From $14.99/month", via the Setapp membership, "Free for 7 days".
  - The **Mac App Store** has no main Proxyman Mac app. The developer's App Store page lists only the iOS app and an unrelated Mac utility **[search-only]**.
  - Mobile apps are on the App Store and Google Play and "work independently from the macOS version".
  - How Setapp users relate to direct licences isn't documented **[unverified]**.
- **Takeaway:** Proxyman runs four channels without the Mac App Store:
  1. perpetual licences with a fallback to the last version;
  2. a Team perpetual tier and a Team subscription for companies that want cloud features or predictable billing;
  3. Setapp for reach;
  4. App Store distribution for the mobile companion app only.

  Its paid-upgrade story relies on direct sales.

### 8.2 Comparison

| App | Individual | Business / commercial | Team | Model and update policy | Channel |
|---|---|---|---|---|---|
| **Proxyman** | $89 (1 seat), $99 (2 seats) | (Standard covers commercial use) | $99 per seat (min 5) + $79 renewal, or $12 per seat per month | Perpetual with 1 year of updates, then the last version forever; or subscription | Direct (Stripe/Paddle), Setapp; not the Mac App Store |
| **TablePlus** | Basic $99 (1 device), Standard $129 (2 devices) | (Same) | $79 per seat (min 3), License Manager, resale allowed, invoice and wire transfer | Perpetual with 1 year of updates, renewal $59 | Direct, Setapp, Mac App Store (IAP subscription €4.49/mo, €42.99/yr **[search-only]**) |
| **Tower** | Basic $69 per year, Pro $129 per year | Enterprise $149 per user per year (SSO, invoicing, wire transfer) | 10% off at 10+ seats | Subscription; access ends when the paid period ends | Direct |
| **Kaleidoscope** | $8/mo billed yearly (1 user, 3 devices) | | Team $10 per user per month, billed yearly; volume discount for 5+ | Subscription; perpetual options mentioned but not priced. K2 and K3 licences remain valid | Direct |
| **Postico 2** | Personal $69 (1 user, 3 devices, "not for resale") | **Commercial $99 per device**, transferable within the organisation | Team $799 for up to 10 devices (about $80 per device) | Perpetual; discounted upgrades on direct licences only | Direct + Mac App Store (no trial, no upgrade pricing) |
| **Charles** | $50 per user | | $40 each (5+), $30 each (10+), $400 site, $700 multi-site | Perpetual | Direct |

**Patterns**
1. **Personal vs commercial pricing.** Only Postico separates them explicitly: $69 vs $99, with a cheaper personal tier that can't be resold. Everyone else prices per seat whatever the use.
2. **Team discounts.** Team tiers save about 20%: TablePlus $79 vs $99, Postico about $80 vs $99, Charles 20–40% by volume. They start at 3–5 seats and add a licence manager, invoices and wire transfer.
3. **Perpetual with 1 year of updates.** This is the dominant direct model (Proxyman, TablePlus). Renewal costs about 55–60% of the seat price: $49 against $89, and $59 against $99.
4. **Subscription teams** (Tower, Kaleidoscope, Proxyman Team Subscription) cost $10–$12 per seat per month.

### 8.3 Proposed Mistico split

| Tier | Channel | Price | Terms |
|---|---|---|---|
| **Free** | Mac App Store | $0 | 1 connection, and so on (§1.1) |
| **Personal (Pro)** | Mac App Store IAP (launch); direct later | $39.99 one-time ($29.99–$49.99 range) | Everything in Pro. App Store: all the buyer's Macs under one Apple Account, no paid upgrades. Direct: up to 3 Macs, 1 year of updates, then the last version forever |
| **Business** | Direct (Paddle) | $59–$79 per seat, one-time | Commercial use and invoice or VAT receipt. 1 year of updates plus the last version forever. Renewal about $35–$45 (55–60%) |
| **Team** | Direct (Paddle) | About 20% off Business; minimum 5 seats | Licence manager to move seats, invoice and wire transfer, priority email support. Optional yearly subscription later, at about $5–$8 per seat per month, if cloud features appear **[unverified: no cloud features planned]** |

- **Caveats:**
  - The App Store can't enforce a personal vs commercial distinction. Companies that buy through the App Store get Personal pricing. That's acceptable, as Postico shows by selling on the App Store at about $59.99.
  - **FSL permits internal use.** A company could build Pro from source for its own use without paying. Business revenue then depends on convenience and goodwill, not enforcement. Elastic License 2.0's licence-key clause would close that gap, at the cost of goodwill (§3.2, §10).
- **Price grounding:**
  - The Business seat sits below Proxyman ($89), TablePlus ($99) and Postico Commercial ($99), because the niche is smaller.
  - The Team discount follows TablePlus and Postico.
  - The renewal ratio follows Proxyman and TablePlus.

### 8.4 Apple's own channels for selling to businesses

#### 8.4.1 Apple Business Manager volume purchasing (formerly VPP; now "Apple Business")

- **In-app purchases can't be bought in volume or assigned to managed devices. This is now confirmed; earlier I had it as [unverified].**
  - Apple's article "How Developers Can Offer In-App Purchase Content to Schools and Businesses" (fetched): "Apple School Manager and Apple Business Manager don't support In-App Purchase."
  - Apple's Apple Business Manager user guide says: "In-app purchases and subscriptions aren't compatible with volume purchasing, managed apps, or Managed Apple Accounts." It suggests developers "may offer a separate full-featured version of their apps (sometimes as a Custom App)" **[search-only: snippet from support.apple.com. The page I fetched was the guide's welcome page.]**
  - Jamf gives the reason: organisations can deploy and reclaim volume licences, so ownership of in-app purchases can't be tracked **[search-only]**.
  - **So for Mistico:** a company can volume-buy the free app and push it with MDM, but it **can't buy or assign the Pro unlock** that way.
- **The volume discount is for education only.** App Store Connect help (fetched):
  - "You can enable a 50% discount for educational institutions that purchase 20 or more copies of your iOS app or Mac app."
  - For businesses, the app is available in Apple Business and Apple School Manager "without a reduced price".
  - Apple's Japanese and Chinese help pages say the education option can only be set before the app is approved **[search-only]**.
- **New in 2026: seat-based subscriptions (WWDC26 session 391, fetched).**
  - Auto-renewable subscriptions that use StoreKit 2 can be sold as group purchases inside the app, or through **volume purchasing in Apple Business and Apple School Manager**.
  - The organisation "assigns seats to their members… through a device management service."
  - Developers can set "up to 5 price bands", for example $19.99, $13.99 and $10.99 per seat.
  - The feature is "on by default for most new and existing subscriptions using StoreKit 2."
  - **It covers subscriptions only, not non-consumables.** The session doesn't mention Mac support or dates **[unverified for macOS]**.
  - This is the first Apple-native way to sell team seats on the App Store. It would require a Team *subscription* for Mistico.

#### 8.4.2 Custom Apps through Apple Business Manager

- **What they are.** Apple's Custom Apps page (fetched) describes "an app you've created for a specific organization."
  - You choose **Private** distribution and enter the buyer's Organization ID.
  - The app goes through App Review, then appears under Custom Apps in Apple Business or Apple School Manager. The organisation deploys it with MDM or redemption codes.
- **Pricing.**
  - Apple's education-and-business article says a custom app can include "unlocked content for an upfront fee". Organisations usually request access through a contact form.
  - **I found no documented per-organisation (custom) pricing.** A developer forum question asking exactly that went unanswered **[search-only]**.
- **Blocking constraints for Mistico:**
  1. App Store Connect help says the private custom-app option "is only available if your app hasn't been approved yet". Mistico's public listing can't become a custom app, so this would need a separate app record.
  2. The same help page labels the option "Available privately as a custom app (**iOS only**)". The Custom Apps page links to Mac deployment docs, so the sources conflict. **Mac custom apps are [unverified] and may be unavailable.**
  3. It means one app submission per customer organisation. That doesn't make sense at a $40–$80 per-seat price point.
- **ManagedApp framework.** Apple's article also suggests delivering licence keys or credentials to managed apps through MDM with the ManagedApp framework. WWDC25 session 203 lists it for **iOS 18.4, iPadOS 18.4 and visionOS 2.4 only**, so it isn't on macOS **[search-only]**.

#### 8.4.3 Guidelines 3.1.3(b) and 3.1.3(c): can Paddle team licences unlock the App Store build?

Quoted from the fetched guidelines:

- **3.1.3(b) Multiplatform Services:** apps "may allow users to access content, subscriptions, or features they have acquired in your app on other platforms or your web site… **provided those items are also available as in-app purchases within the app.**"
- **3.1.3(c) Enterprise Services:** "If your app is **only sold directly by you to organizations or groups** for their employees or students (for example professional databases and classroom management tools), you may allow enterprise users to access previously-purchased content or subscriptions. **Consumer, single user, or family sales must use in-app purchase.**"
- **3.1.1:** apps may not unlock functionality with "license keys".
- **4.3(a):** "Don't create multiple Bundle IDs of the same app… consider submitting a single app and providing the variations using in-app purchase."

My reading **[unverified: interpretation, not legal or App Review advice]**:

1. **3.1.3(c) doesn't cover the main Mistico listing.** That app sells Pro to consumers through IAP, so it isn't "only sold directly by you to organizations". 3.1.3(c) fits only an app sold *exclusively* to organisations.
2. **3.1.3(b) might allow it, with conditions.** A Paddle Team purchase could unlock the main listing if the same entitlement ("Pro") is also sold as IAP, which it is. Two requirements:
   - The unlock must come through **signing in to an account**, not by typing a licence key, which 3.1.1 prohibits.
   - The app can't steer users to the web purchase, except on the US storefront (§4.6).

   That means building an account system Mistico doesn't otherwise need. The Arborist example (§4.6) shows one lightweight approach: an iCloud user ID as the customer ID, with RevenueCat holding the entitlement.
3. **A separate 3.1.3(c) listing.** A free "Mistico for Teams" app that unlocks only through an organisation sign-in would fit 3.1.3(c) as worded. But it risks 4.3(a) duplicate-app rejection, because it is the same app under a second bundle ID.

#### 8.4.4 Options compared

| Option | Companies can volume-buy or assign with MDM? | Business pricing | Effort | Guideline risk | Verdict |
|---|---|---|---|---|---|
| **A. Free app + Pro IAP** (launch plan) | Free app yes; **Pro unlock no** (IAP isn't supported in Apple Business) | None. Employees buy and expense it individually. | None extra | None | Keep for individuals and small teams |
| **B. Separate paid-up-front "Mistico for Teams" listing** (all features unlocked) | **Yes**, at list price; no business discount (education 50% possible) | Fixed list price only, no seat bands | Second listing and bundle ID; no paid upgrades | **4.3(a)** duplicate-app risk. This is Apple's own suggested workaround ("a separate full-featured version"), which helps an appeal. | Only if MDM-managed enterprises ask for it |
| **C. Custom App per organisation** | Yes (Custom Apps section) | Upfront fee; no documented per-organisation price | Separate app record, one submission per organisation | Help page says **iOS only**, so Mac support is uncertain | Don't use |
| **D. Paddle team licences, direct Developer ID build** | No (outside Apple) | Full control: seats, invoices, renewals (§8.3) | Second build, licence server, Sparkle, notarization (§7) | **None.** Outside App Store rules. The xScope precedent: "Volume licenses are one of the main reasons we have a download of xScope on our website." | **Recommended for Phase 2** |
| **D′. Paddle team licences unlocking the App Store build** via 3.1.3(b) | No | Full control | Account system plus entitlement server | Medium. Needs account sign-in rather than keys, and an IAP equivalent. 3.1.3(c) doesn't apply. | Avoid unless App Review confirms it in advance |
| **E. Apple seat-based Team subscription** (WWDC26) | **Yes**, the first Apple-native path | Up to 5 volume price bands | Subscription product; StoreKit 2 | Low | **Watch.** Adopt if macOS is supported and companies want App Store billing |

**Recommendation for Mistico:**
- Launch with **A**.
- When there's business demand, add **D**: a direct Developer ID build sold through Paddle, with Business and Team seats (§8.3). The Mac, unlike iOS, allows this, and it is how xScope, Postico and Proxyman serve companies.
- Keep **E** in view as an Apple-native route for an optional Team subscription.
- Use **B** only if a large MDM-managed customer insists on Apple Business distribution.
- Skip **C** and **D′**.

---

## 9. Setapp as an extra channel

- **How Setapp pays:**
  - Setapp distributes 70% of each member's fee to the developers of the apps that member opened in the billing period.
  - The split is weighted by a **price-tier multiplier** based on the app's price outside Setapp. How much a member uses an app doesn't matter, as long as they open it ("apps used once and apps used daily are treated equally").
  - Setapp also pays a **20% Partner fee** for members the developer refers.
  - Payouts are monthly. Trial usage earns nothing.
  - Single-app listings: Setapp takes "15% on subscription sales and 25% on one-time sales".
- **Requirements:**
  - "Setapp distributes only fully functional apps with an entire range of features."
  - A separate **bundle ID**, with no version number in the name.
  - The Setapp Framework, with your own "licensing and update frameworks" disabled.
  - The Setapp version kept in step with your other versions.
  - Setapp accepts "mature software with an excellent reputation" and runs its own technical review.
- **Conflict with the App Store:** none found. Setapp's FAQ allows "other distribution channels". AppleInsider reports "no exclusivity". PopClip ships standalone, App Store and Setapp editions with the same features **[search-only for the last two]**.
  - The cost is a **third build**: a separate bundle ID and the Setapp SDK.
  - Setapp's framework also shares some data with Setapp, which must be disclosed **[search-only]**.
- **Fit for Mistico: weak at launch.**
  - Setapp members are general Mac power users. A CloudKit client needs an Apple developer with a container, so few members would ever open it, and the pay-per-member-who-opens-it model rewards apps with broad appeal.
  - Proxyman and TablePlus fit because nearly every developer needs HTTP debugging or a SQL client.
  - The Setapp build would also have to ship fully unlocked, which works against the "free tier as funnel" design.
  - **Recommendation:** revisit only if Mistico's audience grows beyond CloudKit specialists, for example with Core Data or SwiftData store browsing **[unverified: no such feature planned]**.

---

## 10. Risks and open questions

1. **What counts as a "connection"?** Connections are currently saved per container **and** environment. A free user then can't save both Development and Production for their one app, so the free tier is really "one environment". That may be too tight for evaluation, or it may be the intended push to Pro. Decide this deliberately. One option: a connection is one container, and switching environment is free, while Production *writes* and schema comparison stay Pro.
2. **The niche is small.** I found no public revenue numbers for a CloudKit or Core Data developer tool. The closest, Core Data Lab, is a $19.99 paid-up-front app with no published sales. Every price figure here is anchored on broader-market comparables **[unverified fit]**.
3. **No upgrade pricing.** A one-time unlock earns nothing from existing users after launch. Plan the "Pro 2" IAP, or a move to subscription, before v2, not after.
4. **Paywall-stripping forks:** under MIT, a copycat on the App Store is possible. Under GPL, free builds will circulate outside the store. FSL prohibits commercial forks only, and versions turn MIT after two years. None of these licences stops a determined user who builds from source for personal use.
5. **CLA friction:** CLAs cut casual contributions. Signal's CLA shows the wording has to explicitly permit proprietary and App Store distribution.
6. **Credential trust:** the app handles server-to-server private keys and web tokens. If the app stays closed source, publish a security and privacy page saying where keys are stored (Keychain?) and that nothing is sent to BrightDigit **[unverified: confirm the implementation]**.
7. **Offer codes for non-consumables are new** (October 2025). One forum report describes redemption failures, so test before relying on them for launch.
8. **Lemon Squeezy is shutting down** (31 March 2027, per its pricing page), so don't build direct sales on it.
9. **Guideline 3.1.2 "ongoing value"** would need an answer if Mistico ever adds a subscription without server-side features.
10. **Unchecked:**
    - Mac App Store availability of Tower, CodeEdit, IINA, Ice and Aseprite.
    - RocketSim's free tier.
    - Rectangle Pro's price and Rectangle's exact licence.
    - The canonical PolyForm Shield text.
    - Guideline 3.1.3(e) wording for linking to consulting services.
    - Proxyman's current payment processor (Stripe or Paddle).
    - How Proxyman's Setapp users map to its licences.
    - Charles's session limit, confirmed from the official site.
    - Keygen's paid-tier prices.
    - Whether WWDC26 seat-based subscriptions support macOS.
    - Whether private Custom Apps are available for Mac.
11. **FSL permits internal use** (§8.3). A company can build Pro from source for its own use, so Business and Team revenue relies on convenience, support and goodwill.
12. **Running two channels** (App Store plus Paddle) roughly doubles release and support work. Add the direct channel only once demand is shown.
13. **4.2 enforcement on trials is inconsistent** (§6.2). Keep the permanent free tier meaningful, so the app never looks like trial-only software.
14. **3.1.3(b) and 3.1.3(c) are open to interpretation** (§8.4.3). Ask App Review before any plan that lets an outside purchase unlock the App Store build.
15. **A separate "Mistico for Teams" listing** risks rejection under guideline 4.3(a) (multiple bundle IDs for the same app). Apple's own Apple Business guidance suggesting "a separate full-featured version" may help an appeal.

---

## 11. Sources

### Apple
- App Store Review Guidelines (3.1.1, 3.1.2, 3.1.3(b), 3.1.3(c), 3.1.3(e), 2.3.2, 4.2, 4.3), fetched: https://developer.apple.com/app-store/review/guidelines/
- Notarizing macOS software before distribution, fetched: https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution.md
- Distributing apps on Apple Business and Apple School Manager (Custom Apps), fetched: https://developer.apple.com/custom-apps/
- App Store Connect Help, app pricing and availability (education discount, "iOS only" custom apps), fetched: https://developer.apple.com/help/app-store-connect/reference/app-pricing-and-availability/
- "How Developers Can Offer In-App Purchase Content to Schools and Businesses", fetched: https://education-corp.apple.com/story/250014827
- Apple Business Manager user guide, fetched (welcome page only) and seen as a search snippet: https://support.apple.com/en-il/guide/apple-business-manager/axme19b23f7f/web
- WWDC26 session 391 (seat-based subscriptions, volume pricing), fetched: https://developer.apple.com/videos/play/wwdc2026/391
- WWDC25 session 203, ManagedApp framework (search results): https://developer.apple.com/videos/play/wwdc2025/203
- Jamf on IAP and volume purchasing (search result): https://support.jamf.com/en/articles/11029581-in-app-purchases-for-volume-purchasing-managed-apps-from-jamf-now
- Developer forum threads (search results):
  - https://developer.apple.com/forums/thread/795611
  - https://developer.apple.com/forums/thread/771865
- Forum threads, fetched:
  - 4.2 rejection of a 1-week trial: https://developer.apple.com/forums/thread/127186
  - $0 IAP trial in 2026: https://developer.apple.com/forums/thread/823270
- Michael Tsai:
  - "App Store Rules Regarding Trials", fetched: https://mjtsai.com/blog/2023/05/09/app-store-rules-regarding-trials
  - "Why In-App Purchases Don't Work for the Enterprise", fetched: https://mjtsai.com/blog/2024/05/09/why-in-app-purchases-dont-work-for-the-enterprise
- Trial-length rejection report (search result): https://dcmpx.remotevs.com/com/hobbyistsoftware/blog/PL/2019/03/secret-mac-app-store-rule-minimum-trial-length

### Follow-up: direct sales, licensing, Setapp, trials
- Proxyman:
  - Pricing (re-fetched for full tier detail): https://proxyman.com/pricing
  - Licence docs, fetched: https://proxyman.com/docs/license
  - Setapp listing, fetched: https://setapp.com/apps/proxyman
  - Reseller FAQ (search result): https://proxyman.com/posts/2022-02-26-FAQ-Reseller
- Kaleidoscope store, fetched: https://cloud.kaleidoscope.app/store
- Charles Proxy:
  - Buy page, fetched: https://www.charlesproxy.com/buy/
  - Session limit (search results): https://rapidseedbox.com/blog/charles-proxy, https://opensource.ncsa.illinois.edu/confluence/x/poTQBw
- Sublime forum (search results):
  - https://forum.sublimetext.com/t/so-whats-stopping-me-from-using-the-evaluation-version-and-never-paying-for-it/31436
  - https://forum.sublimetext.com/t/purchase-nag-screen-in-a-non-commercial-version/72671
- Astropad Workbench (search result): https://support.astropad.com/en/articles/14210780-workbench-free-plan-upgrading-to-pro
- Paddle:
  - Selling a Mac app with trials and licensing (Classic), fetched: https://paddle.com/help/start/intro-to-paddle/selling-a-mac-app-with-trials-and-licensing
  - Own trials and licensing (search result): https://paddle.com/support/can-i-sell-my-desktop-app-using-my-own-trials-and-licensing
- Eternal Storms, "Selling outside of the Mac App Store, Part II", fetched: https://blog.eternalstorms.at/2024/12/18/selling-outside-of-the-mac-app-store-part-ii-lets-meddle-with-paddle/
- Keygen:
  - Pricing, fetched: https://keygen.sh/pricing/
  - Paddle integration (search results): https://keygen.sh/integrate/paddle, https://mintlify.com/cryptlex/third-party-integrations/integrations/paddle
- DevMate end of life (search results):
  - https://christiantietze.de/posts/2019/09/devmate-end-of-life/
  - https://mjtsai.com/blog/2019/08/27/devmate-end-of-life
  - https://devmate.com
- PopClip editions (search result): https://forum.popclip.app/t/standalone-popclip-license-keys-are-now-available-to-buy/1462
- Sparkle, fetched: https://sparkle-project.org/
- Setapp:
  - Developers page, fetched: https://setapp.com/developers
  - Developer FAQ, fetched: https://docs.setapp.com/docs/faq
  - Membership revenue (search results): https://docs.setapp.com/docs/setapp-membership-revenue, https://docs.setapp.com/docs/distributing-revenue
  - AppleInsider on no exclusivity (search result): https://appleinsider.com/articles/22/06/17/how-setapps-app-service-is-building-value-for-developers-and-users
- App Store Small Business Program, fetched: https://developer.apple.com/app-store/small-business-program/
- Auto-renewable subscriptions (introductory, promotional and win-back offers, offer codes, the 85% rule), fetched: https://developer.apple.com/app-store/subscriptions/
- Offer codes for all IAP types (search results):
  - https://developer.apple.com/news/?id=gf6mgrs6
  - https://developer.apple.com/help/app-store-connect/manage-in-app-purchases/create-offer-codes-for-in-app-purchases
  - https://www.macrumors.com/2025/10/29/apple-developer-app-store-updates/
  - https://9to5mac.com/2025/10/29/apple-adds-new-app-store-submission-and-marketing-features-will-phase-out-promo-codes-in-2026/
  - https://developer.apple.com/forums/thread/824524
- App Bundles and Complete My Bundle (search results):
  - https://www.developer.apple.com/help/app-store-connect/create-an-app-record/create-and-submit-app-bundles
  - https://www.panic.com/blog/how-complete-my-bundle-pricing-works/
  - https://mjtsai.com/blog/2024/05/16/problems-with-app-store-bundles
  - https://1password.com/blog/getting-1password-7-ready-for-the-mac-app-store
- VPP and IAP (search results):
  - https://developer.apple.com/forums/thread/709265
  - https://developer.apple.com/custom-apps/

### Comparable apps
- TablePlus pricing, fetched: https://tableplus.com/pricing
- TablePlus free vs paid, fetched: https://tableplus.com/blog/2018/10/tableplus-free-vs-paid.html
- TablePlus App Store listings, fetched or seen in search: https://apps.apple.com/us/app/tableplus/id1465448609?mt=12, https://apps.apple.com/fi/app/app/id1465448609
- Proxyman pricing, fetched: https://proxyman.com/pricing
- Proxyman on Setapp (search result): https://setapp.com/apps/proxyman
- Postico 2, fetched:
  - https://eggerapps.at/postico2/
  - https://eggerapps.at/postico2/buy.html
  - https://eggerapps.at/postico2/documentation/mac-app-store-differences.html
- Postico 2 App Store listing (search result): https://apps.apple.com/us/app/postico-2/id6446933691?mt=12
- Core Data Lab (US Mac App Store), fetched: https://apps.apple.com/us/app/core-data-lab/id1460684638?mt=12
- RapidAPI for Mac (Paw), fetched: https://www.paw.cloud/pricing
- Tower pricing, fetched: https://www.git-tower.com/pricing
- Fork, fetched: https://fork.dev/, https://fork.dev/buy
- Kaleidoscope subscription announcement, fetched: https://blog.kaleidoscope.app/2023/03/23/switching-to-subscription-pricing-for-kaleidoscope-4/
- RocketSim (search results): https://apps.apple.com/in/app/id1504940162, https://www.avanderlee.com/optimization/contingent-pricing-for-in-app-subscriptions/
- Rectangle Pro, fetched: https://rectangleapp.com/pro
- Maccy:
  - GitHub, fetched: https://github.com/p0deje/Maccy
  - App Store, fetched: https://apps.apple.com/us/app/maccy/id1527619437?mt=12
- CotEditor:
  - GitHub, fetched: https://github.com/coteditor/CotEditor
  - App Store, fetched: https://apps.apple.com/us/app/coteditor/id1024640650?mt=12
- Sequel Ace, fetched: https://github.com/Sequel-Ace/Sequel-Ace
- NetNewsWire, fetched: https://netnewswire.com/
- Ice Cubes, fetched: https://github.com/Dimillian/IceCubesApp
- Aseprite, fetched: https://github.com/aseprite/aseprite, https://www.aseprite.org/faq/
- Licences checked with the GitHub API (`gh api repos/<repo>`) on 2026-11-24:
  - brightdigit/MistKit (MIT)
  - iina/iina (GPL-3.0)
  - Ranchero-Software/NetNewsWire (MIT)
  - CodeEditApp/CodeEdit (MIT)
  - jordanbaird/ice (GPL-3.0)
  - p0deje/Maccy (MIT)
  - signalapp/Signal-iOS (AGPL-3.0)
  - Dimillian/IceCubesApp (AGPL-3.0)
  - rxhanson/Rectangle (listed as "Other")
- MistKit README, fetched: https://github.com/brightdigit/MistKit

### Licensing
- FSF on GNU Go and the App Store, fetched: https://www.fsf.org/news/2010-05-app-store-compliance
- VLC removal, 2011 (search results):
  - https://thenextweb.com/news/apple-officially-pulls-vlc-from-the-app-store
  - https://www.engadget.com/2011-01-08-vlc-app-removed-from-app-store.html
  - https://www.techspot.com/news/41908-apple-removes-vlc-app-from-app-store-gpl-to-blame.html
  - https://mailman.videolan.org/pipermail/vlc-devel/2011-January/078047.html
- Signal CLA, fetched: https://signal.org/cla/
- Functional Source License, fetched: https://fsl.software/, https://fsl.software/FSL-1.1-MIT.template.md
- Business Source License 1.1, fetched: https://mariadb.com/bsl11/
- Elastic License 2.0, fetched: https://www.elastic.co/licensing/elastic-license
- PolyForm:
  - Overview, fetched: https://polyformproject.org/
  - Shield text (search results only): https://scancode-licensedb.aboutcode.org/polyform-shield-1.0.0.html, https://codeberg.org/devdevdany/polyform-licenses

### Selling direct and market data
- Paddle pricing, fetched: https://www.paddle.com/pricing
- Lemon Squeezy pricing, including the shutdown notice, fetched: https://www.lemonsqueezy.com/pricing
- RevenueCat, "License a Mac app with a merchant of record", fetched: https://www.revenuecat.com/blog/engineering/license-mac-app-merchant-of-record
- RevenueCat State of Subscription Apps (search results): https://revenuecat.com/state-of-subscription-apps-2025, https://www.revenuecat.com/state-of-subscription-apps-2026/
- Setapp 2018 Mac developer survey (search result): https://www.macrumors.com/2018/10/11/mac-app-store-developer-survey-2018
- MacPaw/Cult of Mac on subscriptions (search result): https://www.cultofmac.com/469003/mac-app-subscriptions-strategy/
- GitHub Sponsors fees, fetched: https://docs.github.com/en/sponsors/getting-started-with-github-sponsors/about-github-sponsors
