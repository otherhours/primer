# Design skills

Primer includes six design and development skills from [Brad Frost's skills repository](https://github.com/bradfrost/skills), with their supporting checklists, intake guides, templates, examples, and tools. Three local skills apply them to Primer: `primer-design` for Primer itself, and `primer-tally` and `primer-notami` for the two apps.

## Choose a workflow

| Skill | Use it for | Primer context |
| --- | --- | --- |
| `primer-design` | Design decisions, reviews, and Primer adoption | Start here for local sources and ownership rules |
| `primer-tally` | Mapping and reviewing Tally against Primer | Reference only; Tally keeps its theme until its owner asks |
| `primer-notami` | Mapping and reviewing Notami against Primer | Reference only; Notami's design gate is open |
| `ds-inspection` | Review the design system across ten stations | Inspect foundations, behavior guidance, and application use |
| `ds-token-architecture` | Review token tiers, aliases, themes, and consumption | Palette and scales → public roles → component specs |
| `product-inspection` | Review a running product across ten stations | Name the app or prototype and its core user jobs |
| `ds-adoption-plan` | Inventory drift and plan a phased migration | Distinguish shared guidance and app-owned implementation |
| `ds-ascii` | Draw a text wireframe with an anatomy legend | Mark app regions without a verified component as unmapped |
| `vibe-killer` | Rebuild one page using the chosen system | Primer still requires app-owned layout and behavior CSS |

Use [component guidance](component-guidance.md) to establish the ownership boundary before applying upstream workflows. Catalog specimens are app-owned examples; the existing [badge](elements.md) remains a compatibility surface. Applications retain their frameworks, data, workflows, and composition. See [design principles](design-principles.md), [the token contract](tokens.md), and [design review](design-review.md).

## Use in this repository

Canonical skills live in `skills/<name>/`. Project discovery links live in `.agents/skills/<name>/` and point to those same folders; there is only one copy to maintain. Start a new agent session after adding skills so the agent can discover them. `AGENTS.md` directs design work to the local Primer context.

Example requests:

```text
Use $primer-design and $ds-token-architecture to review tokens/*.yaml.
Keep the public token names stable and give me a prioritized work order.
```

```text
Use $primer-design and $ds-adoption-plan to plan Primer adoption for
Tally’s task view. Separate token drift from application-owned layout.
```

```text
Use $primer-design and $ds-ascii to sketch a daily task view.
Verify component names from the app, and label unmapped regions honestly.
```

```text
Use $primer-tally to compare Tally's button with specs/button.yaml.
Read Tally only; do not change its theme.
```

```text
Use $primer-notami and $ds-adoption-plan to list what Notami would need
before adopting Primer. Keep the design gate open.
```

Agents that do not support project skill discovery can read `skills/primer-design/SKILL.md` and the selected `skills/<name>/SKILL.md` directly. For cross-app design work, use the [portable design kit](agent-kit.md). Its self-contained skill and screen recipes are available to projects that opt in. The imported workflows and app-specific skills live in Primer.

## Source and maintenance

Imported October 11, 2026 from commit [`edd87805c9ca330e16d6caa961eee763a15e484d`](https://github.com/bradfrost/skills/tree/edd87805c9ca330e16d6caa961eee763a15e484d). `skills/bradfrost-source.json` records every imported file's original path and local SHA-256 digest, plus the original digest when a file was repaired. `skills/LICENSE.bradfrost` retains the upstream MIT notice, copyright © 2026 Brad Frost Web LLC. That notice applies to the imported material; it does not select a license for the rest of Primer.

All imported files match upstream byte for byte. Mental-health, judgment, setup, and Storybook skills are outside this design library.

Run `npm run skills:check` to verify imported file integrity, entrypoint names, and discovery links. To update, review the upstream diff, copy complete skill folders with their references, refresh the commit and file digests, and retain the license. Keep Primer-specific changes in the local `primer-*` skills and canonical docs so upstream updates do not overwrite them. A digest verifies the imported copy against its recorded bytes; it is not a security review or a behavioral test of the skill.
