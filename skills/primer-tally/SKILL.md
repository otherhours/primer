---
name: primer-tally
description: Review or plan Primer guidance adoption in Tally/Fable, the React application in ../tally. Treat application changes as reference-only until adoption is explicitly requested.
---

# Primer and Tally/Fable

Resolve Primer from this file. Read docs/tally.md and docs/fable-foundations.md for source layers and the pinned extraction record, then inspect the current target application's actual files.

Primer supplies primitives, semantic roles, behavior guidance and working specimens. Applications own their components, routing, editor, data, persistence, validation and preferences. The existing badge retains a separate compatibility contract. Do not infer new shared controls from catalog specimens.

## Sources

- apps/client/src/index.css: current application variables and transitions.
- apps/client/src/lib/themes.ts: appearance defaults and user preferences.
- apps/client/src/routes/app.tsx: active Dovli surface mapping and overrides.
- packages/dovli-theme/: shell geometry and source theme primitives.
- apps/client/src/components/ui/ and components/library/: application-owned controls and folio composition.
- packages/icons/src/ and client components/layout/: current native icon timelines and activation integration.

## Review

Compare semantic roles, layering, typography, target sizes, states, keyboard/touch behavior and focus against Primer's specs and docs/component-guidance.md. Read docs/icon-motion.md before reviewing animation: preserve authored timelines, deliberate activation, resting poses and reduced motion. Source code does not establish live behavior; name the evidence and limits.

Geist and orange are the selected shared default, with contrast-safe semantic action pairs in Primer. User font, accent and reading preferences stay app-owned. The generated shadcn adapter is a reference, not proof of current adoption.

## Adoption

Keep Tally/Fable read-only unless the user requests application adoption. When requested, use a verified released foundation snapshot and preserve preferences and application workflows. Do not add an npm/git dependency on Primer's checkout, hand-edit delivered generated files, or assume a framework change. Verify actual app behavior in both themes, narrow layouts and keyboard/touch flows.
