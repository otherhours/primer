# Design review

Review a named surface against its purpose and Primer's foundation and shipped component contracts. A prototype may explore a different layout; a shipped application has different behavior requirements. State which one you are evaluating before calling something a defect. Use [elements](elements.md) to distinguish implemented APIs from future plans.

These review conventions adapt the evidence-first approach in [Brad Frost's design skills](https://github.com/bradfrost/skills). See [design skills](design-skills.md) for the complete workflows and retained attribution.

## Establish the evidence

Record the surface, theme, viewport or terminal width, core user job, and source files inspected. Name the running URL or local entrypoint when available. Read authored source rather than generated site files or bundled CSS when measuring drift.

Use `[verified]` for directly inspected evidence and `[reported]` for information supplied without confirmation. Specify whether verification came from source or the running interface: an event handler in source does not prove that a person can complete the flow. Use **not inspected** when evidence is missing. Record deliberate exceptions with their rationale.

Do not infer a Figma library, component API, production backend, or usage analytics from the presence of a prototype. Ask for additional evidence only when it matters to the requested review, and state any limits on the conclusion.

## Inspect the surface

| Area | What to inspect |
| --- | --- |
| Foundations | Existing semantic roles, foreground/fill pairs, type hierarchy, spacing, both themes |
| Ownership | Verified Primer and app components; separate app layout CSS from duplicated foundation values |
| Content and hierarchy | Clear primary job, useful headings and labels, restrained accent, readable density |
| Interaction | Keyboard flow, visible focus, active/disabled states, loading/empty/error/success behavior where relevant |
| Layout | Wrapping, overflow, long labels, dense data, narrow views and zoom |
| Accessibility | Semantics, names, contrast in the actual context, status beyond color, reduced motion |
| Consistency | Shared decisions across the sampled screens and accurate canonical documentation |

Measure contrast after resolving aliases in each theme. Token-pair checks cover the declared pairs; an app can still combine tokens incorrectly. Terminal verification uses real output with capability fallbacks and cell widths, rather than a browser terminal specimen.

## Turn findings into work

Each finding should carry the observed behavior, evidence location, impact on the user, and the smallest useful next change. Separate foundation defects, product integration drift, and intentional app-owned decisions. A component absent from Primer is only a system gap if the agreed scope requires Primer to own it.

| Finding | Evidence | Impact | Next change | Priority |
| --- | --- | --- | --- | --- |
| Concrete symptom on a named surface | File/token or runtime steps, with evidence tag | Core job blocked, readability reduced, or maintenance cost | Specific source or behavior to change | Fix now / schedule / optional |

Prioritize blockers and accessibility failures before decorative refinement. State the sample size; do not turn findings from one screen into claims about the whole product. Keep the findings and prioritized work order distinct when the selected skill requires separate artifacts.

## Verify a change

For token changes, run `npm run build` and `npm run verify`. Review the affected interface in dark and light, at wide and narrow sizes, with long content and keyboard navigation. For element or delivery changes, use the checks in [elements](elements.md), including hosted failures and offline use where affected. For terminal changes, inspect actual output and the relevant capability modes. For documentation changes, run `npm run docs:build` to check generated guide links. The full contributor checks are in [contributing](contributing.md).

Report what passed, what was visually inspected, and what remains uninspected. Automated foundation checks do not substitute for checking the application that consumes them.
