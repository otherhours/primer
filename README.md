# Primer

Primer is a shared design system for web and terminal applications: tokens, typography, terminal color roles, component specifications, and working guidance specimens. Browse the [catalog](https://primer-opal.vercel.app/) for foundations, examples, and guides.

Primer defines primitives, semantic roles, and component behavior guidance. Applications own their components, interactions, data, persistence, validation, and composition. Component anatomy lives in [`specs/`](specs/). See [elements](docs/elements.md). Another project adopts the design kit from [agent kit](docs/agent-kit.md). Consumers do not need a source checkout or a registry installation.

## Design an application screen

Start with the [design standard](docs/design-standard.md) and its illustrated workspace, inbox and reading recipes. The [portable kit](docs/agent-kit.md) packages the guidance, skill and foundations for use in another repository.

## Develop

Use Node 24 and Python 3.12 as configured in `mise.toml`.

```sh
npm ci
npm run build
npm run verify
python3 -m unittest discover -s tests -p 'test_*.py'
npm run site:build
npm run site:preview
```

For the catalog development server, run `npm run dev`. See [contributing](docs/contributing.md) for checks and visual review, [repository map](docs/repository.md) for sources and generated outputs, and [deployment](docs/deployment.md) for hosting and releases.

## Guides

- [Tokens](docs/tokens.md), [web](docs/web.md), [type](docs/type.md), and [terminal](docs/terminal.md)
- [Elements](docs/elements.md), [component specifications](specs/), and [desktop patterns](docs/desktop-patterns.md)
- [Design principles](docs/design-principles.md), [design review](docs/design-review.md), and [design skills](docs/design-skills.md)
- [Design history](docs/design-history.md) records the app studies behind Primer’s foundations and desktop patterns.

Tokens are authored in `tokens/*.yaml`; generated foundation artifacts are committed. Immutable releases follow the documented release workflow. The package remains private; no license has been selected for Primer as a whole. Imported material retains its own notices.

The 0.4 default follows selected Fable decisions: Geist, neutral paper surfaces, orange, and Compact folio proportions. See [source and extraction](docs/fable-foundations.md), [component guidance](docs/component-guidance.md), and [icon motion](docs/icon-motion.md).
