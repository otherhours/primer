# Design review

Review a named application surface against its purpose, Primer's semantic roles, and the relevant component guidance. Applications own their implementation; catalog specimens are evidence of a recipe, not imported controls. The existing badge has a separate compatibility contract in [elements](elements.md).

## Establish evidence

Record the surface, user job, source revision, appearance, viewport or terminal width, and actual running entry point. Use verified for directly inspected source or runtime evidence, reported for unconfirmed information, and not inspected when evidence is missing. Source handlers alone do not prove a usable rendered interaction.

## Inspect

| Area | Evidence to collect |
| --- | --- |
| Foundations | Semantic layers, foreground/fill pairs, type hierarchy, spacing, active accent |
| Anatomy and states | Native semantics, labels, rest/hover/focus/current/disabled/loading/invalid states where relevant |
| Interaction | Pointer, native keyboard activation, touch routes, dismissal, focus order and restoration |
| Responsive layout | Long content, wrapping, reading measure, narrow navigation, zoom and touch targets |
| Motion | Deliberate activation, replay, resting pose, fallback and reduced motion |
| Ownership | Portable token/guidance defect versus application workflow or composition issue |

Use the [component guidance](component-guidance.md), [icon motion](icon-motion.md), and [source decisions](fable-foundations.md). Measure contrast in the actual combinations used. Token guarantees do not validate every possible application composition.

## Report and verify

For each finding provide the observable behavior, source or runtime evidence, user impact, smallest useful change, and priority. Separate confirmed defects from proposals and uninspected behavior. Do not infer a shared implementation or a production backend from a specimen.

Run the relevant contributor checks and inspect the changed behavior in light/dark, desktop/phone, keyboard, touch, long-content and reduced-motion scenarios. Existing badge delivery changes also require its browser compatibility checks. Report passes and concrete limits; tests do not substitute for rendered review.
