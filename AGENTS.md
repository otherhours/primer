# Working on Primer

Primer supplies shared primitives, semantic tokens, typography, terminal text adapters, component guidance, and working catalog specimens. Applications own their component markup, interactions, routing, data, persistence, and validation. Catalog specimens are inspectable examples and copyable recipes, not a component library or application dependency. See docs/component-guidance.md and docs/fable-foundations.md.

The existing primer-badge browser runtime and its hosted/offline delivery remain supported compatibility surfaces. This does not authorize adding shared controls or migrating applications. Preserve existing foundation and terminal entry points; do not introduce npm publishing or require consumers to depend on Primer's source checkout.

Use primitives → semantic roles → component guidance. New visual decisions start in tokens/*.yaml or specs/*.yaml. Standard follows a documented recipe, Composition combines app-owned controls, and Extension updates the guidance first. See docs/token-procedures.md.

The current default is Geist, neutral paper surfaces, orange, and light/dark/system appearance derived from selected Fable decisions. Applications keep their own implementations and appearance until adoption is explicitly requested. Start design work in skills/primer-design/SKILL.md and docs/design-standard.md; use primer-tally or primer-notami for those reference integrations. Keep imported Brad Frost skills and their notices unchanged.

Maintain canonical guides in docs/, not generated catalog/src/content/docs/guides/. Maintain tokens in tokens/*.yaml, not generated dist/. Follow docs/contributing.md for validation. Keep catalog-only player code and artwork separate from supported consumer runtime exports.
