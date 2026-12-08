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

`npm run qa` needs Playwright with Chromium (`npm i --no-save playwright`); it writes screenshots to `qa-output/`.

Node 24 (see `.mise.toml`).

## Layout

| Path | Contents |
| --- | --- |
| `src/pages/` | `index.astro` (home) and `cloudkit-console-alternative.astro` |
| `src/components/` | Head tags, nav, footer, screenshots, pricing, beta band, the Production type-to-confirm demo |
| `src/config.ts` | Links, pricing and the primary call to action, in one place |
| `src/styles/global.css` | Site styles and light/dark tokens |
| `public/assets/` | App icon, generated icons and share image, and 1600px web screenshots (light and dark) |
| `src/data/` | Comparison table, FAQs, JSON-LD and llms.txt content shared by pages |
| `media/screenshots/` | Original 2880px screenshots from build v0.26.1101. Not deployed directly; zipped into the press kit. |
| `src/content/guides/` | CloudKit guides (Markdown), published at `/guides/<slug>/`. See `docs/content-guide.md` |
| `docs/` | `positioning.md` (what we claim and never claim) and `content-guide.md` (how guides are written) |
| `research/cloudkit-pain-points.md` | What developers find painful about managing CloudKit containers, with sources. Source material for site copy and guides. |
| `designs/` | The four original design directions (open `designs/index.html` from a local server at the repo root). Not deployed. |

## Icons and share image

`npm run generate:icons` builds `public/favicon-32.png`, `public/apple-touch-icon.png`, `public/assets/icon-64.png`, `public/assets/icon-512.png` and the 1200×628 `public/assets/og-image.png`. It reads `media/app-icon-1024.png` if it exists, otherwise the 164px `public/assets/app-icon.png`. Export the real 1024px icon from the app's asset catalog to `media/app-icon-1024.png` and rerun it. The outputs are committed.

## Press kit

`npm run build` first runs `npm run generate:press-kit`, which zips the icons, the 2880px screenshots, the share image and a README into `public/press/mistico-press-kit.zip` (not committed) for `/press/`. Add `media/app-icon-1024.png` and `media/brightdigit-logo.svg` (or `.png`) and they're included.

## Deploy

`.github/workflows/deploy.yml` builds the site and publishes `dist/` to GitHub Pages on every push to `main` (or run it by hand from the Actions tab). Only `dist/` is published, so `designs/`, `media/` and `research/` never go live.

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

- [ ] Ask GitHub Support to delete closed PRs #1 and #2 (they show private research) **before** making the repo public (#3).
- [ ] Settings ▸ Pages ▸ Source: GitHub Actions; merge to `main` (#3).
- [ ] Verify the domain, set DNS and turn on Enforce HTTPS (see Domain above, #4).
- [ ] Create the public TestFlight link and set `TESTFLIGHT_URL`; then set the repo variable `REQUIRE_REAL_CTA=1` (#5).
- [ ] Check every Console claim on `/cloudkit-console-alternative/` against the live CloudKit Console (#6).
- [ ] Check `/privacy/` and the support FAQ against the app, set up `support@mistico.dev`, and enter the privacy and support URLs in App Store Connect (#7).
- [ ] Export the 1024px icon to `media/app-icon-1024.png`, run `npm run generate:icons`; add `media/brightdigit-logo.svg` for the press kit (#8, #13).
- [ ] Add the site in Plausible (#11).
- [ ] Check link previews in Slack/iMessage and Google's Rich Results Test once live (#8); run `npm run qa` on Safari/iOS devices by hand (#9).
