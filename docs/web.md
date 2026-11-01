# Web usage

Primer supplies custom properties, type rules, and initial Web Components. Use the foundations below independently, or see [elements and delivery](elements.md) for hosted browser files and local offline copies. Applications own data, persistence, workflows, and layout; Primer owns the documented interaction and appearance of its shipped elements.

```js
import '@hyugin/primer/tokens.css';
import '@hyugin/primer/type.css';
document.documentElement.dataset.primerTheme = 'dark';
```

Add `.primer` to your application root. Use semantic color roles in your own CSS:

```css
.app-panel {
  background: var(--primer-color-background-strong);
  color: var(--primer-color-text-base);
  padding: var(--primer-space-base);
  border: 1px solid var(--primer-color-border-subdued);
  border-radius: var(--primer-radius-base);
}
```

## Theme and type

Set `data-primer-theme="light"` or `"dark"` on `<html>`. To change the accent, set `data-primer-accent` to `green`, `amber`, or `blue` on the same element; brown is the default. Red is reserved for critical actions. Keep filled controls paired with `color.accent.on-fill` and `color.accent.fill`. Use `color.accent.base` for text emphasis. See [type rules](type.md) and [accessibility](accessibility.md).

## Plain HTML

Serve `dist/tokens.css`, `styles/type.css`, and the bundled font while preserving their relative paths. Open the included basic example at `/examples/basic-app.html` on the docs server. Bare package imports require a bundler.

Component consumers do not need a Primer npm dependency. The hosted loader selects one immutable runtime and its matching scoped theme stylesheet; offline consumers copy that release and load the local runtime directly. Existing CSS imports and terminal exports remain supported. See [elements](elements.md) for readiness, versioning, and the initial badge API.
