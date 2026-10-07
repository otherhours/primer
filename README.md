# Primer

<picture>
<<<<<<< Updated upstream
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/primer-lockup-dark.svg">
  <img src="assets/brand/primer-lockup-light.svg" alt="Primer Splitquill logo" width="320">
=======
  <source media="(prefers-color-scheme: dark)" srcset="packages/brand/assets/primer/lockup-dark.svg">
  <img src="packages/brand/assets/primer/lockup-light.svg" alt="Primer printing-block logo with carved braces and a token" width="320">
>>>>>>> Stashed changes
</picture>

Style tokens and CSS type rules for web apps, plus resolved themes for terminal output. No shared components. Dark and light themes, Outfit, and a local catalog of the tokens and type scale.

The palette is sand neutrals with a single brown accent and Outfit for type. Dark is the product theme. The DTCG 2025.10 token document is the source of truth; generated files carry the same decisions into your apps and Supernova.

![Primer catalog in dark mode](docs/screenshots/catalog-dark.jpg)

## What's in this guide

- [Run the localhost catalog](#run-the-localhost-catalog)
- [Run the basic web app](#run-the-basic-web-app)
- [Understand the system](#understand-the-system)
- [Change colors and other tokens](#change-colors-and-other-tokens)
- [Use Primer in another web app](#use-primer-in-another-web-app)
- [Use Primer in terminals and scripts](#use-primer-in-terminals-and-scripts)
- [Run the checks](#run-the-checks)
- [Screenshots and visual review](#screenshots-and-visual-review)
- [Connect Supernova](#connect-supernova)
- [Commands and troubleshooting](#commands-and-troubleshooting)

## Run the localhost catalog

**Requirements:** Node.js 22 or newer, with npm. Node 24 is used in CI. Python 3 is only needed for the Python adapter and its tests. The core system has no npm dependencies, so you can run it without `npm install`.

Check what is installed:

```sh
node --version
npm --version
python3 --version  # Optional unless you use the Python adapter
```

Start the catalog:

```sh
cd ~/repos/primer
npm run build
npm run dev
```

Keep that terminal running, then open [http://localhost:4321](http://localhost:4321) in a browser. The server prints the URL when ready.

The catalog lets you:

- Switch between light and dark themes.
- Review color roles, typography, and spacing.
- Try buttons, field validation, keyboard tabs, and confirmation dialogs.
- Inspect statuses, tables, progress, and Unicode/ASCII terminal previews.

**Stop the server:** press `Ctrl+C` in the terminal that started it. Run `npm run dev` again whenever you want to reopen the catalog.

**Use another port:** if 4321 is occupied, run:

```sh
PORT=4322 npm run dev
```

Then use `http://localhost:4322` for every URL below. The server listens on `127.0.0.1`; this is a local preview, not a deployment or a LAN server.

**Refresh after edits:** there is no hot reload or token watcher. Run `npm run build` after token changes, then reload the browser. Edits to HTML, CSS, or JavaScript only need a browser reload.

## Run the basic web app

With the same server running, open [the basic app](http://localhost:4321/examples/basic-app.html).

![Basic Primer app with local success feedback](docs/screenshots/basic-app.jpg)

The example lives in [`examples/basic-app.html`](examples/basic-app.html). It loads the token stylesheet and the type rules, then sets display, heading, body, muted, and mono text. It does not include components.

Every web page needs the theme attribute, the token variables, and the type rules:

```html
<html lang="en" data-primer-theme="dark">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>My Primer app</title>
    <link rel="stylesheet" href="/dist/tokens.css">
    <link rel="stylesheet" href="/styles/type.css">
  </head>
<<<<<<< Updated upstream
  <body class="primer">
    <h1>Companies</h1>
    <p class="primer-muted">Secondary copy.</p>
  </body>
=======
  <body class="primer-root">...</body>
>>>>>>> Stashed changes
</html>
```

These `/dist` and `/styles` paths work on Primer's preview server. In another app, import the files through your bundler or serve them from your own assets directory.

## Understand the system

```text
tokens/source.json (DTCG 2025.10)   ← edit the shared design decisions
        │
        └── npm run build
                ├── dist/tokens.css          → web variables
                ├── dist/themes.json         → resolved values for TUIs/scripts
                ├── dist/tokens-studio.json  → Supernova/Tokens Studio
                └── dist/tokens.dtcg.json    → canonical DTCG copy
```

| Layer | What it owns | Where to edit |
| --- | --- | --- |
| Foundations | Palette, spacing, font stacks, radii, motion, terminal cell sizes | `tokens/source.json` → `global` |
| Terminal symbols | ASCII/Unicode symbol strings outside standard token types | `tokens/source.json` → `$extensions.io.primer.terminalSymbols` |
| Semantic themes | Canvas, text, accent, focus, borders, success/warning/error/info | `tokens/source.json` → `dark` / `light` |
<<<<<<< Updated upstream
| Type | Outfit scale and text colors. Not components | `styles/type.css` |
=======
| Web components | Opt-in styles and native DOM behavior | `styles/web.css`, `src/web.mjs` |
>>>>>>> Stashed changes
| Terminal adapters | Output formatting, color capabilities, cell widths and script messages | `src/terminal.mjs`, `src/primer.py` |
| Catalog | Examples and visual reference | `catalog/` |

Use semantic names such as `color.error` instead of hardcoding a particular red in each app. The web uses pixels; the terminal uses cells. Status meanings and language are shared, while each surface owns its layout and input behavior.

<<<<<<< Updated upstream
Primer does not ship components. The app owns markup, layout, and behavior, and reads these tokens from its own CSS. The terminal adapter returns formatted strings. A full-screen TUI framework still owns input, focus, scrolling, redraws, and its event loop.
=======
Primer's terminal adapter returns formatted strings. A full-screen TUI framework still owns input, focus, scrolling, redraws, and its event loop. The web helpers are vanilla DOM components; framework apps can use the same CSS classes and native HTML patterns.
>>>>>>> Stashed changes

See [design principles](docs/design-principles.md), [type rules](docs/type.md), and [the token contract](docs/tokens.md).

## Change colors and other tokens

Open [`tokens/source.json`](tokens/source.json).

- `global.palette` contains structured DTCG sRGB colors: `colorSpace`, normalized `components`, and optional `alpha` (Primer uses opaque colors).
- `dark.color` and `light.color` assign semantic roles through aliases.
- `global.space`, `font`, `radius`, and `motion` define web foundations.
- `global.terminal` defines numeric cell spacing and widths. Symbol strings live in `$extensions.io.primer.terminalSymbols`.

For example, this semantic token uses a palette value:

```json
"accent": {
  "$type": "color",
  "$value": "{global.palette.brown.300}"
}
```

Replace that palette token’s `$value.components` or point the alias at a different existing color. RGB components range from 0 to 1; divide an ordinary RGB channel by 255. Dimensions use objects such as `{ "value": 4, "unit": "px" }`, rather than `"4px"` strings. See the [DTCG authoring examples](docs/tokens.md#authoring). Review `accentStrong` (hover) and `onAccent` (button text) alongside it. Light and dark can use different aliases.

After editing:

```sh
npm run build
npm run verify
```

Reload the catalog and inspect both themes. The checks will tell you if a change causes poor text/control contrast, invalid references, or stale outputs. Edit the source rather than generated `dist/` files.

For a quick web-only experiment, override variables after importing the styles:

```css
[data-primer-theme="dark"] {
<<<<<<< Updated upstream
  --primer-color-accent-fill: #976e4d;
  --primer-color-on-accent: #ffffff;
=======
  --primer-color-accent: #c4b5fd;
  --primer-color-on-accent: #10131a;
>>>>>>> Stashed changes
}
```

CSS overrides do not update terminal themes or Supernova exports. Move a design you want to keep into `tokens/source.json` and rebuild.

## Use Primer in another web app

From an existing npm app, install the local repository:

```sh
npm install "$HOME/repos/primer"
```

In a bundler-based app, import the styles in order:

```js
import '@primer/design-system/tokens.css';
<<<<<<< Updated upstream
import '@primer/design-system/type.css';

document.documentElement.dataset.primerTheme = 'dark';
document.querySelector('#app').classList.add('primer');
=======
import '@primer/design-system/web.css';
import { createButton, createField } from '@primer/design-system/web';

const app = document.querySelector('#app'); // Your page supplies this container.
app.classList.add('primer-root');
document.documentElement.dataset.primerTheme = 'dark';
const field = createField({ label: 'Project name', name: 'project', required: true });
app.append(field.element, createButton({ label: 'Create project' }));
>>>>>>> Stashed changes
```

Plain HTML apps can serve the two stylesheets, as the type example does. Bare package imports need a bundler or import-map setup; a browser cannot resolve npm package names on its own.

<<<<<<< Updated upstream
Use the custom properties in the app's own CSS. Primer does not provide button, field, list, or dialog classes.
=======
React, Vue, Svelte, and server-rendered apps can render native elements using `.primer-button`, `.primer-card`, `.primer-input`, and the other classes. The supplied helpers are an optional vanilla adapter, not framework wrappers. Keep real labels, button types, error associations, and keyboard behavior when building your own components.
>>>>>>> Stashed changes

See [type rules](docs/type.md) and [accessibility expectations](docs/accessibility.md).

## Use Primer in terminals and scripts

### Run the included examples

From the Primer repo:

```sh
npm run demo:terminal                  # Automatic color detection
node examples/terminal.mjs --color     # Explicit truecolor demo
NO_COLOR=1 npm run demo:terminal        # No ANSI colors
python3 examples/script.py             # Python example
```

The Node example shows a panel, table, statuses, and progress. The Python example sends success to stdout and its warning to stderr.

### Add it to a Node script or TUI

After the local npm install above, use an ES module (`.mjs` or a package with `"type": "module"`):

```js
import { createTerminal } from '@primer/design-system/terminal';

const ui = createTerminal({ theme: 'dark', columns: process.stdout.columns || 80 });
console.log(ui.status('Build complete.', 'success'));
console.log(ui.table(['PROJECT', 'STATE'], [['Primer', 'Ready']]));
console.log(ui.progress(3, 4, { label: 'Build' }));
```

Use `theme: 'light'` for a light terminal background. Color modes are `truecolor`, `256`, `16`, and `none`; Unicode decoration has ASCII alternatives. Auto detection respects `NO_COLOR` and redirected output. See [terminal capabilities and limitations](docs/terminal.md).

### Add it to Python or another language

For a quick Python check from the repo:

```sh
PYTHONPATH=./src python3 -c 'from primer import Terminal; print(Terminal().status("Ready", "success"))'
```

Keep `src/primer.py` beside the repository's `dist/` directory when using that adapter; it reads the generated theme file by location. There is no pip package yet.

Other languages/frameworks can load `dist/themes.json` directly. It has `dark` and `light` objects with keys like `color.text`, `color.canvas`, `color.error`, and `terminal.space.medium`.

For machine-readable output, let your app emit clean JSON on stdout and diagnostics on stderr. Apps own their exit codes and interaction loop; styling should not change those contracts.

## Run the checks

```sh
npm run verify
python3 -m unittest discover -s tests -p 'test_*.py'
```

`npm run verify` checks generated-file freshness and runs the Node tests, including alias propagation, color contrast, ANSI/NO_COLOR behavior, Unicode widths, and narrow-terminal rendering. Python checks are a separate command.

The GitHub workflow runs Node/Python checks and the terminal example.

For manual review, switch the catalog between light and dark and read the type scale at a narrow width. See the [verification record](docs/verification.md) and the [contribution guide](docs/contributing.md).

## Screenshots and visual review

The README images are actual catalog captures from October 5, 2026. They are snapshots, not generated automatically when tokens change.

| Screenshot | Theme | Viewport |
| --- | --- | --- |
| [Desktop dark](docs/screenshots/catalog-dark.jpg) | Dark | 1440 × 1000 |
| [Desktop light](docs/screenshots/catalog-light.jpg) | Light | 1440 × 1000 |
| [Mobile](docs/screenshots/catalog-mobile.jpg) | Light | 390 × 844 |
| [Basic app](docs/screenshots/basic-app.jpg) | Dark | 1000 × 760 |

![Primer catalog in light mode](docs/screenshots/catalog-light.jpg)

<details>
<summary>Mobile preview</summary>

<img src="docs/screenshots/catalog-mobile.jpg" alt="Primer catalog in light mode at a mobile viewport" width="390">

</details>

### Refresh the screenshots

1. Run `npm run build`, then `npm run dev` if the server is not already running.
2. Reload the catalog, return to Overview, and choose the desired theme.
3. Use your browser's responsive viewport controls to review desktop (1440 × 1000) and mobile (390 × 844). These are viewport dimensions, not the whole browser window.
4. Capture the page with your browser's screenshot feature, or use your operating system's screenshot tool. On macOS, `Shift+Command+5` opens capture controls; `Shift+Command+4` lets you select a region. An OS capture will include whatever region you select and may not match the viewport dimensions exactly.
5. Save updated images under `docs/screenshots/`, keeping the README's filenames or updating its links. Use `.jpg` for JPEG and `.png` for PNG; renaming the extension does not convert the image.
6. Inspect type size, text wrapping, and horizontal overflow before committing.

For a terminal screenshot, run the Node example in your actual terminal and capture that window. Also review plain output with `NO_COLOR=1`; a web terminal preview does not verify your terminal's font, palette, or background.

## Connect Supernova

The export and mapping are included; the account connection is not configured. Supernova's official CLI 2.3.3 accepted the local payload/settings during initial verification. Live sync still needs your credentials and target design system.

1. In Supernova, select/create a design system with a `Default` brand and a `Light` theme, or edit `integration/supernova.settings.json` to match your existing names.
2. Install the CLI version checked with this repo:

   ```sh
   npm install --global @supernovaio/cli@2.3.3
   ```

3. Supply `SUPERNOVA_API_KEY` and `SUPERNOVA_DESIGN_SYSTEM_ID` through your shell environment or secret manager. The sync script does not automatically read `.env` files.
4. Build, verify, and run the initial dry run:

   ```sh
   npm run build
   npm run verify
   npm run supernova:sync
   ```

5. After a successful dry run, change `settings.dryRun` to `false` in the mapping file and rerun the sync to write the tokens to Supernova.

Dark maps to the brand's base values; light maps to its `Light` theme. Keep credentials out of Git. The full [Supernova setup guide](docs/supernova.md) covers mapping, Tokens Studio alternatives, official references, and remote verification limits.

## Commands and troubleshooting

Run these from `~/repos/primer`:

| Command | Purpose |
| --- | --- |
| `npm run build` | Regenerate all token outputs |
| `npm run dev` | Run the catalog/basic-app server on port 4321 |
| `PORT=4322 npm run dev` | Run the preview on another port |
| `npm run check` | Reject missing or stale generated artifacts |
| `npm test` | Run Node tests |
| `npm run verify` | Run artifact freshness and Node tests |
| `npm run demo:terminal` | Show the Node terminal example |
| `python3 examples/script.py` | Show the Python example |
| `python3 -m unittest discover -s tests -p 'test_*.py'` | Run Python tests |
| `npm run supernova:sync` | Run the configured dry/live token sync |

| Symptom | What to do |
| --- | --- |
| `node` or `npm` not found | Install/activate Node 22+ using your preferred Node setup; reopen the terminal and check the versions. |
| Browser cannot reach localhost | Keep `npm run dev` running; use the URL/port printed by the server. |
| `EADDRINUSE` | Use `PORT=4322 npm run dev`, or stop the preview you previously started with `Ctrl+C`. |
| Colors don't update | Rebuild after token edits, then reload the page. Check whether a CSS override is masking the new value. |
| `Stale generated file` | Run `npm run build`, then `npm run verify`. |
| Contrast check fails | Adjust the relevant foreground/background pair in both themes, then rebuild and verify. |
| HTML opened from disk looks broken | Use the localhost URL; absolute asset paths and modules expect the preview server. |
| Bare package import fails in a browser | Use a bundler for npm imports, or serve the files and import them by URL like the basic app. |
| Terminal output has no color | Check `NO_COLOR`, TTY/redirected output, and terminal capabilities; `--color` explicitly enables the demo's truecolor output. |
| Python cannot find `primer` | Run the included example or add the repo's `src/` directory to your Python import path. |
| Supernova CLI/credentials missing | Follow the setup guide, configure the two environment variables, and verify the CLI is available. |

## Printing-block identity

The selected logo is printing-block variant A: one master pattern carried into different applications. The carved `{ }` points to CSS declarations and DTCG token definitions; the token between them represents a reusable design decision. Evergreen and apricot connect the mark to Tally and Wick.

<<<<<<< Updated upstream
- [`primer-mark.svg`](assets/brand/primer-mark.svg): transparent vector mark using `currentColor`, suitable for inline SVG or `<use>`.
- [`primer-mark-light.svg`](assets/brand/primer-mark-light.svg) / [`primer-mark-dark.svg`](assets/brand/primer-mark-dark.svg): fixed charcoal and brown versions for image embeds. “Light” and “dark” name the intended background theme.
- [`primer-lockup-light.svg`](assets/brand/primer-lockup-light.svg) / [`primer-lockup-dark.svg`](assets/brand/primer-lockup-dark.svg): mark and wordmark presentation plates. The mark uses paths; the wordmark uses a system font stack rather than outlined lettering.
- [`favicon.svg`](assets/brand/favicon.svg): compact dark tile for the browser tab.
=======
The SVG follows the selected A’s original silhouette, brace contours, and token angle, with flat colors replacing the generated texture. [Compare the original and SVG](assets/brand/printing-block-review/comparison.png).
>>>>>>> Stashed changes

The editable geometry is in [`packages/brand/src/printing-block.mjs`](packages/brand/src/printing-block.mjs). The generated [SVG master](assets/brand/printing-block.svg), [monochrome mark](assets/brand/printing-block-mono.svg), icons, and wordmarks are part of the [brand package](packages/brand/README.md). The design system is named **Primer** (pronounced “prim-er”).

![Tally, Wick and Primer logos](packages/brand/preview.png)

- [Download the asset pack](assets/brand/hyugin-brand-assets.zip).
- [Preview the identity in the catalog](http://localhost:4321/#branding) or [browse exports](http://localhost:4321/packages/brand/index.html).
- [Manifest](packages/brand/manifest.json) and [brand palette](packages/brand/tokens.json).
- [Earlier logo exploration](assets/brand/primer-studies/README.md).

The catalog and README use the printing-block logo. Tally and Wick exports are derived from their existing repository SVG masters. Their application repositories were not modified. Interface tokens remain separate from the brand illustration palette. Wordmark SVGs use live text, while PNGs preserve the rendered appearance.

## Repository map

| Path | Purpose |
| --- | --- |
| `packages/brand/` | Shared Tally, Wick and Primer branding assets |
| `tokens/source.json` | Canonical DTCG 2025.10 source of truth |
| `dist/` | Generated CSS, resolved themes, Tokens Studio and DTCG exports |
| `styles/type.css` | CSS type rules |
| `src/terminal.mjs` | Node terminal renderer |
| `src/primer.py` | Python script adapter |
| `catalog/` | Interactive design-system catalog |
<<<<<<< Updated upstream
| `assets/brand/` | Splitquill vector mark, wordmark plates and favicon |
| `examples/basic-app.html` | Type specimen |
=======
| `assets/brand/` | Shared brand download archive and earlier logo studies |
| `examples/basic-app.html` | Runnable basic web app |
>>>>>>> Stashed changes
| `examples/terminal.mjs`, `examples/script.py` | Runnable terminal/script examples |
| `docs/` | Principles, APIs, accessibility, integration, verification and screenshots |
| `tests/` | Node and Python tests |
| `integration/supernova.settings.json` | Supernova mapping and dry-run setting |
| `.github/workflows/verify.yml` | CI checks |

<<<<<<< Updated upstream
The package is private at version 0.1.0. `@primer/design-system` is a local working name; registry availability is unverified. Before publishing, choose a final package identity, license, and release policy. Updating the design system does not automatically install it into your existing apps or deploy a website.
=======
The package is private at version 0.1.0. `@primer/design-system` is the private local package identity. Before publishing, verify registry availability and choose a license and release policy. Updating the design system does not automatically install it into your existing apps or deploy a website.
>>>>>>> Stashed changes
