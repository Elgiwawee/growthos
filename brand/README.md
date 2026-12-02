# GrowthOS AI brand assets

- **Status:** Provisional — pending D-010 brand and domain decision
- **Palette:** `#14b5a5` primary teal, `#b4ede7` mist, `#1b7068` deep teal
- **Source of truth:** SVG files in this directory. PNGs are generated artefacts.

No trademark, domain or legal clearance is claimed. Do not use these assets as a
registered mark or publish them as a final brand without the D-010 decision.

## Files

| File | Use |
|---|---|
| `logo-symbol.svg` | Symbol on light backgrounds |
| `logo-symbol-inverse.svg` | Symbol on dark backgrounds |
| `logo-horizontal.svg` | Horizontal logo, dark text for light backgrounds |
| `logo-horizontal-inverse.svg` | Horizontal logo for dark backgrounds |
| `logo-stacked.svg` | Stacked logo, light backgrounds |
| `logo-stacked-inverse.svg` | Stacked logo, dark backgrounds |
| `logo-mono.svg` | Single-colour black reproduction |
| `app-icon.svg` | Product/app icon, 512×512 |
| `favicon.svg` | Small favicon with dark rounded tile |
| `site.webmanifest` | Installable icon metadata |
| `robots.txt` | Crawler policy for the static site |
| `png/` | Raster exports at documented sizes |

Generated PNGs:

- `app-icon-512.png`, `app-icon-192.png`
- `apple-touch-icon-180.png`
- `favicon-32.png`, `favicon-16.png`
- `logo-horizontal-1200.png`, `logo-horizontal-inverse-1200.png`
- `logo-symbol-512.png`, `logo-symbol-inverse-512.png`

Regenerate after editing an SVG:

```bash
npm run brand
```

## Construction

- The symbol is a broken growth ring with an ascending path and two terminal nodes. It
  reads as motion and measurement, not as a generic leaf or rocket.
- The wordmark is set in a system sans stack with tight tracking: `Growth` in ink,
  `OS` in primary teal, and a small `AI` capsule.
- The app icon uses a deep-teal gradient, a soft teal glow and the inverse symbol.
- The monochrome version removes all colour for single-colour print and embossing.

## Usage rules

- Keep clear space equal to at least the diameter of the symbol’s inner circle on every
  side.
- Minimum sizes: symbol 24px, horizontal logo 120px wide, favicon 16px.
- Do not stretch, rotate, outline, recolour outside the palette, add shadows to the
  wordmark, or place the light logo on a busy light photograph.
- On dark backgrounds use an inverse asset; do not simply invert a light file.
- Do not recreate the wordmark in another typeface for production brand use.

## Accessibility

- Decorative uses are `aria-hidden`. Standalone links use an accessible name of
  “GrowthOS AI”.
- The favicon has a solid dark tile so it remains visible on light browser chrome.
- Contrast of primary teal on deep ink exceeds WCAG AA for large text; body copy uses the
  lighter mist and paper tokens rather than teal on ink at small sizes.
