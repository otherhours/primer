# Web usage

Include both CSS files in this order:

```html
<link rel="stylesheet" href="/inkline/dist/tokens.css">
<link rel="stylesheet" href="/inkline/styles/web.css">
<body class="il-root" data-inkline-theme="dark">
  <button class="il-button" type="button">Create project</button>
</body>
```

Place the theme attribute on `<html>` when using dialogs appended to `<body>`. For isolated themed panels, assign the same theme to dialogs outside that panel. Host apps own theme persistence and system preference selection. No styles apply to unrelated elements except the token variables on `:root`.

## Native component helpers

Import `src/web.mjs` or the package's `/web` export in a browser module. Helpers use `textContent` for string content; HTML strings are not interpreted. `content` arguments may be an explicit DOM node.

```js
import { createButton, createField, createAlert, createBadge,
         createTabs, createDialog, createList, createEmptyState,
         createKbd, createMenu } from '@inkline/design-system/web';
const field = createField({ label: 'Name', name: 'name', help: 'A short name.' });
app.append(field.element);
field.setError('This name is already taken.');
field.setError('');

app.append(createTabs([
  { label: 'Overview', content: 'Project details' },
  { label: 'Activity', content: 'Recent changes' }
], { label: 'Project sections' }));

const dialog = createDialog({
  title: 'Delete workspace?',
  content: 'This will remove the workspace.',
  confirmLabel: 'Delete workspace',
  onConfirm: async () => { await deleteWorkspace(); }
});
document.body.append(dialog.element);
app.append(createButton({ label: 'Delete workspace', variant: 'danger', onClick: () => dialog.open() }));
```

`onConfirm` may return `false` to keep the dialog open. Rejection shows a generic error and re-enables confirmation. Escape/cancel dismisses it. The native dialog owns focus containment; Inkline returns focus to the opener. Apps must explain consequences and own authorization for destructive actions.

Button variants: `primary` (brown fill, white label), `secondary` / `surface`, `subtle`, `outline`, `ghost` / `plain` (accent text), and `danger` (danger fill, white label). Sizes: `md` (40px) and `sm` (32px). Status tones: `success`, `warning`, `error`, `info`. Use `live: true` on alerts only for newly added asynchronous feedback; static content should not be repeatedly announced.

`createList` builds a 32px listbox. `createEmptyState` requires a title and takes one action node. `createKbd` renders a shortcut chip as text. `createMenu` opens on click or ArrowDown and closes on Escape, returning focus to the trigger. See [patterns](patterns.md) for the shell, list, and empty-state composition.

## HTML patterns

Available classes include `.il-card`, `.il-row`, `.il-stack`, `.il-label`, `.il-input`, `.il-textarea`, `.il-select`, `.il-checkbox`, `.il-help`, `.il-error`, `.il-badge`, `.il-alert`, `.il-table-wrap`, `.il-table`, `.il-progress`, `.il-code`, `.il-kbd`, `.il-shell`, `.il-sidebar`, `.il-main`, `.il-rail`, `.il-nav`, `.il-list`, `.il-list-item`, `.il-empty`, `.il-menu`, `.il-toasts`, and `.il-sr-only`.

Style classes do not add semantics. Supply actual `<label for>`, table captions/headers, button types, field descriptions, and progress labels. Framework components can render these native patterns directly. A disabled button is unavailable; a busy action also needs `aria-busy="true"` and an informative label such as “Saving…”.

For validation, connect error text using `aria-describedby`, set `aria-invalid`, and move focus only when useful. `createField().setError()` handles these attributes and native custom validity; clear errors on user edits so native validation does not block a correction.

## Browser support

The catalog and helpers target modern evergreen browsers with native `<dialog>`, modules, CSS variables, and IntersectionObserver. Older browsers need host-app polyfills. No full browser compatibility matrix or assistive-technology certification is claimed.
