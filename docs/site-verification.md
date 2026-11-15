# Documentation site verification

Astro/Starlight replaces the bespoke static catalog. The front-facing printing plate identity, sand/brown palette, and Outfit font are retained. Canonical Markdown guides are copied into ignored build inputs; token tables read source metadata and resolved themes directly.

Verified locally November 15, 2026:

- Documentation and studies use a sidebar with Docs/Studies navigation, footer Search and Settings, remembered desktop collapse, and a floating reopening control. This is a site composition, not a shared Primer component contract.
- The complete site build passes, including 1,829 internal link and asset checks. All 117 Node tests and four Python tests pass; the token check reports no errors.
- Fourteen browser checks pass in each of Chromium and WebKit. They cover indexed search, focus restoration, mobile drawer keyboard containment and dismissal, sidebar navigation memory, light/dark and alternate palettes, short windows, print layout, study filters and mockups, preview actions, bookmarks, and local-file browsing. Desktop review used 1440px and 1280px widths; phone review used 390px.

These checks used the local build. They do not record a new production deployment.

Verified October 25, 2026:

- The production Vercel deployment at [primer-opal.vercel.app](https://primer-opal.vercel.app/) and its [study library](https://primer-opal.vercel.app/studies/).
- All 36 registered preview URLs, the homepage, repository guide, library, fallback index, and Pagefind script return HTTP 200 (41 checks).
- The complete static build checks local HTML links and asset paths.
- All 80 Node tests and four Python tests pass; generated tokens are current, and plain and truecolor terminal examples run.
- Browser checks cover project/type filtering, mockup previews, themes, the 390px mobile browse panel, Duet's hosted runtime, documentation links, and indexed search for “prototypes”.

The deployment is uploaded through the authenticated local Vercel CLI as verified static output, without retrieving production environment settings. `npm run site:deploy` builds, verifies, packages, and publishes to `hyugin1/primer`. The user selected this CLI workflow; no automatic Git connection is required. The repository configuration removes GitLab Pages publishing. Applying that CI change remotely requires a Git push; retiring an existing Pages deployment is a separate GitLab project action.

Earlier verification, October 7, 2026:

- Production static build and Pagefind index, including the `/primer/` Pages base.
- All local HTML links and assets resolve in the Pages output.
- Token filtering, empty results, CSS copy feedback, and indexed terminal search.
- Desktop dark/light and mobile layouts.
- Existing Node and Python adapter tests and generated-file freshness.

The older documentation screenshots live in `docs/screenshots/` and predate this hosting migration.

A scoped override pins the code-formatting dependency `postcss-selector-parser` to its patched 7.1.6+ line. Revisit this override when upstream dependencies adopt the patched version. The production build validates the formatter with this override.
