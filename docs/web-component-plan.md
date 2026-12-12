# Guidance roadmap

Historical note. The [React source registry](react.md) now supplies an optional native Select. The earlier Web Component proposal below remains retired.

The previous scope is primitives, semantic tokens, typography, terminal color roles, component guidance, and working catalog specimens. Applications own their controls and workflows. The previous proposal to build a select and a broad shared Web Component library is superseded by this guidance-first direction.

## Current work

1. Keep the Fable-derived default and its source provenance clear in [foundations](fable-foundations.md).
2. Define component anatomy, semantic roles, states, accessibility, pointer/keyboard/touch interaction, and responsive behavior in specs and [component guidance](component-guidance.md).
3. Demonstrate those rules with bounded native-control specimens and the [icon motion recipe](icon-motion.md).
4. Keep reviewing real application implementations against the guidance before adding another pattern.

## Compatibility boundary

Foundation files are `dist/tokens.css`, `dist/themes.json`, and `dist/contract.json`. Terminal cell counts live in `tokens/terminal.yaml`. The badge is a spec in `specs/badge.yaml`. Aliases in `tokens/deprecated.yaml` remain until 1.0. This roadmap does not add a select API or require an application migration.

Application adoption uses the design kit in [agent kit](agent-kit.md). Stable releases, deployment, and any future change in ownership are separate decisions. Catalog specimens remain examples. See [elements](elements.md).
