# Primer

Primer is a shared design system for web and terminal applications: tokens, typography, terminal adapters, component specifications, and shipped Web Components. Browse the [catalog](https://primer-opal.vercel.app/) for foundations, examples, and guides.

Primer owns the markup, appearance, interaction, and public API of its shipped elements. Applications own their data, persistence, validation, and page composition. See [elements and delivery](docs/elements.md) for what is shipped and how to use hosted or offline bundles. Consumers do not need a source checkout or a registry installation.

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
- [Elements and delivery](docs/elements.md), [component specifications](specs/), and [desktop patterns](docs/desktop-patterns.md)
- [Design principles](docs/design-principles.md), [design review](docs/design-review.md), and [design skills](docs/design-skills.md)
- [Tally](docs/tally.md), [Notami](docs/notami.md), and [Fable](docs/fable.md) reference maps

Tokens are authored in `tokens/*.yaml`; generated foundation artifacts are committed. Component development outputs are ignored, and immutable releases follow the documented release workflow. The package remains private; no license has been selected for Primer as a whole. Imported material retains its own notices.
