# Repository map

Primer defines foundations, component guidance, and working specimens. Applications own their components, interactions, data, persistence, validation, and composition. Browse the catalog for the supported system. The design kit in [agent kit](agent-kit.md) is the snapshot another project adopts.

| Path | Purpose |
| --- | --- |
| `tokens/` | Canonical token definitions and aliases |
| `styles/` | Typography, web control recipes, and desktop foundations |
| `specs/` | Component specifications |
| `registry/web/` | Native [Web Components](web-components.md), shared positioning and top-layer styles |
| `catalog/web-preview/`, `examples/web-react/` | Static starter and React 19 integration for the same elements |
| `registry/ui/` | Editable React sources and extra CSS for the [registry](react.md) |
| `scripts/registry/` | Item graph, immutable snapshots, compliance checks, Vite build and CLI smoke test |
| `catalog/preview/` | Interactive examples isolated from Starlight |
| `examples/react-vite/` | Minimal consumer starter, packaged separately from the design kit |
| `docs/` | Canonical guides and application reference maps |
| `catalog/` | Astro/Starlight documentation and specimens |
| `assets/` | Font files, license notices, and the Primer mark and favicon. The site build stages `assets/brand/mark.svg` and `assets/brand/favicon.svg` under their public filenames. |
| `examples/` | Web screen specimens and desktop specimens |
| `scripts/` and `tests/` | Build, validation, and automated checks |
| `skills/` | Primer design skills |
| `dist/` | Committed generated foundations |

`npm run build` generates the token outputs. `npm run site:build` copies guides and builds the catalog into ignored `site/`. Edit guides in `docs/`, not generated `catalog/src/content/docs/guides/`. See [contributing](contributing.md) for validation and [deployment](deployment.md) for publishing.

The curated Lottie timelines, resting previews, license and provenance live under catalog/src/assets/icon-motion/. Its fable/ directory records the pinned application samples and separate fixed-navigation source notice. The player is private to the catalog. See [icon motion](icon-motion.md), [component guidance](component-guidance.md), and [Fable-derived foundations](fable-foundations.md).
