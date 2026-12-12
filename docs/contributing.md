# Contributing

1. Change authored source: YAML in `tokens/`, type rules, or a component spec.
2. Add behavior tests when changing alias resolution or serialization.
3. Run `npm run build`, `npm run tokens:check`, and `npm run verify`, plus `python3 -m unittest discover -s tests -p 'test_*.py'` for the design kit.
4. Review the catalog in dark and light, at desktop and mobile widths, including an alternate accent.
5. Update the usage documents. Commit generated foundation artifacts alongside source changes.
6. For a release, run `npm run release:check`, tag `v*`, and deliver from that tag.

When reviewing an existing checkout, run `npm run verify` before a full build so the freshness check sees the committed token output.

For design decisions, use [design review](design-review.md) to distinguish foundation defects from application-owned patterns. The [design skills](design-skills.md) guide lists `primer-design`, `primer-tally`, and `primer-notami`. Maintain local guidance in `skills/primer-design/`, `skills/primer-tally/`, and `skills/primer-notami/`, and run `npm run skills:check` after skill changes. Run `npm run docs:build` for guide or navigation changes. The catalog uses the configured Python 3 interpreter (`python3` on PATH) to assemble its downloadable design kit. Run `npm run design:pack` to build that archive independently.

CI uses a GitLab-hosted Linux runner with Node 24 and Python 3. The checks job runs `npm run verify`, `npm run site:build`, and `python3 -m unittest discover -s tests -p 'test_*.py'`. Run `npm ci`, `npm run build`, and `npm run verify` locally, then `npm run site:build` to verify the complete documentation site. GitLab runs validation; GitLab Pages hosts the site. See [the repository map](repository.md) for authored and generated file locations and [deployment](deployment.md) for hosting setup. Token generation has no runtime dependencies. The package name is `@hyugin/primer` and stays private. Consumers can choose the design kit, [Web Components](web-components.md) or [React registry](react.md). Primer code is MIT licensed. Retain the notices for Geist and all other third-party assets. Protect `v*` tags in GitLab so a published tag cannot be moved.

## Temporary catalog dependency pins

The catalog uses the upstream fixes for [CVE-2026-138148 in picomatch](https://github.com/micromatch/picomatch/commit/838c9d791cbd0e7c92e858f71ae38f6597416c09) and [CVE-2026-147505 in jsdiff](https://github.com/kpdecker/jsdiff/commit/a2919b09726117d5a69bb9151704ad02f6e637d1). Both archives retain the original package versions. Check the full commit URLs and SHA-512 integrity values in the lockfile when reviewing a scan. Neither override is distributed in registry items or the design kit.

Run `npm ci` with access to the npm registry and `codeload.github.com`. The upstream jsdiff source needs compilation. Primer's `prepare` script uses the existing TypeScript compiler for both Node module formats. If lifecycle scripts are disabled, run `npm run prepare` before verification or catalog work.

When fixed npm releases are available, replace each archive with a compatible registry release and regenerate the lockfile. Check all copies with `npm ls diff picomatch --all`, including the matcher under anymatch. Retire the corresponding source pin assertion and remove the prepare hook and script when jsdiff ships compiled files again. Keep the behavioral regression tests and rerun the full MR pipeline.

## Registry checks

Run `npm run verify` before rebuilding to catch stale generated output. This type-checks the registry, examples and Playwright suite, checks the component styles and exercises Tailwind with actual utility candidates. The site build measures the compressed preview against 125,000 JavaScript bytes including React and 60,000 CSS bytes including Geist. Investigate large imports before raising either budget.

After a site build, run `npm run registry:smoke` for an independent CLI install, `npx playwright install chromium` and `npm run test:browser` for UI checks. The independent installs use both registries, a local server, a plain JavaScript project and a temporary Vite app. The Web Component install must leave the application's dependencies and entry CSS unchanged. Its four JavaScript modules have an 8,000 byte combined gzip budget. The browser tests run these same elements in the static and React hosts. The browser suite checks keyboard workflows, phone and desktop, explicit and device themes, axe, reduced motion, accent switching and a screenshot comparison against the vanilla recipe. GitLab also compares workspace PNGs against `tests/fixtures/workspace-chromium.json` using its pinned renderer. Review the actual images under `work/browser/` in the job artifacts before updating a digest for a deliberate design or browser change. Automated checks complement screen-reader and visual review.

## Documentation shell

The catalog uses Astro Starlight for routes, the generated Pagefind index, document outlines, and Markdown rendering. `catalog/src/components/WorkspaceFrame.astro` owns the responsive header, navigation drawer, and inline search. `DocsTitle.astro` owns breadcrumbs and the badge documentation tabs. `docs.css` contains the site shell's light and dark presentation. `custom.css` retains the Primer specimens. The shell uses self-hosted Mona Sans for headings and navigation, with system typography for body text, independently of Primer's specimen styles. The unmodified documentation font comes from Primer Product UI; its source and SIL Open Font License notices are in `assets/fonts/docs/`. `DocsExample.astro` and `DocsResources.astro` are not referenced by the current pages.

The shell follows the layout and interaction of GitHub Primer Product UI documentation. Doctocat is coupled to Next.js and React, so the catalog retains its Astro implementation instead of adding a second framework. Keep links and resource cards grounded in material that exists in this repository. Guides in `catalog/src/content/docs/guides/` are generated from `docs/` by `scripts/site-assets.mjs`; edit the canonical files here. After changing navigation or shell behavior, run `npm run docs:build` and check desktop and narrow-screen navigation, keyboard interaction, both themes, and search in the built site.

The reference is [GitHub Primer Product UI](https://primer.style/product/), especially its [component overview](https://primer.style/product/components/button/) and [guidelines](https://primer.style/product/components/button/guidelines/). The shell was independently implemented; no Doctocat source or GitHub brand assets are bundled. Desktop measurements use a 65px header, 300px sidebar, 800px main column including 36px gutters, and a 280px outline region. The outline hides below 1366px and the sidebar becomes a drawer below 1025px.

Use `npm run site:preview -- --port 4327` to inspect the built catalog. Pagefind searches the built documentation; the preview is the entry point for checking search, drawer focus, theme persistence, and narrow-page overflow.
