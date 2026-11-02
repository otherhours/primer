# Design principles

Primer supplies tokens, type rules, terminal text adapters, component specs, and an initial Web Component runtime. Primer owns the markup, appearance, interaction, and public API of shipped elements. Applications own data, persistence, business validation, and page composition. The first element is `primer-badge`; a spec or a catalog specimen alone does not mean an implementation is available. See [elements](elements.md) for the current boundary.

Dark is the identity. Light mode uses the same roles.

Three brand choices live in the tokens:

- **Sand** neutrals for canvas, text, and borders.
- **Brown** as the default accent; one accent is active at a time.
- **Outfit** for prose. Mono is for code, shortcuts, and figures.

Do not mix multiple accents, add decorative gradients, or introduce a serif. The explicitly opt-in [open-canvas desktop profile](desktop.md) uses neutral white and charcoal surfaces with lavender selection; the violet accent supports those foundations without changing the sand and brown default. Navigation is a separate composition decision: a side rail and a toolbar-only shell can use the same surface profile.

## Color

| Role | Use |
| --- | --- |
| `canvas`, `surface` | Page background. In dark mode they are the same step. |
| `raised` | A slightly lifted neutral for the app to use where it needs one. |
| `text`, `muted`, `subtle` | Readable foregrounds. Size and weight carry hierarchy. `muted` is for secondary copy. |
| `accent`, `accentStrong` | Accent-colored text. |
| `accentFill`, `accentFillHover`, `onAccent` | A brown fill and the white label that clears 4.5:1 on it. Keep the pair together in app controls and Primer elements. |
| `border` | A boundary that clears 3:1. |
| `borderSubtle` | A hairline. Not a focus color. |
| `success`, `warning`, `error`, `info` | Status text colors. |
| `dangerFill` | A red fill whose white label clears 4.5:1. |
| `focus` | A 2px solid focus color. No glow. |

`accentFill` is `#976E4D`, darker than `#AD7F58`, so white text clears 4.5:1. Accent text in dark mode is `#DBB594`. Subtle text is `#86857D`. Hairline `#2A2A28` is `borderSubtle`.

Use the brown rarely. Do not paint large regions with the accent fill. Dashboard marks follow the same rule: one brown series, sand for comparison, status color only for status. See [dashboards](../../dashboards/).

## Type

Outfit. Display is weight 800 with tracking `-0.03em`. Body is 16px, weight 400, line height 1.5. Small text is 13px. Mono uses the system mono stack. Figures in columns use tabular numerals, which `.primer` sets. The opt-in [desktop profile](desktop.md) uses native interface typography while preserving these default reading and brand rules.

## Space, shape, motion

- **Space:** 4/8/12/16/24/32/48/64 px. Terminal spacing stays in cells.
- **Radius:** 4px, 6px, 12px, and a pill. The app decides which control uses which.
- **Motion:** 120ms and 160ms. Reduced motion removes animation in `.primer`.

## Shared elements and product composition

Only the elements documented in [elements](elements.md) are shipped component APIs. Product shells, workflows, and layouts remain application-owned. Shared controls can grow when repeated needs justify their API, behavior, tests, and maintenance. Terminal and script adapters continue to return styled text; they do not become browser UI components. The [desktop patterns](desktop-patterns.md) use Tally and Fable as inspected references while keeping each application's themes and implementations independent.

## Compose from foundations

Use semantic roles such as `color.text.base`, `color.background.base`, and `color.accent.fill` in application CSS. Keep foreground/fill pairs together; a semantic name does not guarantee contrast against every other role. Palette primitives describe available values, while semantic roles describe their intended jobs.

Build hierarchy with type, spacing, and grouping before adding decoration. Use a border to communicate a boundary and a raised surface to communicate a distinct layer. A card grid, badge, or accent block should serve the content or interaction rather than appear by default.

Before creating a new token or local visual variant, check whether an existing role already represents that decision. Repeated use alone does not make a product pattern part of Primer: promote a decision when it belongs to the shared foundations and needs to change consistently across consumers. Applications can keep their own component-specific aliases and layouts.

Treat catalog specimens and prototypes as examples unless they explicitly demonstrate a documented shipped element. A design-system review should assess Primer's promised foundations and component contracts. Product reviews should separately assess application behavior and composition. See [design review](design-review.md) and [design skills](design-skills.md).
