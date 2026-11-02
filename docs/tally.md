# Tally reference

Tally keeps its own theme. This page and the generated `dist/adapters/shadcn.css` show how Primer's roles map onto it. Tally does not import anything from Primer yet. The `primer-tally` skill works from this page.

The theme-value comparison below was first read from `../tally` on October 28, 2026: React 19, Tailwind 4, shadcn components on Radix, and Bun 1.4.2. The desktop anatomy was re-audited on November 1, 2026 at revision `64b3df5325f0155fa3d8dcf3f34a1a4124ec7d57` (package `1.2.4`, clean working tree). Check authored files again before relying on measured values.

## Desktop reference

Tally's current desktop navigation is a persistent **48px icon rail**, not an expandable labeled sidebar. It uses 36px controls, 16px outline icons, 4px item gaps, 8px vertical padding, and right-side tooltips after 300ms. Main destinations are grouped above planning/focus actions; Settings stays at the bottom. The 44px header contains global utilities rather than repeating the rail destinations. The working canvas sits inside quiet chrome with a small rounded inset.

This is the compact reference for the [desktop patterns](desktop-patterns.md). Wick deliberately uses the labeled variant and larger comfortable targets. Tally's task-card and toolbar density is not a requirement to shrink all consumers. Its product charter explicitly permits empty space and says compact controls must not justify a dense dashboard.

| Source relative to Tally | What it establishes |
| --- | --- |
| `apps/web/src/components/layout/app-sidebar.tsx` | Rail geometry, destination grouping, current-location semantics, tooltips. |
| `apps/web/src/routes/app.tsx` | Rail/content relationship, inset canvas, responsive navigation replacement. |
| `apps/web/src/components/layout/header.tsx` | Quiet global utility header. |
| `apps/web/src/components/layout/mobile-bottom-nav.tsx` | Labeled bottom navigation below 1024px; 56px targets. |
| `apps/web/src/components/app/right-panel.tsx` | Optional calendar, closed by default unless explicitly saved open, with focus return. |
| `apps/web/src/hooks/useKeyboardShortcuts.tsx` | Central shortcut definitions and editing guards. |

The [dated reference audit](desktop-reference-audit.md) records exact lines and inspected historical images. It also records two limits: the images show some removed features, and plain rail controls lack visible focus styling while the global stylesheet suppresses outlines. Primer requires a visible focus indicator; this omission is not a design-system convention. No live Tally interactions or native UI were verified by that audit, and Tally has not adopted Primer through it.

## Where Tally's theme lives

| What | File |
| --- | --- |
| shadcn variables as HSL channels, light in `:root` and dark in `.dark` | `apps/web/src/index.css` |
| The same variables for the marketing site | `apps/www/src/index.css` |
| Tailwind color names, glow, and gradient utilities | `apps/web/tailwind.config.ts` |
| Eight color themes and four fonts | `apps/web/src/lib/themes.ts` |
| `.dark`, `theme-<id>`, and `font-<id>` classes on `<html>` | `apps/web/src/hooks/useTheme.tsx` |
| Components | `apps/web/src/components/ui/` |

## Variable map

| Tally variable | Primer role |
| --- | --- |
| `--background`, `--canvas` | `color.background.subdued` |
| `--card`, `--popover`, `--surface` | `color.background.base` |
| `--secondary`, `--muted`, `--accent`, `--surface-hover` | `color.background.strong` |
| `--foreground` and every `*-foreground` on a neutral fill | `color.text.base` |
| `--muted-foreground` | `color.text.subdued` |
| `--primary` | `color.accent.fill` |
| `--primary-foreground` | `color.accent.on-fill` |
| `--destructive` | `color.critical.fill` |
| `--destructive-foreground` | `color.critical.on-fill` |
| `--border` | `color.border.subdued` |
| `--input` | `color.border.base` |
| `--ring` | `color.focus` |
| `--radius` | `radius.base` |
| `--font-family` | `font.body` |

