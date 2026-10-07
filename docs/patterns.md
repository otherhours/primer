# Patterns

These are the screens the design system is meant to assemble. Tokens and components stay generic; the patterns describe how a dense product app should use them.

Import the system, then build screens from these pieces rather than inventing a second visual language:

```js
import '@inkline/design-system/tokens.css';
import '@inkline/design-system/web.css';
import { createButton, createList, createEmptyState, createKbd, createDialog } from '@inkline/design-system/web';
```

Set `data-inkline-theme="dark"` on `<html>`. Dark is the product. Light is the same contract, not a second brand.

## App shell

Use `.il-shell` with three children: `.il-sidebar`, `.il-main`, `.il-rail`.

- Sidebar is `layout.sidebar` (240px). Main is fluid. The detail rail is `layout.rail` (320px).
- Drop the rail with `.il-shell--no-rail` when a screen has nothing to inspect.
- Below 960px the rail is hidden. Below 720px the sidebar is hidden until the shell has `data-sidebar="open"`. At wider widths, `data-sidebar="closed"` hides it.
- Navigation items are 32px rows in `.il-nav`. The current page uses `aria-current="page"` and accent text.

One primary button per surface. Everything else is `secondary`, `subtle`, `outline`, or `plain`.

## Dense lists

Rows are 32px, with no dividers. Hover uses `color.raised`. The selected row uses `color.accent` text, not an accent fill.

`createList` renders a listbox. Give every row a visible label. Put status in `meta` (tabular figures) and a shortcut in `kbd` when the row is directly reachable.

Do not add icons to rows unless the icon changes what the row does.

## Keyboard chips

`createKbd('N')` or `createKbd(['G', 'C'])` renders a mono chip. Put chips next to menu items, the primary action, and empty-state hints.

The app owns the actual shortcut. The chip only shows it. Do not steal shell or screen-reader keys.

## Empty states

Say what is missing and why, then offer one next action.

```js
createEmptyState({
  title: 'No companies yet',
  message: 'Add the first company. The list replaces this once it exists.',
  action: createButton({ label: 'Add company' })
});
```

Search with no matches is the same pattern: explain the empty result and offer a way back.

## Confirmation

Destructive or hard-to-undo work uses `createDialog`. Name the object in the title (`Delete Harbor & Co?`), state the consequence, and use a specific confirm label. Cancel is the safe default and takes initial focus.

`onConfirm` may return `false` to keep the dialog open after validation. A thrown error becomes a generic retry message; do not surface exception text.

## Status

Success, warning, error, and info are words plus color. Badges and alerts use the readable status colors. Danger buttons use `color.dangerFill` with white text, separate from the error text color, so both can meet contrast.

Say what happened, then the next useful action. Do not imply a filing or save succeeded when the app only updated local state.

## Reference screen

[`examples/basic-app.html`](../examples/basic-app.html) is the shell, list, rail, empty search, and add-company dialog running together. It is sample data in the browser. Use it as the starting structure for the product app.
