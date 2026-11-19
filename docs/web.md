# Web usage

Primer supplies semantic custom properties, foundation styles, and interaction guidance. Applications own their components, framework, data, and workflows. The catalog's working examples are references to adapt, not controls to import.

## Use the foundations

Serve the generated tokens, authored type styles, and bundled fonts with their relative paths preserved:

```html
<link rel="stylesheet" href="/dist/tokens.css">
<link rel="stylesheet" href="/styles/type.css">
```

Set data-primer-theme="system" on the document root and class="primer" on the application root. Explicit light and dark appearances remain available. Bare package exports remain supported for existing bundler consumers; new consumers can use hosted static files or a delivered foundation copy without depending on Primer's checkout.

```css
.application-panel {
  background: var(--primer-color-background-base);
  color: var(--primer-color-text-base);
  padding: var(--primer-space-base);
  border-radius: var(--primer-shell-radius-panel);
}
```

## Appearance and roles

Orange is the default accent. Set data-primer-accent to brown, violet, green, amber, or blue on the same scope to choose an alternative. Pair color.accent.fill and color.accent.on-fill; use color.accent.base for text and icons. Red is reserved for critical actions.

The document/card and inner canvas use color.background.*. The outer workspace uses color.shell.*. Use necessary borders and decorative separators deliberately. [Fable-derived foundations](fable-foundations.md) records the source choices and contrast adjustments.

Use [type rules](type.md), [desktop foundations](desktop.md), and [component guidance](component-guidance.md) for layout and behavior. A component recipe specifies states and interactions; applications implement it. [Icon motion](icon-motion.md) includes a copyable activation recipe with application-owned artwork loading.

## Existing badge compatibility

The existing primer-badge browser runtime and hosted/offline delivery remain supported. It supplies no new control library and is independent of the catalog's animation player. See [elements](elements.md) for its API, readiness, and release paths.
