---
name: primer-design
description: Design, review, or migrate Primer-based interfaces using the repository's tokens, typography, and application-owned components. Use for Primer visual decisions and to scope Brad Frost design workflows to this foundation library.
---

# Design with Primer

Resolve this repository from the location of this file, not the caller's working directory. Read the relevant canonical sources before proposing changes:

| Decision | Source relative to the repository root |
| --- | --- |
| Visual identity and ownership | `docs/design-principles.md` |
| Token names, aliases, theme structure | `tokens/source.json`, `docs/tokens.md` |
| Type rules and web integration | `styles/type.css`, `docs/type.md`, `docs/web.md` |
| Accessibility and visual proof | `docs/accessibility.md`, `docs/design-review.md` |
| Terminal capability and cell sizing | `docs/terminal.md`, `src/terminal.mjs`, `src/primer.py` |
| Actual product components | The target application's authored source |

## Scope the design system correctly

Primer owns foundations. Its catalog specimens and prototypes demonstrate ideas; they are not exported component APIs. Starlight's documentation shell is not a product component library. Verify any reusable application component in that application's source before naming it as a replacement.

Use semantic color roles in product CSS; keep foreground/fill pairs together. Raw palette values belong in the canonical token source. Check existing spacing and type rules before adding another value. Terminal cells and web dimensions are different units.

The local token ladder is `global` definitions → `dark`/`light` semantic roles → optional application component aliases. Component aliases are warranted when they represent an independently adjustable component decision. Direct use of semantic roles is legitimate here; the absence of a component tier or shared button is not, by itself, a defect.

## Apply the imported workflows

Read the selected sibling skill's `SKILL.md` and follow its relevant references. Keep the workflow within the user's requested scope. Use information already established by the user or repository before asking intake questions.

- **`ds-inspection`**: inspect foundation coverage, theme contracts, docs, build, and adoption. Evaluate component coverage against the stated ownership boundary.
- **`ds-token-architecture`**: assess aliases from `tokens/source.json`; use generated output to verify results. Translate the three tiers using the local ladder above. Leave unrelated composite types outside the compiler's supported scope.
- **`product-inspection`**: inspect a named application or prototype as a product. Distinguish demo behavior from production requirements and state which runtime interactions were checked.
- **`ds-adoption-plan`**: map colors, spacing, and type to Primer's existing contracts. Map components to verified application components. Separate foundation drift from deliberate app-owned layout CSS.
- **`ds-ascii`**: label regions with verified application components where available. Otherwise use upstream's `<unmapped: archetype>` notation and explain application ownership in the legend; do not invent `PrimerCard` or `PrimerButton`.
- **`vibe-killer`**: apply Primer foundations while retaining the application's required structural and behavioral CSS. Upstream's zero-bespoke-CSS target assumes a component library; record this scope adjustment in the receipt rather than treating all app CSS as debt.
- **`product-to-storybook`**: use when the target project has Storybook or the user requests adding it. This repository currently uses Astro/Starlight specimens; do not add Storybook solely to satisfy the imported workflow.

## Produce evidence the user can act on

Use the review format in `docs/design-review.md`: named scope, inspected sources, specific findings, and a prioritized next move. Distinguish source-verified facts, runtime-verified behavior, user reports, intentional deviations, and uninspected areas. An absent design-tool connection is an evidence limit, not proof of a design defect.

For implementation changes, preserve the requested content and behavior, explain any approved visual changes, and verify the affected surfaces. Token/type changes require generated-output and contrast checks plus visual review; source inspection alone cannot verify wrapping, focus, or layout. When rendering is unavailable, say which claims remain unverified.

Keep upstream files unchanged when improving local behavior. Update this skill or canonical guides instead. The import manifest and license in the parent directory identify the original material.
