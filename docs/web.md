# Web usage

Primer supplies custom properties and type rules. Your application owns components, layout, and behavior.

```js
import '@primer/design-system/tokens.css';
import '@primer/design-system/type.css';
document.documentElement.dataset.primerTheme = 'dark';
```

Add `.primer` to your application root. Use semantic color roles in your own CSS:

```css
.app-panel {
  background: var(--primer-color-raised);
  color: var(--primer-color-text);
  padding: var(--primer-space-4);
  border: 1px solid var(--primer-color-border-subtle);
  border-radius: var(--primer-radius-medium);
}
```

## Theme and type

Set `data-primer-theme="light"` or `"dark"` on `<html>`. Keep filled controls paired with `color.onAccent` and `color.accentFill`. Use `color.accent` for text emphasis. See [type rules](type.md) and [accessibility](accessibility.md).

## Plain HTML

Serve `dist/tokens.css`, `styles/type.css`, and the bundled font while preserving their relative paths. Open the included basic example at `/examples/basic-app.html` on the docs server. Bare package imports require a bundler.
