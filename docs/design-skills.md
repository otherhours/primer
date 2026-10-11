# Design skills

Primer includes the seven design and development skills from [Brad Frost's skills repository](https://github.com/bradfrost/skills), with their supporting checklists, intake guides, templates, examples, and tools. A local `primer-design` skill applies them to Primer's foundation-only scope.

## Choose a workflow

| Skill | Use it for | Primer context |
| --- | --- | --- |
| `primer-design` | Design decisions, reviews, and foundation adoption | Start here for local sources and ownership rules |
| `ds-inspection` | Review the design system across ten stations | Inspect foundations; apps own components |
| `ds-token-architecture` | Review token tiers, aliases, themes, and consumption | `global` → semantic theme roles → optional app aliases |
| `product-inspection` | Review a running product across ten stations | Name the app or prototype and its core user jobs |
| `ds-adoption-plan` | Inventory drift and plan a phased migration | Map foundations and verified app components separately |
| `ds-ascii` | Draw a text wireframe with an anatomy legend | Mark app regions without a verified component as unmapped |
| `vibe-killer` | Rebuild one page using the chosen system | Primer still requires app-owned layout and behavior CSS |
| `product-to-storybook` | Bring representative product screens into Storybook | Conditional: Primer's current catalog uses Astro/Starlight |

The upstream component workflows assume a broader system than Primer supplies. Lack of exported buttons, cards, or layouts is intentional here. See [design principles](design-principles.md), [token architecture](tokens.md#architecture-and-consumption), and [design review](design-review.md).

## Use in this repository

Canonical skills live in `skills/<name>/`. Project discovery links live in `.agents/skills/<name>/` and point to those same folders; there is only one copy to maintain. Start a new agent session after adding skills so the agent can discover them. `AGENTS.md` directs design work to the local Primer context.

Example requests:

```text
Use $primer-design and $ds-token-architecture to review tokens/source.json.
Keep the public token names stable and give me a prioritized work order.
```

```text
Use $primer-design and $ds-adoption-plan to plan Primer adoption for
prototypes/commitments/. Separate token drift from application-owned layout.
```

```text
Use $primer-design and $ds-ascii to sketch a daily task view.
Verify component names from the app, and label unmapped regions honestly.
```

Agents that do not support project skill discovery can read `skills/primer-design/SKILL.md` and the selected `skills/<name>/SKILL.md` directly. These are repository-local skills; they are not installed globally.

## Source and maintenance

Imported October 11, 2026 from commit [`edd87805c9ca330e16d6caa961eee763a15e484d`](https://github.com/bradfrost/skills/tree/edd87805c9ca330e16d6caa961eee763a15e484d). `skills/bradfrost-source.json` records every imported file's original path and local SHA-256 digest, plus the original digest when a file was repaired. `skills/LICENSE.bradfrost` retains the upstream MIT notice, copyright © 2026 Brad Frost Web LLC. That notice applies to the imported material; it does not select a license for the rest of Primer.

Upstream instruction content is preserved. Two local compatibility repairs are recorded in the manifest: the unchanged `product-to-storybook` description is quoted to make its frontmatter valid YAML, and its missing `reference/FIGMA-ACCESS.md` is supplied from the same commit's `ds-inspection` reference. All other imported files match upstream byte for byte. Mental-health, judgment, and setup skills were outside this design import.

Run `npm run skills:check` to verify imported file integrity, entrypoint names, and discovery links. To update, review the upstream diff, copy complete skill folders with their references, refresh the commit and file digests, and retain the license. Keep Primer-specific changes in `primer-design` and canonical docs so upstream updates do not overwrite them. A digest verifies the imported copy against its recorded bytes; it is not a security review or a behavioral test of the skill.
