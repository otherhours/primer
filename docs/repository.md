# Repository map

Primer owns foundations and shipped Web Components. Applications own their data, persistence, validation, and composition. Browse the catalog for the supported system and see [elements](elements.md) for the delivery boundary.

| Path | Purpose |
| --- | --- |
| `tokens/` | Canonical token definitions and aliases |
| `styles/` | Typography and desktop foundations |
| `src/` | Terminal adapters and Web Component implementations |
| `specs/` | Component specifications |
| `docs/` | Canonical guides and application reference maps |
| `catalog/` | Astro/Starlight documentation and specimens |
| `assets/` and `packages/brand/` | Fonts, canonical brand assets and reference masters |
| `examples/` | Web, desktop, terminal, and element examples |
| `scripts/` and `tests/` | Build, delivery, validation, and automated checks |
| `skills/` | Primer-specific and imported design workflows and licenses |
| `dist/` | Committed generated foundations; ignored component development outputs |

`npm run build` generates tokens, elements, and a development distribution. `npm run site:build` copies guides and release assets, then builds the catalog into ignored `site/`. Edit guides in `docs/`, not generated `catalog/src/content/docs/guides/`. See [contributing](contributing.md) for validation and [deployment](deployment.md) for publishing.
