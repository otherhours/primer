# Design history

Primer’s web foundations and desktop patterns grew out of several app studies. For implementation today, start with [web foundations](web.md), [desktop patterns](desktop-patterns.md), or [component guidance](component-guidance.md).

| Study | What it records |
| --- | --- |
| [Tally integration map](tally.md) | Where Fable’s theme, controls and appearance preferences lived in the Tally repository when Primer 0.4 adopted its visual direction. |
| [Fable reference](fable.md) | Which sidebar, reading layout and icon motion decisions carried into Primer, and which behaviors belonged to the app. |
| [Notami reference](notami.md) | How the AFFiNE fork’s theme variables mapped to Primer in the October 28 study. |
| [Desktop reference audit](desktop-reference-audit.md) | How the November 1 Tally and standalone Fable workspaces handled navigation, density and detail views. |

## What the Fieldpost trial taught us

Fieldpost was a one-time test of the kit. A fresh project used the extracted files and a one-line instruction to build a news inbox and an article view. [Browse the original source at the trial revision](https://gitlab.com/otherhours/primer/-/tree/ffcf5e26b4da8579f66a5dc1299bee340da3acb0/examples/news-reader).

The first pass showed that the instructions left room to choose the native desktop layout for a wide browser window. The [design standard](design-standard.md) now specifies the web workspace roles for browsers at every width.

The revised inbox used a 272px sidebar. Its article had a 660px reading column on desktop and a 350px column on a 390px phone. On the phone, the title wrapped below the artwork without horizontal scrolling. The trial also checked search recovery, saved stories and keyboard focus when returning to the list.

![Fieldpost trial showing the desktop inbox and a phone article](design-screens/fieldpost-trial.jpg)
