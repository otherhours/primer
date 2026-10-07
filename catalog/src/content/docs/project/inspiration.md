---
title: Site inspiration
description: The research behind Primer's documentation structure.
---

Primer needs to explain a visual vocabulary shared by web and terminal applications. These references informed the documentation; their component libraries and palettes remain their own.

| Reference | What informed Primer |
| --- | --- |
| [Adobe Spectrum — design tokens](https://spectrum.adobe.com/foundations/design-data/design-tokens) | Explain meaning and aliases alongside raw values. The explorer shows source references and resolved themes together. |
| [GOV.UK — styles](https://design-system.service.gov.uk/styles/) | Give color, typography and spacing focused foundation pages with practical guidance. |
| [Radix Themes — color](https://www.radix-ui.com/themes/docs/theme/color) | Put visual specimens beside the variables that produce them; distinguish accent, neutral and functional color roles. |

## The platform

[Astro Starlight](https://starlight.astro.build/) supplies navigation, static search, theme selection, code formatting, and responsive documentation. Primer owns its visual specimens and token explorer. Content lives in Markdown and MDX, so changes can be reviewed in Git and edited with an LLM.

There is no hosted editor or presentation account to maintain. [GitHub Pages deployment](https://docs.astro.build/en/guides/deploy/github/) publishes a static build from the repository.
