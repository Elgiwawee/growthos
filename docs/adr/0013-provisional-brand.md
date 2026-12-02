# ADR 0013: Provisional brand identity system

- **Status:** Provisional pending D-010
- **Date:** 2026-12-01
- **Related:** D-010; landing M1.3

## Context

The product owner supplied a brand concept image and three exact colours, but D-010
(brand, domain and trademark checks) is OPEN. The concept is raster and not suitable as
production artwork.

## Decision

Recreate the concept as clean SVG geometry: a G formed by an open orbital ring, an upward
growth arrow and an intelligence sphere. Deliver horizontal, stacked, symbol, app-icon,
favicon, light/dark and monochrome variants, plus PNG icons. Use the exact palette:
primary `#14b5a5`, background `#b4ede7`, additional `#1b7068`.

The wordmark is a clean geometric rendering rather than a traced raster. This is
provisional: it does not resolve D-010, does not assert trademark clearance, and does not
invent a domain, contact address or legal entity.

## Consequences

- The landing page and repository have a coherent, scalable identity now.
- Typography and symbol geometry may change after brand approval.
- No raster concept art is embedded in production.

## Validation

SVG renders at 16px, 32px, 128px, 512px and 2048px; light/dark/mono contrast checked;
favicons load; assets documented.

## Reversal plan

Replace the SVG source files and regenerate PNGs; the token names and layout remain.
