# Find your way around Primer

Start with the **Prototypes & mockups** link on the site, or open the repository's `index.html` directly. The same library works offline and under `/studies/` on the hosted site. Search by project, idea, tag, or source path. Every entry identifies the file to edit.

The **[Task Manifesto](https://hyugin.com/manifestos/tasks/)** and **[Notes Manifesto](https://hyugin.com/manifestos/notes/)** now live on the personal site, with their authored pages, shared layout, and styles maintained in the [`site` repository](https://gitlab.com/hyugin/hyugin.com). Primer's overview and Start here navigation link directly to their new home. The former `/tally-manifesto/`, `/task-manifesto/`, and `/notes-manifesto/` addresses remain as permanent redirects; `vercel.json` supplies the shared redirect definitions for the Astro build and prebuilt Vercel package. The notes study remains in Primer's prototype library.

## Where work lives

| Area | Purpose | Start here |
| --- | --- | --- |
| `prototypes/` | Interactive product explorations and layout studies | `prototypes/README.md` is the generated project inventory |
| `prototypes/collections/` | Library entries grouped by project | Add a study to its project's collection |
| `output/imagegen/` | Visual concept mockups and generation notes | Registered images appear in the library's Mockups filter |
| `assets/brand/explorations/` | Preserved identity directions | Registered comparison images appear alongside product studies |
| `packages/brand/` | Shared brand masters, generators, and downloadable assets | `packages/brand/README.md` |
| `tokens/`, `styles/`, `src/` | Primer's exported foundations and terminal adapters | `tokens/primer.yaml`, `styles/type.css`, `src/terminal.mjs`, `src/primer.py` |
| `src/elements/` | Authored Web Components and hosted loading entry | [Elements and delivery](elements.md) |
| `releases/`, `release-channels.json` | Retained immutable component archives and deliberate channel mappings | [Tagged releases and channels](elements.md#tagged-releases-and-channels) |
| `specs/` | Component specs: variants, sizes, states, and roles | One YAML file per component |
| `docs/` | Canonical guides | Edit these Markdown files |
| `catalog/src/` | Astro documentation shell and visual specimens | `components/`, `content/docs/`, and `styles/` |
| `scripts/` | Token, prototype, documentation, and integration tooling | The commands below are the supported entrypoints |
| `tests/` | Foundation, adapter, and prototype behavior checks | `npm run verify` |
| `product-inspection/` | Product review reports and work orders | Evidence about prototypes, separate from their implementation |
| `skills/` | Design workflows and their upstream references | `skills/primer-design/SKILL.md`, then `primer-tally` or `primer-notami` |

## Authored source and generated files

| Edit | Rebuilds |
| --- | --- |
| `tokens/*.yaml` | `dist/`, including the reference adapters in `dist/adapters/`, via `npm run build` |
| `specs/*.yaml` | The `specs` list in `dist/contract.json` via `npm run build` |
| `prototypes/collections/*.mjs` and `prototypes/studies.mjs` | `prototypes/catalog.js` and `prototypes/README.md` via `npm run prototypes` |
| `prototypes/_templates/` | Workshop, concept, commitments, and workbench HTML via `npm run prototypes` |
| `docs/*.md` | Ignored `catalog/src/content/docs/guides/` via the site build |
| Component build artifacts | `dist/distribution/development/current/` via development distribution assembly; the site build stages `/development/current/` |
| Repository library and registered study assets | Ignored `catalog/public/studies/` and `site/studies/` via the site build |

The Duet folder contains a preserved standalone build; its original application source is not in this repository. Its inventory entry identifies that distinction. Existing prototype paths remain stable so saved bookmarks, relative assets, and local-file behavior continue to work.

## Everyday commands

| Command | Use |
| --- | --- |
| `npm run dev` | Run the docs and library locally; sync source changes |
| `npm run prototypes` | Refresh the offline library and project inventory |
| `npm run prototypes:watch` | Rebuild reusable HTML while prototyping offline |
| `npm run site:build` | Build the complete docs and library site into `site/` |
| `npm run site:preview` | Serve the production build locally |
| `npm run site:deploy` | Build, verify, and publish static files through the local Vercel CLI |
| `npm run verify` | Check generated token output and run Node tests |
| `npm run build:elements` | Build the classic Web Component runtime and public metadata |
| `npm run check:elements` | Check the component artifacts and public declarations |
| `npm run test:browser` | Run hosted/local component browser smoke checks |

Primer owns tokens, typography, terminal adapters, and documented shipped Web Components. Prototype components and layouts remain application-owned. See [elements](elements.md), [prototype authoring](prototypes.md), [contributing](contributing.md), and [deployment](deployment.md).
