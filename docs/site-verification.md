# Documentation site verification

Astro/Starlight replaces the bespoke static catalog. The current printing block identity, sand/brown palette, and Outfit font are retained. Canonical Markdown guides are copied into ignored build inputs; token tables read source metadata and resolved themes directly.

Verified October 7, 2026:

- Production static build and Pagefind index, including the `/primer/` Pages base.
- All local HTML links and assets resolve in the Pages output.
- Token filtering, empty results, CSS copy feedback, and indexed terminal search.
- Desktop dark/light and mobile layouts.
- Existing Node and Python adapter tests and generated-file freshness.

Screenshots live in `docs/screenshots/`. The site is built locally; the GitHub Pages workflow is prepared but a public deployment has not been verified.

A scoped override pins the code-formatting dependency `postcss-selector-parser` to its patched 7.1.6+ line. Revisit this override when upstream dependencies adopt the patched version. The production build validates the formatter with this override.
