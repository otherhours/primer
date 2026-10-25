# Contributing

1. Change source tokens or the type rules.
2. Add behavior tests when changing alias resolution, serialization, or terminal fallbacks.
3. Run `npm run build` and `npm run verify`, plus `python3 -m unittest discover -s tests -p 'test_*.py'` for the Python adapter.
4. Review the catalog in dark and light, at desktop and mobile widths.
5. Run the terminal example with plain output and truecolor.
6. Update the usage documents. Commit generated artifacts alongside source changes.

For design decisions, use [design review](design-review.md) to distinguish foundation defects from application-owned patterns. The [design skills](design-skills.md) guide explains the imported Brad Frost workflows and Primer's scope. Keep imported skill files unchanged; maintain local guidance in `skills/primer-design/` and run `npm run skills:check` after skill-library changes. Run `npm run docs:build` for guide or navigation changes.

CI runs on the personal macOS shell runner tagged `macos`, using Node 24 and Python 3.12 from `mise.toml`. Run `npm ci` for the Astro documentation dependencies, then `npm run site:build` to verify the complete docs, prototype, and mockup site. GitLab runs validation; Vercel hosts the site. See [the repository map](repository.md) for authored and generated file locations and [deployment](deployment.md) for hosting setup. Core token generation and adapters have no runtime dependencies. The package is private at version 0.1.0. Before a public release, choose the registry identity, add a license you intend to grant, and decide which API is stable. No license was selected on your behalf.
