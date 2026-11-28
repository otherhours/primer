# Repository map

Primer defines foundations, component guidance, and working specimens. Applications own their components, interactions, data, persistence, validation, and composition. Existing badge delivery remains supported. Browse the catalog for the supported system and see [elements](elements.md) for the delivery boundary.

| Path | Purpose |
| --- | --- |
| `tokens/` | Canonical token definitions and aliases |
| `styles/` | Typography and desktop foundations |
| `src/` | Terminal adapters and Web Component implementations |
| `specs/` | Component specifications |
| `docs/` | Canonical guides and application reference maps |
| `catalog/` | Astro/Starlight documentation and specimens |
| `assets/` | Font files and license notices |
| `packages/brand/` | Brand artwork, reference masters and exports. The catalog uses the Primer mark and favicon from `packages/brand/assets/primer/` and stages their public filenames during the site build. |
| `examples/` | Web, desktop, terminal, and element examples |
| `scripts/` and `tests/` | Build, delivery, validation, and automated checks |
| `skills/` | Primer-specific and imported design workflows and licenses |
| `dist/` | Committed generated foundations; ignored component development outputs |

`npm run build` generates tokens, elements, and a development distribution. `npm run site:build` copies guides and release assets, then builds the catalog into ignored `site/`. Edit guides in `docs/`, not generated `catalog/src/content/docs/guides/`. See [contributing](contributing.md) for validation and [deployment](deployment.md) for publishing.

The curated Lottie timelines, resting previews, license and provenance live under catalog/src/assets/icon-motion/. Its fable/ directory records the pinned application samples and separate fixed-navigation source notice. The player is private to the catalog. See [icon motion](icon-motion.md), [component guidance](component-guidance.md), and [Fable-derived foundations](fable-foundations.md).
