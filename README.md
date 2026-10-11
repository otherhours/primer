<p align="center"><img src="assets/brand/primer-mark-dark.svg" alt="Primer printing block" height="120"></p>

# Primer

One visual vocabulary for web apps, terminal apps, and scripts. Sand neutrals, one brown accent, and Outfit. Primer supplies **DTCG tokens and CSS type rules**; applications own their components and behavior.

The documentation site uses **Astro + Starlight**: search, navigation, theme selection, code snippets, visual specimens, and an interactive token explorer. There is no hosted presentation account to configure.



## Browse prototypes without a server

Open [`index.html`](index.html) directly in your browser (double-click it in Finder). The prototype library collects all Tally concepts, the eight Sunsama workbench directions, all eight Today board layouts adapted to the same shell, both versions of the commitment-history studies, and Primer’s visual studies.

Search or filter the list, preview a study on the same page, switch to a 390px narrow preview, or choose **Open full page**. Each selection has a bookmarkable hash, such as `index.html#sunsama-agenda`. The existing HTML, CSS, JavaScript, and assets stay in their original folders; keep the repository together when copying it. No installation, build, or server is needed for these prototypes. Some studies use optional Google Fonts; their fallback fonts work without a network connection. Demo persistence depends on the browser’s local-file storage support.

All Tally prototypes live under `prototypes/`: `concept/` contains the original concept app, `workbench/` contains the shared Sunsama workspace and Today layout implementation, and `commitments/` contains the commitment-history studies. Run `npm run prototypes` after editing `prototypes/studies.mjs`; the launcher at `prototypes/index.html` forwards to the library, and layout entry pages also sit directly in `prototypes/`.

The Astro documentation site below still uses its own development server.

## Run locally

Use Node **22.12+** (CI uses Node 24) and npm. From this repository:

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Astro, normally **http://localhost:4321/**. Keep the process running; `Ctrl+C` stops it. Use `PORT=4322 npm run dev` to choose another port.

The dev command builds tokens and copies canonical guides before starting Astro. It checks token, guide, type-rule, and brand changes every second; Astro hot-reloads site edits. Core token generation and terminal adapters have no runtime dependencies. Documentation development requires the installed dev dependencies.

- **Foundations:** color, type, spacing, shape, and actual terminal output.
- **Token explorer:** search/filter the generated contract, compare dark and light, inspect aliases, and copy CSS variables.
- **Guides:** web and terminal integration, accessibility, dashboards, token authoring, and contributions.
- **Brand assets:** the current printing block SVG downloads.
- **Site inspiration:** [research and references](catalog/src/content/docs/project/inspiration.md).

Open **http://localhost:4321/examples/basic-app.html** for the standalone type example. Site search is indexed during production builds; use the production preview below to test search.

## Build and deploy the site

```sh
npm run docs:build
npm run docs:preview
```

This builds a root-hosted site into `site/`. For GitLab Pages:

```sh
npm run pages
PRIMER_SITE_BASE=/primer/ npm run docs:preview
```

Open the printed preview URL with `/primer/` appended. `npm run pages` defaults to the `/primer/` base. Override `PRIMER_SITE_BASE` for a different project path. Set `PRIMER_SITE_URL` to the production origin when using another domain.

[The GitLab pipeline](.gitlab-ci.yml) runs on branch pushes, merge requests, and **Build > Pipelines > New pipeline**. It installs lockfile dependencies with Node 24 from `mise.toml`, checks token freshness and Node/Python adapters, and builds the site. On the default branch, the `pages` job publishes `site/` directly with `pages.publish` to GitLab Pages at `https://hyugin.gitlab.io/primer/`.

Enable the `macos` shell runner for this project. In **Deploy > Pages**, turn off **Use unique domain** so the deployment uses the configured `/primer/` project path. A local build does not publish the site.

See the [deployment setup](docs/deployment.md).

## Edit documentation

| Location | Maintain here |
| --- | --- |
| `docs/*.md` | Canonical usage, principles, and integration guides |
| `catalog/src/content/docs/` | Foundation MDX, homepage, brand page, dashboard specimens, and research |
| `catalog/src/components/` | Documentation specimens and token explorer |
| `catalog/src/styles/custom.css` | Primer's Starlight appearance |
| `catalog/astro.config.mjs` | Navigation, site origin, and hosting base |
| `tokens/source.json` | Canonical DTCG token decisions |
| `styles/type.css` | Application type rules |

The build copies `docs/*.md` into ignored Starlight guide pages and rewrites guide links. Edit the originals in `docs/`, not generated `catalog/src/content/docs/guides/` or `catalog/public/`. Specimens read the generated themes and DTCG source directly; there is no second token list to update.

## Design skills and reviews

