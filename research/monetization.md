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
  - Apple's Volume Purchase Program and Apple Business Manager support volume app purchases. A developer-forum thread says **VPP doesn't support IAP** **[unverified]**, so a freemium IAP app can't easily be bought in bulk by a company. That is an argument for a later direct "Team" licence or a Custom App through Apple Business Manager.
- **Consulting lead generation:**
  - Mistico plus MistKit (MIT, 269 GitHub stars at time of check) shows real CloudKit Web Services expertise.
  - A low-key "Need CloudKit help?" link in the Help menu and README, plus case studies on the site, turns users into consulting leads.
  - Probably worth more per user than the Pro unlock in a niche this size **[unverified: no data]**.
- **Setapp:** Proxyman and TablePlus are both on Setapp. Setapp says developers keep 85% of subscription revenue **[search-only]**. It's an option for later, not for launch.

---

## 6. Risks and open questions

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

---

## 7. Sources

### Apple
- App Store Review Guidelines (3.1.1, 3.1.2, 3.1.3, 2.3.2, 4.2), fetched: https://developer.apple.com/app-store/review/guidelines/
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
