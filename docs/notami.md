# Notami reference

Notami keeps AFFiNE's theme. This page and the generated `dist/adapters/affine.css` show how Primer's roles map onto it. Notami does not import anything from Primer yet. The `primer-notami` skill works from this page.

Notami's design gate is open. Its `docs/NOTAMI-FOUNDATION.md` (item 8) says Craft references have not been inspected and no colors, spacing, or fidelity claims are established. This mapping is structural. It does not claim Craft fidelity.

App facts were read from `../affine` on October 28, 2026: a fork of AFFiNE 0.27.5 using Yarn 4.18.0. Check the files again before relying on them.

## Where Notami's theme lives

| What | Where |
| --- | --- |
| v1 `--affine-*` and v2 `--affine-v2-*` variables under `:root`, `[data-theme=light]`, and `[data-theme=dark]` | `@toeverything/theme/style.css` |
| The import every app loads, as `@affine/component/theme` | `packages/frontend/component/src/theme/index.ts` |
| How components read them | `cssVar('textPrimaryColor')` and `cssVarV2(...)` become `var(--affine-…)` |
| Inline overrides from the custom theme page | `packages/frontend/core/src/desktop/pages/root/custom-theme/index.tsx` |

The web, mobile, iOS, Android, and Electron entries all import `@affine/component/theme`. BlockSuite renders in shadow DOM, and custom properties inherit into it, so a document stylesheet reaches the editor. The custom theme page writes inline styles on `<html>`, which beat every stylesheet.

## Variable map

| AFFiNE variables | Primer role |
| --- | --- |
| `--affine-background-primary-color`, `--affine-background-overlay-panel-color`, `--affine-v2-layer-background-primary`, `--affine-v2-input-background`, `--affine-v2-selfhost-layer-background-primary` | `color.background.base` |
| `--affine-background-secondary-color`, `--affine-v2-layer-background-secondary`, `--affine-v2-selfhost-layer-background-secondary` | `color.background.subdued` |
| `--affine-background-tertiary-color`, `--affine-v2-layer-background-tertiary`, `--affine-v2-button-secondary` | `color.background.strong` |
| `--affine-text-primary-color`, `--affine-v2-text-primary`, `--affine-v2-icon-primary` | `color.text.base` |
| `--affine-text-secondary-color`, `--affine-icon-color`, `--affine-v2-text-secondary`, `--affine-v2-icon-secondary` | `color.text.subdued` |
| `--affine-text-disable-color`, `--affine-placeholder-color`, `--affine-v2-text-tertiary`, `--affine-v2-text-placeholder`, `--affine-v2-text-disable`, `--affine-v2-icon-tertiary` | `color.text.subtle` |
| `--affine-text-emphasis-color`, `--affine-link-color`, `--affine-v2-text-emphasis`, `--affine-v2-text-link` | `color.accent.base` |
| `--affine-primary-color`, `--affine-v2-button-primary` | `color.accent.fill` |
| `--affine-border-color`, `--affine-divider-color` | `color.border.subdued` |
| `--affine-v2-input-border-default` | `color.border.base` |
| `--affine-v2-input-border-active` | `color.focus` |
| `--affine-error-color`, `--affine-v2-status-error`, `--affine-v2-input-border-error` | `color.critical.base` |
| `--affine-v2-button-error` | `color.critical.fill` |
| `--affine-warning-color` | `color.warning.base` |
| `--affine-success-color`, `--affine-v2-status-success` | `color.success.base` |
| `--affine-font-family` | `font.body` |

These stay AFFiNE's: modal scrims (`--affine-v2-layer-background-modal` is translucent black), tooltips (black in both themes on purpose), translucent hover overlays such as `--affine-v2-layer-background-hoverOverlay`, and the edgeless, note, callout, highlight, and tag colors. Those are content colors or deliberate AFFiNE choices, not interface roles.

## What would change

| Variable | AFFiNE light | Primer light | AFFiNE dark | Primer dark |
| --- | --- | --- | --- | --- |
| `--affine-background-primary-color` | `#ffffff` | `#ffffff` | `#141414` | `#111110` |
| `--affine-background-secondary-color` | `#f4f4f5` | `#f7f6f3` | `#252525` | `#111110` |
| `--affine-text-primary-color` | `#121212` | `#111110` | `#eaeaea` | `#eeeeec` |
| `--affine-text-secondary-color` | `#8e8d91` | `#5c5a54` | `#9c9ca0` | `#b5b3ad` |
| `--affine-primary-color` | `#1e96eb` | `#976e4d` | `#1c9ee4` | `#976e4d` |
| `--affine-link-color` | `#1e67af` | `#6b4a32` | `#78beff` | `#dbb594` |
| `--affine-border-color` | `#e3e2e4` | `#e4e2db` | `#2e2e2e` | `#2a2a28` |
| `--affine-warning-color` | `#eb4335` | `#7a5610` | `#bc362a` | `#b8933c` |

- AFFiNE blue becomes Primer brown for primary actions, links, and emphasis.
- In dark, AFFiNE's secondary layer is lighter than its primary layer. Primer's `subdued` and `base` are the same color in dark and separate panels with a hairline. Sidebars and secondary panels would lose their fill. Settle the layering at the design gate.
- Secondary text gets darker in light. AFFiNE's is 3.3:1 on white, and Primer's is 6.9:1.
- Warnings turn from red to amber. AFFiNE uses the same red for warnings and errors.
- The font becomes Outfit instead of Inter. Notami would need to ship the Outfit file from Primer's `assets/fonts/`.

## Adoption, when requested

Nothing below has been done. It waits for the design gate and an explicit request.

1. Cut a Primer release tag. From a clean checkout of that tag, `npm run deliver -- notami` writes `affine.css`, `tokens.css`, `contract.json`, `check.mjs`, and `primer.lock.json` into `packages/frontend/component/src/primer/`.
2. Add `import './primer/affine.css';` after `import './theme.css';` in `packages/frontend/component/src/theme/index.ts`. The selectors tie with AFFiNE's on specificity, so the import order decides.
3. Leave `package.json` and `yarn.lock` unchanged. The fork's diff stays one folder plus one line.
4. Name the Notami-owned paths, then run `check.mjs --verify` on them. Primer 1.0 waits until those paths pass.
5. Review the page and edgeless editors, the sidebar, settings, and mobile in both themes. Confirm a saved custom theme still wins.
