# mistico.dev

Marketing site for **Mistico**, a native macOS client for CloudKit databases. Built with [Astro](https://astro.build), like [atleast.app](https://github.com/brightdigit/atleast.app) and [month.bar](https://github.com/brightdigit/month.bar), and hosted on GitHub Pages.

## Develop

```sh
npm install
npm run dev          # http://localhost:4321
npm run build        # static site in dist/
npm run check:links  # after a build
```

Node 24 (see `.mise.toml`).

## Layout

| Path | Contents |
| --- | --- |
| `src/pages/` | `index.astro` (home) and `cloudkit-console-alternative.astro` |
| `src/components/` | Head tags, nav, footer, screenshots, pricing, beta band, the Production type-to-confirm demo |
| `src/config.ts` | Links, pricing and the primary call to action, in one place |
| `src/styles/global.css` | Site styles and light/dark tokens |
| `public/assets/` | App icon and 1600px web screenshots (light and dark) |
| `media/screenshots/` | Original 2880px screenshots from build v0.26.1101, for the press kit. Not deployed. |
| `research/cloudkit-pain-points.md` | What developers find painful about managing CloudKit containers, with sources. Source material for site copy and guides. |
| `designs/` | The four original design directions (open `designs/index.html` from a local server at the repo root). Not deployed. |

## Deploy

`.github/workflows/deploy.yml` builds the site and publishes `dist/` to GitHub Pages on every push to `main` (or run it by hand from the Actions tab). Only `dist/` is published, so `designs/`, `media/` and `research/` never go live.

One-time setup in the repo: **Settings ▸ Pages ▸ Source: GitHub Actions**.

## Before launch

The **Site launch** milestone tracks what's left: GitHub Pages deploy, the domain, the real TestFlight link, privacy/support/terms pages, SEO and link previews, analytics, CI checks, press kit, and guides.
