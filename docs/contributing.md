# Contributing

1. Change authored source: YAML in `tokens/`, type rules, or a component spec.
2. Add behavior tests when changing alias resolution or serialization.
3. Run `npm run build`, `npm run tokens:check`, and `npm run verify`, plus `python3 -m unittest discover -s tests -p 'test_*.py'` for the design kit.
4. Review the catalog in dark and light, at desktop and mobile widths, including an alternate accent.
5. Run the terminal example with plain output and truecolor.
6. Update the usage documents. Commit generated foundation artifacts alongside source changes. Component development output is ignored; retain immutable release archives through the element release workflow.
7. For a release, run `npm run release:check`, tag `v*`, and deliver from that tag.

When reviewing an existing checkout, run `npm run verify` before a full build so the freshness check sees the committed token output.

For design decisions, use [design review](design-review.md) to distinguish foundation or shared element defects from application-owned patterns. The [design skills](design-skills.md) guide explains the imported Brad Frost workflows and Primer's scope. Maintain local guidance in `skills/primer-design/`, `skills/primer-tally/`, and `skills/primer-notami/`, and run `npm run skills:check` after skill changes. Run `npm run docs:build` for guide or navigation changes. The catalog uses the configured Python 3 interpreter (`python3` on PATH) to assemble its downloadable design kit. Run `npm run design:pack` to build that archive independently.

CI has no runner tag requirement. It needs a shell runner that accepts untagged jobs and provides `mise`, using Node 24 and Python 3.12 from `mise.toml`. It builds the ignored component artifacts before freshness checks and runs the existing checks. Run `npm ci`, `npm run build`, and `npm run verify` locally, then `npm run site:build` to verify the complete documentation site. GitLab runs validation; Vercel hosts the site. See [the repository map](repository.md) for authored and generated file locations and [deployment](deployment.md) for hosting setup. Core token generation and terminal adapters have no runtime dependencies. The package name is `@hyugin/primer` and stays private. Consumers use hosted browser files or a delivered local bundle without a registry install. No license was selected. Protect `v*` tags in GitLab so a published tag cannot be moved.

## Documentation shell

The catalog uses Astro Starlight for routes, the generated Pagefind index, document outlines, and Markdown rendering. `catalog/src/components/WorkspaceFrame.astro` owns the responsive header, navigation drawer, and inline search; `DocsTitle.astro` owns breadcrumbs and the badge tabs. `docs.css` contains the site shell's light and dark presentation; `custom.css` retains the existing Primer specimens. The shell uses self-hosted Mona Sans for headings and navigation, with system typography for body text, independently of Primer's component and specimen styles. The unmodified documentation font comes from Primer Product UI; its source and SIL Open Font License notices are in `assets/fonts/docs/`.  The badge example loads the staged development component distribution and synchronizes its scoped theme with the site. `DocsResources.astro` accepts project resources, and `DocsExample.astro` supplies highlighted short/full HTML, copy feedback, unique code-panel identifiers, and the scoped preview.

The shell follows the layout and interaction of GitHub Primer Product UI documentation. Doctocat is coupled to Next.js and React, so the catalog retains its Astro implementation instead of adding a second framework. Keep links and resource cards grounded in material that exists in this repository. Guides in `catalog/src/content/docs/guides/` are generated from `docs/` by `scripts/site-assets.mjs`; edit the canonical files here. After changing navigation or shell behavior, run `npm run docs:build` and check desktop and narrow-screen navigation, keyboard interaction, both themes, and search in the built site.

The reference is [GitHub Primer Product UI](https://primer.style/product/), especially its [component overview](https://primer.style/product/components/button/) and [guidelines](https://primer.style/product/components/button/guidelines/). The shell was independently implemented; no Doctocat source or GitHub brand assets are bundled. Desktop measurements use a 65px header, 300px sidebar, 800px main column including 36px gutters, and a 280px outline region. The outline hides below 1366px and the sidebar becomes a drawer below 1025px. The badge keeps its original runtime and styles.

Use `npm run site:preview -- --port 4327` to inspect the built catalog. Pagefind searches the built documentation; the preview is the entry point for checking search, drawer focus, theme persistence, and narrow-page overflow.
