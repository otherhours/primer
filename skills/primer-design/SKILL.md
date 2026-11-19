---
name: primer-design
description: Design, review, or migrate Primer-based interfaces using its tokens, typography, and component guidance. Use for Primer visual decisions, component adoption, and applying Brad Frost design workflows within the implemented system boundary.
---

# Design with Primer

Resolve this repository from the location of this file, not the caller's working directory. Read the relevant canonical sources before proposing changes:

| Decision | Source relative to the repository root |
| --- | --- |
| Visual identity and ownership | `docs/design-principles.md` |
| Token names, aliases, theme structure | `tokens/primer.yaml`, `tokens/color.yaml`, `docs/tokens.md`, `docs/token-procedures.md` |
| Type rules and web integration | `styles/type.css`, `docs/type.md`, `docs/web.md` |
| Accessibility and visual proof | `docs/accessibility.md`, `docs/design-review.md` |
| Terminal capability and cell sizing | `docs/terminal.md`, `src/terminal.mjs`, `src/primer.py` |
| Component variants, states, and roles | `specs/*.yaml` |
| Shipped Web Component APIs and delivery | `docs/elements.md`, `src/elements/`; `docs/web-component-plan.md` for the guidance roadmap |
| Tally or Notami mapping | `skills/primer-tally/SKILL.md`, `skills/primer-notami/SKILL.md`, `docs/tally.md`, `docs/notami.md` |
| Actual product components | The target application's authored source |

Tally and Notami keep their own themes for now. Work on them is reference work unless the user asks to adopt Primer in that app.

## Scope the design system correctly

Primer defines primitives, semantic roles, component guidance, and working catalog specimens. Applications own component implementations and interactions. Existing badge APIs remain supported. Applications own data, persistence, business validation, and page composition. Use docs/component-guidance.md for the current guidance boundary. The existing badge in docs/elements.md is a compatibility surface; new catalog specimens are app-owned reference implementations. Tally and Notami keep their React components and themes. Catalog specimens and prototypes demonstrate ideas; they are not exported component APIs.

Online consumers load a hosted browser bundle; Wick copies the same immutable release for offline use. No npm publishing or consumer dependency on Primer's source checkout is required. Preserve the existing foundation and terminal entry points.

Levels of freedom are Standard, Composition, and Extension. Extension work lands in Primer's specs or tokens before the app. A composition rebuilt three times becomes a pattern.

Use semantic color roles in product CSS. The palette is deprecated and becomes internal in 1.0. Check existing spacing and type rules before adding another value. Terminal cells and web dimensions are different units. One accent from `tokens/accents.yaml` is active at a time. Orange is the default; brown is an explicit alternate.

## Apply the imported workflows

Read the selected sibling skill's `SKILL.md` and follow its relevant references. Keep the workflow within the user's requested scope. Use information already established by the user or repository before asking intake questions.

- **`ds-inspection`**: inspect foundation coverage, theme contracts, docs, build, and adoption. Evaluate component coverage against the stated ownership boundary.
- **`ds-token-architecture`**: assess aliases from `tokens/*.yaml`; use generated output to verify results. Foundations are palette and scales. Public roles are the semantic tier. Distinguish component specs from the implementations documented in `docs/elements.md`.
- **`product-inspection`**: inspect a named application or prototype as a product. Distinguish demo behavior from production requirements and state which runtime interactions were checked.
- **`ds-adoption-plan`**: map colors, spacing, and type to Primer's existing contracts. Map components to verified shipped Primer or application components; distinguish future plans. Separate foundation drift from deliberate app-owned layout CSS.
- **`ds-ascii`**: label regions with verified application components where available. Otherwise use upstream's `<unmapped: archetype>` notation and explain application ownership in the legend; do not invent `PrimerCard` or `PrimerButton`.
- **`vibe-killer`**: apply Primer foundations while retaining the application's required structural and behavioral CSS. Upstream's zero-bespoke-CSS target assumes a component library; record this scope adjustment in the receipt rather than treating all app CSS as debt.

## Produce evidence the user can act on

Use the review format in `docs/design-review.md`: named scope, inspected sources, specific findings, and a prioritized next move. Distinguish source-verified facts, runtime-verified behavior, user reports, intentional deviations, and uninspected areas. An absent design-tool connection is an evidence limit, not proof of a design defect.

For implementation changes, preserve the requested content and behavior, explain any approved visual changes, and verify the affected surfaces. Token/type changes require generated-output and contrast checks plus visual review; source inspection alone cannot verify wrapping, focus, or layout. When rendering is unavailable, say which claims remain unverified.

Keep upstream files unchanged when improving local behavior. Update this skill or canonical guides instead. The import manifest and license in the parent directory identify the original material.

The current baseline is Geist and Fable-derived neutral paper surfaces. Read docs/fable-foundations.md and docs/icon-motion.md before extracting values or motion. Preserve authored icon timelines and app-owned activation; do not substitute generic bounce or imply a new public component.
