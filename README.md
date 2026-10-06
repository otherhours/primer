# Inkline

One design language for web apps, terminal UIs, and scripts. Raven adjacent, quietly expressive, and built around semantic intent rather than a fixed palette.

Inkline is a local, dependency-free design system with editable tokens, light and dark themes, opt-in web styles, native DOM components, a Node terminal adapter, a Python script adapter, and Supernova-ready exports. The starting violet/ink palette is deliberately easy to replace.

## Start here

Node 22+ is required. No install is needed for the core system.

```sh
cd ~/repos/inkline
npm run build
npm run dev
```

Open **http://localhost:4321** for the interactive catalog. It includes live theme switching, inputs and validation, keyboard tabs, native confirmation dialogs, status patterns, tables, progress, and terminal previews.

```sh
npm run demo:terminal
node examples/terminal.mjs --color
python3 examples/script.py
npm run verify
```

For browser component regression checks, open `http://localhost:4321/tests/web.html` while the catalog server runs. See the [verification record](docs/verification.md) for coverage and limits.

## Change the colors

Edit `tokens/source.json`. `global.palette` contains raw colors; the `dark.color` and `light.color` sets assign semantic roles. Point `color.accent` at another palette value, or replace a palette color, then run `npm run build`. Run `npm run verify` to check readability and generated output. The catalog needs a browser reload after changes.

CSS overrides also work for experimenting without rebuilding:

```css
[data-inkline-theme="dark"] {
  --il-color-accent: #c4b5fd;
  --il-color-on-accent: #10131a;
}
```

## Use on the web

Load `dist/tokens.css`, then `styles/web.css`. Add `.il-root` to your app container and `data-inkline-theme="dark"` or `"light"` to the document. Styles are opt-in; there is no global reset or remote font dependency.

```js
import { createButton, createField } from './src/web.mjs';
const field = createField({ label: 'Project name', name: 'project', required: true });
document.querySelector('#app').append(field.element, createButton({ label: 'Create' }));
// field.setError('Choose a unique name.');
```

Use the same CSS classes in React, Vue, Svelte, or server-rendered HTML. The DOM helpers are an optional vanilla adapter, rather than framework-specific components. See [web usage](docs/web.md).

## Use in a terminal

```js
import { createTerminal } from './src/terminal.mjs';
const ui = createTerminal({ theme: 'dark' });
console.log(ui.status('Build complete.', 'success'));
console.log(ui.table(['NAME', 'STATE'], [['inkline', 'Ready']]));
```

The Node adapter supports panels, tables, statuses, progress, output width, color detection, and ASCII decoration. Python scripts can use `src/inkline.py`. Other languages and TUI frameworks can read the flattened `dist/themes.json` contract. See [terminal usage](docs/terminal.md).

## Supernova

`dist/tokens-studio.json` is a single-file Tokens Studio export with shared, dark, and light sets. `integration/supernova.settings.json` maps dark to the base values and light to a theme override. The sync wrapper starts in dry-run mode. See [setup and sync](docs/supernova.md).

Account authentication and a successful remote sync are still required before calling the integration connected.

## Repository map

| Path | Purpose |
| --- | --- |
| `tokens/source.json` | Editable source of truth |
| `dist/tokens.css` | Generated CSS variables |
| `dist/themes.json` | Resolved flat tokens for applications and TUIs |
| `dist/tokens-studio.json` | Generated Supernova/Tokens Studio interchange |
| `dist/tokens.dtcg.json` | Standards-oriented token export; symbols in a vendor extension |
| `styles/web.css` | Opt-in HTML component styles |
| `src/web.mjs` | Native DOM component helpers |
| `src/terminal.mjs` | Node terminal rendering adapter |
| `src/inkline.py` | Python script adapter |
| `catalog/` | Interactive reference and component gallery |
| `docs/` | Principles, contracts, accessibility, integration, contribution |
| `tests/` | Alias propagation, contrast, generated artifacts, terminal behavior |

The package is private at version 0.1.0. Use local paths or `npm install /absolute/path/to/inkline` in your application. Set a final package name and release policy before publishing; `@inkline/design-system` is a local working name, with registry availability unverified.
