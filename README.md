# mistico.dev

Marketing site for **Mistico**, a native macOS client for CloudKit databases. Built with [Astro](https://astro.build), like [atleast.app](https://github.com/brightdigit/atleast.app) and [month.bar](https://github.com/brightdigit/month.bar), and hosted on GitHub Pages.

## Develop

```sh
make                 # install dependencies if needed, then run the dev server
make help            # list all targets (setup, build, preview, check, lighthouse, qa, icons, clean)
```

Or call npm directly:

```sh
npm install
npm run dev          # http://localhost:4321
npm run build        # static site in dist/
npm run check        # links + JSON-LD, after a build
npm run lighthouse   # Lighthouse CI budgets, after a build
npm run qa           # screenshots at 4 widths × light/dark, demo, keyboard and overflow checks
```

`npm run qa` needs Playwright with Chromium (`npm i --no-save playwright`); it writes screenshots to `qa-output/`. CI runs it on every pull request (`.github/workflows/deploy.yml`).

`npm run lighthouse` needs Chrome. Running as root (a container, say) needs `--collect.chromePath=/path/to/chrome` and `--no-sandbox` (`npx lhci autorun --collect.chromePath=… --collect.settings.chromeFlags=--no-sandbox`).

Node 24 (see `.mise.toml`).

## Layout

| Path | Contents |
| --- | --- |
| `src/pages/` | `index.astro` (home), `cloudkit-console-alternative.astro`, `press`, `privacy`, `support`, `terms`, `guides/` and `releases/` indexes, `404`, and `llms.txt` and `llms-full.txt` (generated from `src/data/`) |
| `src/components/` | Head tags, nav, footer, screenshots, pricing, beta band, the Production type-to-confirm demo |
| `src/config.ts` | Links, pricing and the primary call to action, in one place |
| `src/styles/global.css` | Site styles and light/dark tokens |
| `public/assets/` | App icon, generated icons and share image, and 1600px web screenshots (light and dark) |
| `src/data/` | Comparison table, FAQs, JSON-LD and llms.txt content shared by pages |
| `media/app-assets/` | Icons, screenshots and `manifest.json` copied by hand from the app repo's `Marketing/Web/`. See App assets below. |
| `media/screenshots/` | Original 2880px screenshots (the build is in `media/app-assets.json`). Not deployed directly; zipped into the press kit. |
| `src/content/guides/` | CloudKit guides (Markdown), published at `/guides/<slug>/`. See `docs/content-guide.md` |
| `docs/` | `positioning.md` (what we claim and never claim) and `content-guide.md` (how guides are written). The research behind them (CloudKit pain points, developer vocabulary) lives in the app repo, [brightdigit/Mistico `docs/research/`](https://github.com/brightdigit/Mistico/tree/main/docs/research). |
| `designs/` | The four original design directions (open `designs/index.html` from a local server at the repo root). Not deployed. |

## App assets: icons and screenshots

The app repo (Mistico) exports the icon and screenshots. Copying them here is a manual step:

1. In the app repo, run `make web-assets`. It runs `make icons` (exports from Icon Composer) and `make screenshots` (takes over the screen), and writes `Marketing/Web/`. To update only the icon, run `make icons`.
2. Copy the contents of the app repo's `Marketing/Web/` (`icons/`, `screenshots/`, `manifest.json`) into `media/app-assets/` here, using Finder or `cp -R`.
3. Run `make assets`. It:
   - copies `icons/app-icon-1024.png` (already rounded by Icon Composer, so it isn't masked again) and any `app-icon-macos-*.png` into `media/`
   - copies the 2880px screenshots into `media/screenshots/` and writes 1600px JPGs into `public/assets/screenshots/web/`
   - records the app build in `media/app-assets.json`
   - then runs `npm run generate:icons`, which builds `public/favicon-32.png`, `public/apple-touch-icon.png`, `public/assets/icon-64.png`, `public/assets/icon-512.png` and the 1200×628 `public/assets/og-image.png` from `media/app-icon-1024.png` (falling back to the 164px `public/assets/app-icon.png`)

If you add a new screenshot, also add it to the page with `Shot.astro`.

## Press kit

`npm run build` first runs `npm run generate:press-kit`, which zips the icons, the 2880px screenshots, the share image and a README into `public/press/mistico-press-kit.zip` (not committed) for `/press/`. Add `media/app-icon-1024.png` and `media/brightdigit-logo.svg` (or `.png`) and they're included.

## Deploy

`.github/workflows/deploy.yml` builds the site and runs `check:links` and `check:schema` on every pull request (any base branch, so stacked PRs get checks) and on every push to `main`. Only a push to `main` (or a run by hand from the Actions tab) publishes `dist/` to GitHub Pages. Only `dist/` is published, so `designs/` and `media/` never go live.

`.github/workflows/lighthouse.yml` runs Lighthouse CI on pull requests only, against every page in `dist/` (mobile and desktop presets in parallel, 3 runs each). Budgets are in `lighthouserc.json`: performance ≥ 0.90, accessibility, best practices and SEO ≥ 0.95 (SEO is off for `/404.html`, which is `noindex`). The reports are uploaded as the `lighthouse-results-mobile` and `lighthouse-results-desktop` artifacts.

Screenshots are served at 800px to phones through `srcset`. After changing anything in `public/assets/screenshots/`, run `npm run generate:responsive` (`npm run import:app-assets` already does).

One-time setup in the repo: **Settings ▸ Pages ▸ Source: GitHub Actions**.

## Domain

`public/CNAME` tells GitHub Pages to serve the site at `mistico.dev`. The rest is set up by hand:

1. Verify `mistico.dev` for the brightdigit org (**Org settings ▸ Pages ▸ Verified domains**) so nobody else can claim it.
2. Set the custom domain to `mistico.dev` in **Settings ▸ Pages**.
3. DNS at the registrar:

   | Host | Type | Value |
   | --- | --- | --- |
   | `@` | A | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |
   | `@` | AAAA | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` |
   | `www` | CNAME | `brightdigit.github.io` |

4. Turn on **Enforce HTTPS** once the certificate is issued. `.dev` is HSTS-preloaded, so the site doesn't load over plain HTTP at all.

## Calls to action

Every "Join the beta" / "Download" button comes from `src/config.ts`:

- **Beta**: set `TESTFLIGHT_URL` to the public TestFlight link. Until then it's the dummy `…/join/MISTICO0`; `npm run check:links` warns about it, and `REQUIRE_REAL_CTA=1 npm run check:links` fails.
- **Launch**: set `APP_STORE_URL` and `APP_STORE_ID`, then `PRIMARY_CTA = 'appstore'`. Buttons become the Mac App Store badge, the `apple-itunes-app` Smart App Banner meta is added, and a dismissible "now on the Mac App Store" banner appears on every page. Put Apple's official badge artwork in `public/assets/badges/` (`mac-app-store-black.svg` and `mac-app-store-white.svg`, from Apple's marketing tools); without it the badge falls back to a text button.

## Before launch

Done in code; these steps need a person:

- [ ] Make the repo public, then Settings ▸ Pages ▸ Source: GitHub Actions; merge to `main` (#3). Closed PRs #1 and #2 still show the old private research in their commits; that's accepted, not worth a GitHub Support ticket.
- [ ] Verify the domain, set DNS and turn on Enforce HTTPS (see Domain above, #4).
- [ ] Create the public TestFlight link and set `TESTFLIGHT_URL`; then set the repo variable `REQUIRE_REAL_CTA=1` (#5).
- [ ] Check every Console claim on `/cloudkit-console-alternative/` against the live CloudKit Console (#6).
- [ ] Check `/privacy/` and the support FAQ against the app, set up `support@mistico.dev`, and enter the privacy and support URLs in App Store Connect (#7).
- [ ] Import the 1024px icon (see App assets above); add `media/brightdigit-logo.svg` for the press kit (#8, #13).
- [ ] Add the site in Plausible (#11).
- [ ] Check link previews in Slack/iMessage and Google's Rich Results Test once live (#8); run `npm run qa` on Safari/iOS devices by hand (#9).
