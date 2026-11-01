# Type

These foundation type rules work independently of Primer's Web Components. Applications own their page markup and layout; shipped elements own their internal markup, appearance, and interaction. See [elements](elements.md) for the implemented component APIs and hosted/local loading paths.

Import both stylesheets. Put the theme on `<html>` so it covers the page.

```html
<link rel="stylesheet" href="/dist/tokens.css">
<link rel="stylesheet" href="/styles/type.css">
<html lang="en" data-primer-theme="dark">
  <body class="primer">
    <h1>Companies</h1>
    <p>Body copy stays in Outfit at 16px.</p>
    <p class="primer-small primer-subdued">Metadata uses the small size and subdued color.</p>
    <p class="primer-mono">CT600 · 2025</p>
  </body>
</html>
```

From a bundler:

```js
import '@hyugin/primer/tokens.css';
import '@hyugin/primer/type.css';
```

## Rules

| Rule | What it sets |
| --- | --- |
| `.primer` | Canvas, text color, Outfit, body size, body line height, tabular numerals |
| `h1`, `.primer-display` | 60px, weight 800, tracking `-0.03em`, line height 1 |
| `h2`, `.primer-heading` | Heading size, weight 800, tight tracking |
| `h3`, `.primer-title` | Large size, weight 600 |
| `p`, `.primer-body` | Body size and line height |
| `small`, `.primer-small` | Small size |
| `.primer-subdued`, `.primer-subtle` | Secondary and hint color |
| `.primer-accent` | Accent-colored text. Not a fill. |
| `.primer-success`, `.primer-warning`, `.primer-critical`, `.primer-info` | Status color on text |
| `code`, `kbd`, `.primer-mono` | Mono stack at the small size |

`.primer-muted` and `.primer-error` still work until 1.0.0. Tracking and line heights come from `font.letterSpacing.*` and `font.lineHeight.*`.

Color, space, radius, and motion stay as custom properties (`--primer-color-background-subdued`, `--primer-space-base`, and the rest). Use them in the app's own CSS. This stylesheet does not supply button, list, dialog, or shell classes and does not style inside shadow roots. Component specifications in `specs/` describe decisions; only elements documented in [elements](elements.md) have shipped implementations.