The repository includes [Brad Frost's six design skills](https://github.com/bradfrost/skills) and a local `primer-design` skill for Primer's token-and-type scope. Use them for design-system and product inspections, token architecture, adoption plans, ASCII wireframes, and page conversion. Complete supporting references and the upstream MIT notice are retained in `skills/`; `.agents/skills/` links make the skills discoverable in project sessions.

See [design skills and example prompts](docs/design-skills.md) and [design review conventions](docs/design-review.md). Run `npm run skills:check` to verify the imported copies and discovery links.

## Change tokens

```sh
npm run build
npm run verify
```

Edit `tokens/source.json`, then rebuild; commit source and generated `dist/` outputs together. Dark and light semantic roles alias the shared palette. Dimensions use structured DTCG values; terminal spacing uses cells. See [token authoring](docs/tokens.md).

```json
"accent": {
  "$type": "color",
  "$value": "{global.palette.brown.300}"
}
```

Review related foreground/background roles and both themes. CSS-only overrides do not update terminal or integration exports.

## Use in a web app

```sh
npm install "$HOME/repos/primer"
```

```js
import '@primer/design-system/tokens.css';
import '@primer/design-system/type.css';
document.documentElement.dataset.primerTheme = 'dark';
```

Add `.primer` to your app root. Use variables in application-owned CSS:

```css
.app-panel {
  background: var(--primer-color-raised);
  color: var(--primer-color-text);
  padding: var(--primer-space-4);
}
```

Plain HTML can serve `dist/tokens.css`, `styles/type.css`, and the bundled font with their relative paths preserved. See [web usage](docs/web.md), [type rules](docs/type.md), and [accessibility](docs/accessibility.md).

## Use in terminal apps and scripts

```sh
npm run demo:terminal
node examples/terminal.mjs --color
NO_COLOR=1 npm run demo:terminal
python3 examples/script.py
```

```js
import { createTerminal } from '@primer/design-system/terminal';
const ui = createTerminal({theme: 'dark', columns: process.stdout.columns || 80});
console.log(ui.status('Build complete.', 'success'));
console.log(ui.table(['PROJECT', 'STATE'], [['Primer', 'Ready']]));
```

The Node adapter returns strings. It respects terminal capabilities and `NO_COLOR`, with ASCII fallbacks. A TUI framework owns interaction and redraws. Other languages can read `dist/themes.json` using keys such as `color.text` and `terminal.space.medium`.

The Python adapter lives in `src/primer.py` and reads the adjacent `dist/` directory; it is not a pip package. See [terminal usage and limitations](docs/terminal.md).

## Verify

```sh
npm run verify
python3 -m unittest discover -s tests -p 'test_*.py'
npm run pages
```

Core checks cover generated output freshness, aliases, contrast, terminal color modes, Unicode widths, and narrow layouts. The static site build also produces Pagefind search. Review desktop/mobile, both themes, token search and copy, site search, and the real terminal demo when changing visual foundations.

## Screenshots

The documentation captures were refreshed October 7, 2026, before restoring the selected printing-block logo. They are manual snapshots and still show the previous mark:

| Capture | Viewport |
| --- | --- |
| [Dark desktop](docs/screenshots/catalog-dark.jpg) | 1440 × 1000 |
| [Light desktop](docs/screenshots/catalog-light.jpg) | 1440 × 1000 |
| [Light mobile](docs/screenshots/catalog-mobile.jpg) | 390 × 844 |
| [Basic app](docs/screenshots/basic-app.jpg) | 1000 × 760 |

To refresh, run the site, select a theme, set your browser's responsive viewport, and capture the page. Save actual JPEGs under these filenames (changing an extension does not convert an image). Review wrapping and overflow before committing. Terminal screenshots should come from your actual terminal; browser specimens do not verify its palette or font.

## Identity and optional integrations

Primer uses the selected **printing-block A** logo: carved braces and a token inside a printing block. The [SVG master](assets/brand/primer-mark.svg) preserves its original evergreen and apricot colors. The authoritative geometry and shared Tally/Wick assets live in `packages/brand/`; edit `packages/brand/src/printing-block.mjs` to change the mark.

Supernova exports remain optional. Follow the [integration guide](docs/supernova.md) to configure credentials, mapping, and the dry run. The documentation site does not require Supernova or zeroheight.

The package is private at version 0.1.0. Before publishing a package, choose its registry identity, license, and release policy. Updating Primer does not automatically install it into other apps.

## Troubleshooting

| Symptom | Action |
| --- | --- |
| Site cannot start | Check Node 22.12+ and run `npm ci`. |
| Port is occupied | Use `PORT=4322 npm run dev`; open the printed URL. |
| Search unavailable in dev | Build and run the production preview. |
| Pages preview is missing assets | Set `PRIMER_SITE_BASE=/primer/` for both build and preview. |
| Token changes fail checks | Fix invalid aliases or contrast, then rebuild. |
| Generated files are stale | Run `npm run build` and commit the outputs. |
| A guide edit disappears | Edit canonical `docs/*.md`, not generated guide copies. |
| Terminal has no color | Check redirected output, `NO_COLOR`, and terminal capabilities. |

## Today layout studies

The eight Today board studies now use the shared Sunsama workspace in `prototypes/workbench/workbench-sunsama.html`. Existing `prototypes/*.html` study links open the matching layout automatically. Choose **Today layout** entries in the shell’s study selector to compare them against the feature studies. Tasks, completion, working sessions, channels, dates, and the backlog share the same persistent demo data. **Today** shows the selected layout; **Home**, **Focus**, and the calendar view remain available from the shell.

Wider Board and Split Focus place tasks beside a full timeline; Task-led Board uses a compact schedule; Quiet Split separates chosen work from other tasks; Flow Lanes groups active, ready, and later work; Agenda Ribbon puts sessions across the top; Day Cockpit adds a daily overview; Quiet Cockpit combines chosen work, rhythm, backlog, and a reflection note. Reflection notes save locally per day. Calendar appointments are illustrative; task working sessions are editable.