These remain app-owned in the existing shadcn mapping: `--chrome`, `--tray` (already `hsl(var(--muted))`), `--primary-glow`, `--gradient-start`, `--gradient-end`, `--shadow-*`, `--transition-*`, and `--safe-area-top`. The newer [desktop profile](desktop.md) offers `desktop.sidebar`, `desktop.toolbar`, `desktop.canvas`, and optional shadow roles that could cover parts of the shell through a separate, explicit adoption. They are not automatically supplied by the shadcn adapter. A remaining need without a public role is an extension: add it to `tokens/*.yaml` first.

## What would change

Tally's values are converted from its HSL channels.

| Variable | Tally light | Primer light | Tally dark | Primer dark |
| --- | --- | --- | --- | --- |
| `--background` | `#ffffff` | `#f7f6f3` | `#0c0c0d` | `#111110` |
| `--card` | `#ffffff` | `#ffffff` | `#141415` | `#111110` |
| `--foreground` | `#282c34` | `#111110` | `#f2f2f2` | `#eeeeec` |
| `--muted-foreground` | `#6b7280` | `#5c5a54` | `#9999a3` | `#b5b3ad` |
| `--primary` | `#f97015` | `#976e4d` | `#fa8638` | `#976e4d` |
| `--border` | `#e5e7eb` | `#e4e2db` | `#252528` | `#2a2a28` |
| `--input` | `#e5e7eb` | `#6a6962` | `#222225` | `#6a6962` |
| `--destructive` | `#dc2828` | `#8a3e3e` | `#cf3030` | `#8a3e3e` |
| `--ring` | `#f97015` | `#6b4a32` | `#fa8638` | `#dbb594` |
| `--radius` | `0.5rem` | `6px` | same | same |

- Primary actions turn from orange to brown. White labels still clear 4.5:1.
- In dark, cards and the page are both `#111110`. Primer separates cards with a hairline, not a fill. Tally's dark `--shadow-card` already draws a hairline.
- Input borders get much darker. Tally's are about 1.2:1 against their surfaces today, and Primer requires 3:1 for control boundaries.
- The default font becomes Outfit. Tally's font picker classes still override it, and Tally would need to ship the Outfit file from Primer's `assets/fonts/`.

## Color themes and accents

Tally's picker has eight color themes. Primer now has five accents, including violet. The table gives candidates rather than exact visual equivalents; adopting them still requires an explicit product decision.

| Tally color theme | Nearest Primer accent |
| --- | --- |
| default | brown, the default |
| ocean | blue |
| forest | green |
| amber | amber |
| lavender | violet, a related candidate rather than an exact match |
| sunset, slate, rose | none |

The unmatched themes could fall back to brown, leave the picker, or become new accents in `tokens/accents.yaml`; no choice has been made for Tally. A new accent is a minor release, and it must pass every contrast guarantee. Rose cannot reuse Primer's red, because a red accent fill would match the destructive fill.

## Coverage

`node scripts/tokens/check.mjs ../tally/apps/web/src` only reads. These October 28 reference counts are a burn-down list, not failures or fresh output from the November desktop audit:

| Path | Tailwind palette classes | Hex colors | px sizes |
| --- | --- | --- | --- |
| `apps/web/src` | 250 | 94 | 762 |
| `apps/www/src` | 55 | 31 | 576 |

Primer 1.0 waits until Tally's own code passes `tokens:check`.

## Adoption, when requested

Nothing below has been done. When Tally's owner asks:

1. Cut a Primer release tag. From a clean checkout of that tag, `npm run deliver -- tally` writes `shadcn.css`, `tokens.css`, `contract.json`, `check.mjs`, and `primer.lock.json` into `apps/web/src/styles/primer/` and `apps/www/src/styles/primer/`.
2. Import `shadcn.css` after Tailwind in both `index.css` files. Remove the variables it defines and the `html.theme-*` overrides. Keep the variables listed above as Tally's.
3. Import `tokens.css` only if Tally code uses `--primer-*` directly. Primer's default theme is dark, so set `data-primer-theme` alongside `.dark`.
4. Set `data-primer-accent` from the color theme.
5. Run `node src/styles/primer/check.mjs --verify src` in CI.
6. Review web, desktop, and mobile in both themes and every accent.

Tally gets a checksummed bundle because Bun 1.4.2 cannot install a git dependency by semver range.
