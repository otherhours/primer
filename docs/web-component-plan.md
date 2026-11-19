# Guidance roadmap

Primer's current scope is primitives, semantic tokens, typography, terminal adapters, component guidance, and working catalog specimens. Applications own their controls and workflows. The previous proposal to build a select and a broad shared Web Component library is superseded by this guidance-first direction.

## Current work

1. Keep the Fable-derived default and its source provenance clear in [foundations](fable-foundations.md).
2. Define component anatomy, semantic roles, states, accessibility, pointer/keyboard/touch interaction, and responsive behavior in specs and [component guidance](component-guidance.md).
3. Demonstrate those rules with bounded native-control specimens and the [icon motion recipe](icon-motion.md).
4. Keep reviewing real application implementations against the guidance before adding another pattern.

## Compatibility boundary

The existing primer-badge implementation, public declarations, and hosted/offline loading paths remain supported as documented in [elements and delivery](elements.md). Existing foundation exports, terminal adapters, aliases, and release safeguards remain available. This roadmap does not add a select API or require an application migration.

Application adoption, stable releases, deployment, and any future change in ownership are separate decisions. Catalog specimens remain examples rather than consumer runtime APIs.
