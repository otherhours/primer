<p align="center"><img src="assets/brand/primer-mark-dark.svg" alt="Primer printing plate" height="120"></p>

# Primer

**Live site:** [primer-opal.vercel.app](https://primer-opal.vercel.app/) · [Study library](https://primer-opal.vercel.app/studies/)

One visual vocabulary for web apps, terminal apps, and scripts. Sand neutrals, one brown accent, and Outfit. Primer supplies **DTCG tokens, CSS type rules, terminal adapters, and an initial Web Component runtime**. Primer owns shipped component appearance and interaction; applications own their data, workflows, and layouts.

The first component milestone proves hosted and local delivery with `<primer-badge>`. Online consumers can load browser files from the Primer host; Wick uses a matching local copy for offline use. The current default build produces a development distribution, without publishing a stable channel or deploying it. No npm publishing or private registry is required. The shared select and Fable integration remain planned work. See [Web Components and delivery](docs/elements.md) for the current API and [implementation plan](docs/web-component-plan.md) for later slices.

The documentation site uses **Astro + Starlight**: search, navigation, theme selection, code snippets, visual specimens, and an interactive token explorer. There is no hosted presentation account to configure.



## Find your work

Open the [hosted study library](https://primer-opal.vercel.app/studies/) or [`index.html`](index.html) directly in a browser. The library brings together studies across Notami, Commonplace, Tally, Daybook, Duet, Primer, and Fable, including interactive apps, layout alternatives, image mockups, and brand references.

Search by name, idea, tag, or source path. Filter by project, type, collection, and lifecycle; preview a study, switch to a narrow view, or open it full page. Each selection has a stable bookmark, such as `index.html#reading-room`. The source field tells you where to edit and lets you copy the path. The standalone library needs no installation, build, or server; keep the repository together when copying it.

| I want to… | Go here |
| --- | --- |
| Browse or compare prototypes and mockups | [Study library](index.html) |
| Find a project's files in my editor | [Project and source index](prototypes/README.md) |
| Understand the repository layout | [Repository map](docs/repository.md) |
| Add a prototype, mockup, or layout alternative | [Prototype guide](docs/prototypes.md) |
| Change tokens or typography | `tokens/*.yaml` and `styles/type.css` |
| Use or release a Web Component | [Elements and delivery](docs/elements.md) |
| Map Primer onto Tally or Notami | [Tally reference](docs/tally.md) and [Notami reference](docs/notami.md) |
| Work on brand masters | [Brand package](packages/brand/README.md) |
| Configure hosting | [Vercel deployment](docs/deployment.md) |

Library metadata lives in `prototypes/collections/<project>.mjs`. Run `npm run prototypes` after editing it to refresh the browser catalog and project index. Product implementation stays in each prototype's folder; shared Tally HTML source lives in `prototypes/_templates/`. See the repository map for authored versus generated files.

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
npm run site:build
npm run site:preview
```

This builds the documentation at `/` and the complete study library at `/studies/` into `site/`, including registered mockups and prototype runtime assets. The homepage and sidebar link directly to the library.

Vercel hosts the site. Run `npm run site:deploy` with your authenticated local Vercel CLI to build, check, and publish only the static site to `hyugin1/primer`. The command uses the project's existing production origin; set `PRIMER_SITE_URL` when deploying to a different domain. [`vercel.json`](vercel.json) also records the Astro build and `site/` output. The site defaults to root hosting.

[GitLab CI](.gitlab-ci.yml) continues to validate branch pushes and merge requests using Node 24 and Python 3.12. Jobs have no runner tag requirement; the shell runner must accept untagged jobs and provide `mise`. Its Pages publishing job and the Pages-specific build script have been removed. See [deployment setup](docs/deployment.md) for the Vercel project, Git connection, preview deployments, and retiring the former host.

## Edit documentation

| Location | Maintain here |
| --- | --- |
| `docs/*.md` | Canonical usage, principles, and integration guides |
| `catalog/src/content/docs/` | Foundation MDX, homepage, brand page, dashboard specimens, and research |
| `catalog/src/components/` | Documentation specimens and token explorer |
| `catalog/src/styles/custom.css` | Primer's Starlight appearance |
| `catalog/astro.config.mjs` | Navigation, site origin, and hosting base |
| `tokens/*.yaml` | Canonical token decisions |
| `styles/type.css` | Application type rules |

The build copies `docs/*.md` into ignored Starlight guide pages and rewrites guide links. Edit the originals in `docs/`, not generated `catalog/src/content/docs/guides/` or `catalog/public/`. Specimens read the generated themes. There is no second token list to update.

## Design skills and reviews

The repository includes [Brad Frost's six design skills](https://github.com/bradfrost/skills) and a local `primer-design` skill for Primer's foundations and shipped components. Use them for design-system and product inspections, token architecture, adoption plans, ASCII wireframes, and page conversion. Complete supporting references and the upstream MIT notice are retained in `skills/`; `.agents/skills/` links make the skills discoverable in project sessions.

See [design skills and example prompts](docs/design-skills.md) and [design review conventions](docs/design-review.md). Run `npm run skills:check` to verify the imported copies and discovery links.

## Change tokens

```sh
npm run build
npm run verify
```

Edit the YAML in `tokens/`, then rebuild; commit source and generated `dist/` outputs together. Dark and light roles alias the shared palette. Terminal spacing uses cells. See [token authoring](docs/tokens.md).

```yaml
color:
  accent:
    base: palette.brown.300
```

Review related foreground/background roles and both themes. CSS-only overrides do not update terminal or integration exports.

## Use in a web app

```sh
npm install "$HOME/repos/primer"
```

```js
import '@hyugin/primer/tokens.css';
import '@hyugin/primer/type.css';
document.documentElement.dataset.primerTheme = 'dark';
```

Add `.primer` to your app root. Use variables in application-owned CSS:

```css
.app-panel {
  background: var(--primer-color-background-strong);
  color: var(--primer-color-text-base);
  padding: var(--primer-space-base);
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
import { createTerminal } from '@hyugin/primer/terminal';
const ui = createTerminal({theme: 'dark', columns: process.stdout.columns || 80});
console.log(ui.status('Build complete.', 'success'));
console.log(ui.table(['PROJECT', 'STATE'], [['Primer', 'Ready']]));
```

The Node adapter returns strings. It respects terminal capabilities and `NO_COLOR`, with ASCII fallbacks. A TUI framework owns interaction and redraws. Other languages can read `dist/themes.json` using keys such as `color.text.base` and `terminal.space.base`. The role arguments `muted` and `error` still work.

The Python adapter lives in `src/primer.py` and reads the adjacent `dist/` directory; it is not a pip package. See [terminal usage and limitations](docs/terminal.md).

## Verify

```sh
npm run verify
python3 -m unittest discover -s tests -p 'test_*.py'
npm run site:build
```

Core checks cover generated output freshness, aliases, contrast, terminal color modes, Unicode widths, and narrow layouts. The static site build also produces Pagefind search. Review desktop/mobile, both themes, token search and copy, site search, and the real terminal demo when changing visual foundations.

## Screenshots

The documentation captures were refreshed October 7, 2026. They are manual snapshots and still show an earlier mark:

| Capture | Viewport |
| --- | --- |
| [Dark desktop](docs/screenshots/catalog-dark.jpg) | 1440 × 1000 |
| [Light desktop](docs/screenshots/catalog-light.jpg) | 1440 × 1000 |
| [Light mobile](docs/screenshots/catalog-mobile.jpg) | 390 × 844 |
| [Basic app](docs/screenshots/basic-app.jpg) | 1000 × 760 |

To refresh, run the site, select a theme, set your browser's responsive viewport, and capture the page. Save actual JPEGs under these filenames (changing an extension does not convert an image). Review wrapping and overflow before committing. Terminal screenshots should come from your actual terminal; browser specimens do not verify its palette or font.

## Identity and optional integrations

Primer uses a **front-facing printing plate** logo: the original carved braces and center token, straightened into a flat square. The [SVG master](assets/brand/primer-mark.svg) preserves its evergreen and apricot colors. The authoritative geometry and shared Tally/Wick assets live in `packages/brand/`; edit `packages/brand/src/printing-block.mjs` to change the mark.

Tally and Notami have not adopted Primer. `dist/adapters/` holds generated reference adapters, and the [Tally](docs/tally.md) and [Notami](docs/notami.md) guides describe each mapping. When an app does adopt Primer, `npm run deliver -- <app>` copies a checksummed bundle from a release tag into that app; there is no registry install. The documentation site does not require Supernova, Figma, or zeroheight.

The package is private. Its npm name is `@hyugin/primer` so it does not use the `@primer` scope. No license was selected.

## Troubleshooting

| Symptom | Action |
| --- | --- |
| Site cannot start | Check Node 22.12+ and run `npm ci`. |
| Port is occupied | Use `PORT=4322 npm run dev`; open the printed URL. |
| Search unavailable in dev | Build and run the production preview. |
| A hosted study is missing | Register it in `prototypes/collections/`, rebuild, and redeploy. |
| Token changes fail checks | Fix invalid aliases or contrast, then rebuild. |
| Generated files are stale | Run `npm run build` and commit the outputs. |
| A guide edit disappears | Edit canonical `docs/*.md`, not generated guide copies. |
| Terminal has no color | Check redirected output, `NO_COLOR`, and terminal capabilities. |

## Today layout studies

The eight Today board studies now use the shared Sunsama workspace in `prototypes/workbench/workbench-sunsama.html`. Existing `prototypes/*.html` study links open the matching layout automatically. Choose **Today layout** entries in the shell’s study selector to compare them against the feature studies. Tasks, completion, working sessions, channels, dates, and the backlog share the same persistent demo data. **Today** shows the selected layout; **Home**, **Focus**, and the calendar view remain available from the shell.

Wider Board and Split Focus place tasks beside a full timeline; Task-led Board uses a compact schedule; Quiet Split separates chosen work from other tasks; Flow Lanes groups active, ready, and later work; Agenda Ribbon puts sessions across the top; Day Cockpit adds a daily overview; Quiet Cockpit combines chosen work, rhythm, backlog, and a reflection note. Reflection notes save locally per day. Calendar appointments are illustrative; task working sessions are editable.
