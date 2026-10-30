# Design principles

Primer is a token set and a type stylesheet. Apps build their own components. Nothing here is a shared button, list, dialog, or layout.

Dark is the identity. Light mode uses the same roles.

Three brand choices live in the tokens:

- **Sand** neutrals for canvas, text, and borders.
- **Brown** as the only accent.
- **Outfit** for prose. Mono is for code, shortcuts, and figures.

Do not add a second hue, a purple or blue gradient, or a serif.

## Color

| Role | Use |
| --- | --- |
| `canvas`, `surface` | Page background. In dark mode they are the same step. |
| `raised` | A slightly lifted neutral for the app to use where it needs one. |
| `text`, `muted`, `subtle` | Readable foregrounds. Size and weight carry hierarchy. `muted` is for secondary copy. |
| `accent`, `accentStrong` | Accent-colored text. |
| `accentFill`, `accentFillHover`, `onAccent` | A brown fill and the white label that clears 4.5:1 on it. The app applies these; Primer does not draw the control. |
| `border` | A boundary that clears 3:1. |
| `borderSubtle` | A hairline. Not a focus color. |
| `success`, `warning`, `error`, `info` | Status text colors. |
| `dangerFill` | A red fill whose white label clears 4.5:1. |
| `focus` | A 2px solid focus color. No glow. |

`accentFill` is `#976E4D`, darker than `#AD7F58`, so white text clears 4.5:1. Accent text in dark mode is `#DBB594`. Subtle text is `#86857D`. Hairline `#2A2A28` is `borderSubtle`.

Use the brown rarely. Do not paint large regions with the accent fill. Dashboard marks follow the same rule: one brown series, sand for comparison, status color only for status. See [dashboards](../../dashboards/).

## Type

Outfit. Display is weight 800 with tracking `-0.03em`. Body is 16px, weight 400, line height 1.5. Small text is 13px. Mono uses the system mono stack. Figures in columns use tabular numerals, which `.primer` sets.

## Space, shape, motion

- **Space:** 4/8/12/16/24/32/48/64 px. Terminal spacing stays in cells.
- **Radius:** 4px, 6px, 12px, and a pill. The app decides which control uses which.
- **Motion:** 120ms and 160ms. Reduced motion removes animation in `.primer`.

## What Primer does not include

Components, patterns, and screen layouts belong to the app. Primer does not render a shell, a list, or a dialog. Terminal and script adapters read the same color tokens when you want styled text output. They are not UI components.

## Compose from foundations

Use semantic roles such as `color.text.base`, `color.background.base`, and `color.accent.fill` in application CSS. Keep foreground/fill pairs together; a semantic name does not guarantee contrast against every other role. Palette primitives describe available values, while semantic roles describe their intended jobs.

Build hierarchy with type, spacing, and grouping before adding decoration. Use a border to communicate a boundary and a raised surface to communicate a distinct layer. A card grid, badge, or accent block should serve the content or interaction rather than appear by default.

Before creating a new token or local visual variant, check whether an existing role already represents that decision. Repeated use alone does not make a product pattern part of Primer: promote a decision when it belongs to the shared foundations and needs to change consistently across consumers. Applications can keep their own component-specific aliases and layouts.

Treat the catalog and prototypes as examples, not exported component contracts. A design-system review should assess the foundations Primer promises. Product reviews should separately assess the components and behavior the application owns. See [design review](design-review.md) and [design skills](design-skills.md).
