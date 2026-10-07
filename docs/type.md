# Type

Primer ships tokens and these type rules. It does not ship components. The app owns markup, layout, and behavior.

Import both stylesheets. Put the theme on `<html>` so it covers the page.

```html
<link rel="stylesheet" href="/dist/tokens.css">
<link rel="stylesheet" href="/styles/type.css">
<html lang="en" data-primer-theme="dark">
  <body class="primer">
    <h1>Companies</h1>
    <p>Body copy stays in Outfit at 16px.</p>
    <p class="primer-small primer-muted">Metadata uses the small size and muted color.</p>
    <p class="primer-mono">CT600 · 2025</p>
  </body>
</html>
```

From a bundler:

```js
import '@primer/design-system/tokens.css';
import '@primer/design-system/type.css';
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
| `.primer-muted`, `.primer-subtle` | Secondary and hint color |
| `.primer-accent` | Accent-colored text. Not a fill. |
| `.primer-success`, `.primer-warning`, `.primer-error`, `.primer-info` | Status color on text |
| `code`, `kbd`, `.primer-mono` | Mono stack at the small size |

Color, space, radius, and motion stay as custom properties (`--primer-color-canvas`, `--primer-space-4`, and the rest). Use them in the app's own CSS. Do not expect a button, list, dialog, or shell class.
