---
name: primer-notami
description: Map, review, or plan Primer adoption in Notami, the AFFiNE 0.27.5 fork usually checked out at ../affine. Use when comparing AFFiNE's --affine-* v1 and v2 variables, BlockSuite editor styling, or Notami components with Primer's tokens and component specs. Reference work only; do not edit Notami's theme unless the user explicitly asks, and do not claim Craft fidelity while Notami's design gate is open.
---

# Primer in Notami

Resolve Primer from this file's location; the repository root is two directories up. Notami is the checkout the user names, usually `../affine` beside Primer.

## Boundaries

- Notami keeps AFFiNE's theme. Read Notami freely. Edit `packages/frontend/component/src/theme/`, app entry files, `package.json`, or `yarn.lock` only when the user asks for adoption in this session.
- The design gate is open; see item 8 of Notami's `docs/NOTAMI-FOUNDATION.md`. Craft references have not been inspected. Do not claim Craft fidelity, and do not settle Notami's colors or spacing from Primer alone.
- Notami keeps React, AFFiNE's components, and BlockSuite. Primer supplies public tokens, a generated adapter, and component specs.
- Adoption is one Notami-owned folder plus one import line, with no dependency change. Keep the fork's diff from upstream small.

## Read first

| Need | Source |
| --- | --- |
| Variable map, names left to AFFiNE, value changes, adoption steps | Primer `docs/notami.md` |
| Generated AFFiNE variables for light, dark, and each accent | Primer `dist/adapters/affine.css` |
| Public names and accents | Primer `dist/contract.json` |
| Component variants, sizes, states, and roles | Primer `specs/*.yaml` |
| Levels of freedom, exceptions, and versioning | Primer `docs/token-procedures.md` |
| Notami's status and design gate | Notami `docs/NOTAMI-FOUNDATION.md` |

`docs/notami.md` records what Notami's files held on October 28, 2026. Re-read them before citing them.

## How AFFiNE's theme works

- `@toeverything/theme/style.css` defines v1 `--affine-*` and v2 `--affine-v2-*` variables under `:root`, `[data-theme=light]`, and `[data-theme=dark]`.
- `packages/frontend/component/src/theme/index.ts` imports that stylesheet, and every app entry imports `@affine/component/theme`.
- Components call `cssVar()` and `cssVarV2()`, which return `var(--affine-…)`. Some v2 names are camelCase, such as `--affine-v2-layer-background-hoverOverlay`.
- BlockSuite renders in shadow DOM. Custom properties inherit into it, so a document stylesheet reaches the editor.
- The custom theme page writes inline variables on `<html>`, and those beat any stylesheet.

## Review Notami against Primer

1. Measure coverage with `node <primer>/scripts/tokens/check.mjs <path>` for paths the user names as Notami's own. It only reads.
2. Compare AFFiNE's values for the mapped names with `dist/adapters/affine.css` in both themes.
3. Leave modal scrims, inverted tooltips, hover overlays, and edgeless, note, callout, highlight, and tag colors to AFFiNE. They are content colors or deliberate AFFiNE choices.
4. Compare the AFFiNE components Notami uses with the matching specs. Report gaps as proposals.
5. Report in Primer's `docs/design-review.md` format. Separate what you read in source from what you saw rendered.

## Adopt only when asked

Adoption waits for the design gate and an explicit request.

- Deliver from a Primer release tag with `npm run deliver -- notami`. Never edit the delivered `primer/` folder; deliver again instead.
- Add `import './primer/affine.css';` after `import './theme.css';` in `packages/frontend/component/src/theme/index.ts`. The selectors tie with AFFiNE's on specificity, so the import order decides.
- Review the page and edgeless editors, the sidebar, settings, and mobile in both themes. Confirm that a saved custom theme still wins.

Do not rename `--affine-*` variables, patch BlockSuite to read `--primer-*`, or copy AFFiNE's full theme into Primer.
