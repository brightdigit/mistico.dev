# mistico.dev

Marketing site for **Mistico**, a native macOS client for CloudKit databases.

## Layout

| Path | Contents |
| --- | --- |
| `assets/screenshots/` | Original app screenshots (2880×1800), light and dark, from build v0.26.1101 |
| `assets/screenshots/web/` | 1600px JPEG copies used by the pages |
| `assets/app-icon.png` | App icon cropped from the Connections screenshot |
| `research/cloudkit-pain-points.md` | Research on what developers find painful about managing CloudKit containers |
| `index.html` | Home page (Native Mac layout with the Production Lock type-to-confirm demo) |
| `cloudkit-console-alternative/` | Comparison page for "CloudKit Console alternative" searches |
| `css/site.css`, `js/confirm-demo.js` | Shared stylesheet and the demo script |
| `designs/` | The four original design directions (`designs/index.html` lists them) |

## Previewing

The site is plain HTML and CSS with no build step.

```sh
python3 -m http.server 8000
open http://localhost:8000/          # the site
open http://localhost:8000/designs/  # the original directions
```

Each design swaps light/dark screenshots with `prefers-color-scheme`. The TestFlight link (`testflight.apple.com/join/MISTICO0`) is a dummy; replace it with the real public link. Pricing copy follows `research/monetization.md` (Free, Pro $39.99 one-time with a 14-day trial, Business per seat after launch).

## Next steps

- Choose hosting (GitHub Pages, Netlify, or Cloudflare Pages) and point mistico.dev at it.
- Before launch, check the Console column of the comparison table against the live CloudKit Console, and swap the dummy TestFlight link for the real one.
