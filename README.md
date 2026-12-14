# Primer

Primer is the Otherhours design system for web and terminal applications. Its default theme is **Newton**. Use its tokens and HTML recipes anywhere, or copy editable React controls and Web Components into your app with shadcn.

[Get started](docs/getting-started.md) · [Explore the registry](https://otherhours.gitlab.io/primer/registry/) · [Browse the catalog](https://otherhours.gitlab.io/primer/)

## Share components across applications

- [Build a registry](docs/registry.md) walks through publishing a Web Component, installing its shared dependency in a separate app and pinning a release on GitLab Pages.
- [Use Primer in an enterprise application](docs/enterprise.md) connects a React table to a company registry, handles concurrent edits and rolls out to one team first.

## Choose an integration

- [Web Components](docs/web-components.md) provides Dialog, Popover and Dropdown Menu for static HTML, Astro and React 19. Download the [static starter](https://otherhours.gitlab.io/primer/examples/primer-web.zip) or install editable JavaScript with `@primer-web`.
- [React 19 and Vite](docs/react.md) offers eight source components and a records workspace through the optional `@primer` shadcn registry. Tailwind v4 utilities are opt-in.
- [Architecture and audit](docs/platform.md) explains how native controls, Radix and the existing CSS fit together.
- [Adoption plan](docs/adoption.md) covers Atlas, Openband, Wick and Tally.

## Use the framework-independent design kit

[Download the design kit](https://otherhours.gitlab.io/primer/design/primer-design.zip) and save the ZIP in your app’s root. From that directory, run the following commands.

```sh
mkdir -p .agents/skills
unzip primer-design.zip -d .agents/skills
node .agents/skills/primer-design/check.mjs --verify
```

Commit the extracted folder to pin the snapshot. Add this line to your app’s `AGENTS.md`.

> For interface work, read .agents/skills/primer-design/SKILL.md. Copy the recipe's screen specimen, keep its control classes, and compare the rendered screen with its desktop and phone references.

See the [design standard](docs/design-standard.md) for screen recipes and the [adoption guide](docs/agent-kit.md) for stylesheets and upgrades.

## Develop

Use Node 24 and Python 3.12 as configured in `mise.toml`.

```sh
npm ci
npm run build
npm run verify
python3 -m unittest discover -s tests -p 'test_*.py'
npm run site:build
npm run registry:smoke
npx playwright install chromium
npm run test:browser
npm run site:preview
```

For the catalog development server, run `npm run dev`. See [contributing](docs/contributing.md) for checks and visual review, [repository map](docs/repository.md) for sources and generated outputs, and [deployment](docs/deployment.md) for hosting and releases.

## Guides

- [Tokens](docs/tokens.md), [web](docs/web.md), [type](docs/type.md), and [terminal](docs/terminal.md)
- [Elements](docs/elements.md), [component specifications](specs/), and [desktop patterns](docs/desktop-patterns.md)
- [Design principles](docs/design-principles.md), [design review](docs/design-review.md), and [design skills](docs/design-skills.md)
- [Design history](docs/design-history.md) records the app studies behind Primer’s foundations and desktop patterns.

Tokens are authored in `tokens/*.yaml`; generated foundation artifacts are committed. Immutable releases follow the documented release workflow. The npm package remains private. Primer source uses the [MIT license](LICENSE). Imported material retains its own notices.

The 0.4 default follows selected Fable decisions: Geist, neutral paper surfaces, orange, and Compact folio proportions. See [source and extraction](docs/fable-foundations.md), [component guidance](docs/component-guidance.md), and [icon motion](docs/icon-motion.md).
