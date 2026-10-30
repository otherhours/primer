---
name: primer-tally
description: Map, review, or plan Primer adoption in Tally, the React, Tailwind, and shadcn task app usually checked out at ../tally. Use when comparing Tally's theme variables, color themes, fonts, or components with Primer's tokens and component specs. Reference work only; do not edit Tally's theme unless the user explicitly asks to adopt Primer there.
---

# Primer in Tally

Resolve Primer from this file's location; the repository root is two directories up. Tally is the checkout the user names, usually `../tally` beside Primer.

## Boundaries

- Tally's theme stays as it is. Read Tally freely. Edit its `index.css` files, `tailwind.config.ts`, `lib/themes.ts`, `hooks/useTheme.tsx`, or `package.json` files only when the user asks for adoption in this session. Otherwise put findings in chat or in Primer.
- Tally keeps React, Radix, and its shadcn components. Primer supplies public tokens, a generated adapter, and component specs. It does not supply components.
- Use public names from `dist/contract.json`. The palette is deprecated; use roles.
- A visual need without a Primer role, such as chrome, glow, gradients, or shadows, is an extension. Propose the role in Primer's `tokens/*.yaml` first. Do not invent `--primer-*` names in Tally.

## Read first

| Need | Primer source |
| --- | --- |
| Variable map, value changes, open decisions, adoption steps | `docs/tally.md` |
| Generated shadcn variables for light, dark, and each accent | `dist/adapters/shadcn.css` |
| Public names, accents, and classes | `dist/contract.json` |
| Component variants, sizes, states, and roles | `specs/*.yaml` |
| Levels of freedom, exceptions, and versioning | `docs/token-procedures.md` |
| Review format | `docs/design-review.md` |

`docs/tally.md` records what Tally's files held on October 28, 2026. Re-read the Tally files before citing them.

## Review Tally against Primer

1. Measure coverage with `node <primer>/scripts/tokens/check.mjs <tally>/apps/web/src`, and again for `apps/www/src`. It only reads. Report Tailwind palette classes, hex colors, and px sizes as a burn-down list, not as failures.
2. Compare the variables in Tally's `apps/web/src/index.css` with `dist/adapters/shadcn.css` in both themes. Name the Primer role behind each variable from `docs/tally.md`.
3. Compare a component in `apps/web/src/components/ui/` with its spec. Check variants, sizes, states, keyboard behavior, and the variable each part uses. `button.tsx` has the `default`, `destructive`, `outline`, `secondary`, `ghost`, and `link` variants that `specs/button.yaml` names.
4. Report in the `docs/design-review.md` format. Separate what you read in source from what you saw rendered.

## Plan adoption

Pair this skill with `$ds-adoption-plan` when the user wants a plan, and follow the adoption steps in `docs/tally.md`. Raise these open decisions; do not settle them yourself:

- Sunset, slate, lavender, and rose have no Primer accent. Red is reserved for critical.
- Outfit replaces Geist as the default font. The font picker can still override it, and Tally would need to ship the font file.
- In dark, cards share the page color. Primer separates them with a hairline.
- Input borders become much darker to meet 3:1.

## Adopt only when asked

- Deliver from a Primer release tag with `npm run deliver -- tally`. Never hand-copy or edit the delivered `styles/primer/` folders; deliver again instead.
- Import `shadcn.css` after Tailwind. Remove only the variables it defines.
- Import `tokens.css` only if Tally code uses `--primer-*` directly, and set `data-primer-theme` alongside `.dark`, because Primer's default theme is dark.
- Set `data-primer-accent` from the color theme, and add `check.mjs --verify` to CI.
- Review web, desktop, and mobile in both themes and every accent. Without a browser, say what you did not see.

Do not add Primer as an npm or git dependency. Bun 1.4.2 cannot install a git dependency by semver range, so Tally receives a checksummed bundle.
