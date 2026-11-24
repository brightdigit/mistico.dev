# mistico.dev

Marketing site for **Mistico**, a native macOS client for CloudKit databases.

## Layout

| Path | Contents |
| --- | --- |
| `assets/screenshots/` | Original app screenshots (2880×1800), light and dark, from build v0.26.1101 |
| `assets/screenshots/web/` | 1600px JPEG copies used by the pages |
| `assets/app-icon.png` | App icon cropped from the Connections screenshot |
| `research/cloudkit-pain-points.md` | Research on what developers find painful about managing CloudKit containers |
| `designs/` | Static HTML landing-page directions (`designs/index.html` lists them) |

## Previewing the designs

```sh
python3 -m http.server 8000
open http://localhost:8000/designs/
```

Each design swaps light/dark screenshots with `prefers-color-scheme`. Signup forms are mockups and send nothing. Pricing and release copy are placeholders.
