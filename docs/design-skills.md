# Design skills

Three local skills live in `skills/`. Discovery links in `.agents/skills/` point at those folders.

| Skill | Use it for |
| --- | --- |
| `primer-design` | Design decisions, reviews, and Primer adoption. Start here. |
| `primer-tally` | Mapping Tally against Primer. Reference only until its owner asks for adoption. |
| `primer-notami` | Mapping Notami against Primer. Reference only while its design gate is open. |

`skills/primer-design/SKILL.md` is also the skill packed into the design kit. In this repository it reads `docs/` and `dist/contract.json`. In another project it reads the files beside itself.

Use [component guidance](component-guidance.md) for the ownership boundary. Applications own markup, interaction, data, and composition. See [design principles](design-principles.md), [the token contract](tokens.md), and [design review](design-review.md).
