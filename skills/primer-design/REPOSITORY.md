# Maintaining Primer

Resolve this repository from the location of this file, not the caller's working directory. Read the relevant canonical sources before proposing changes:

| Decision | Source relative to the repository root |
| --- | --- |
| Visual identity and ownership | `docs/design-principles.md` |
| Token names, aliases, theme structure | `tokens/primer.yaml`, `tokens/color.yaml`, `docs/tokens.md`, `docs/token-procedures.md` |
| Type rules and web integration | `styles/type.css`, `docs/type.md`, `docs/web.md` |
| Accessibility and visual proof | `docs/accessibility.md`, `docs/design-review.md` |
| Terminal roles | `docs/terminal.md`, `tokens/terminal.yaml`, `dist/contract.json` |
| Component variants, states, and roles | `specs/*.yaml` |
| Web control metrics and the copyable screens | `tokens/control.yaml`, `styles/controls.css`, `examples/screens/` |
| Tally or Notami mapping | `skills/primer-tally/SKILL.md`, `skills/primer-notami/SKILL.md`, `docs/tally.md`, `docs/notami.md` |
| React 19 and optional Tailwind adapters | `docs/react.md`, `docs/platform.md`, `registry/ui/`, `scripts/registry/build.mjs` |
| Actual product components | The target application's authored source |

Tally and Notami keep their own themes for now. Work on them is reference work unless the user asks to adopt Primer in that app.

## Scope the design system correctly

Primer defines primitives, semantic roles, component guidance, and working catalog specimens. Applications own component implementations and interactions. Applications own data, persistence, business validation, and page composition. Use docs/component-guidance.md for the current guidance boundary. Catalog specimens and prototypes demonstrate ideas; they are not exported component APIs. Tally and Notami keep their React components and themes.

No npm publishing or consumer dependency on Primer's source checkout is required. Choose the portable kit or a pinned @primer registry source install. Test registry changes with the separate Vite consumer and Playwright suite described in docs/contributing.md.

Levels of freedom are Standard, Composition, and Extension. Extension work lands in Primer's specs or tokens before the app. A composition rebuilt three times becomes a pattern.

Use semantic color roles in product CSS. The palette is deprecated and becomes internal in 1.0. Check existing spacing and type rules before adding another value. Terminal cells and web dimensions are different units. One accent from `tokens/accents.yaml` is active at a time. Orange is the default; brown is an explicit alternate.

## Produce evidence the user can act on

Use the review format in `docs/design-review.md`: named scope, inspected sources, specific findings, and a prioritized next move. Distinguish source-verified facts, runtime-verified behavior, user reports, intentional deviations, and uninspected areas. An absent design-tool connection is an evidence limit, not proof of a design defect.

For implementation changes, preserve the requested content and behavior, explain any approved visual changes, and verify the affected surfaces. Token/type changes require generated-output and contrast checks plus visual review; source inspection alone cannot verify wrapping, focus, or layout. When rendering is unavailable, say which claims remain unverified.

Update this skill or canonical guides when the local guidance changes.

The current baseline is Geist and Fable-derived neutral paper surfaces. Read docs/fable-foundations.md and docs/icon-motion.md before extracting values or motion. Preserve authored icon timelines and app-owned activation; do not substitute generic bounce or imply a new public component.
