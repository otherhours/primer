# Contributing

1. Change the YAML in `tokens/` or the type rules.
2. Add behavior tests when changing alias resolution, serialization, or terminal fallbacks.
3. Run `npm run build`, `npm run tokens:check`, and `npm run verify`, plus `python3 -m unittest discover -s tests -p 'test_*.py'` for the Python adapter.
4. Review the catalog in dark and light, at desktop and mobile widths, including an alternate accent.
5. Run the terminal example with plain output and truecolor.
6. Update the usage documents. Commit generated artifacts alongside source changes.
7. For a release, run `npm run release:check`, tag `v*`, and deliver from that tag.

For design decisions, use [design review](design-review.md) to distinguish foundation defects from application-owned patterns. The [design skills](design-skills.md) guide explains the imported Brad Frost workflows and Primer's scope. Keep imported skill files unchanged; maintain local guidance in `skills/primer-design/`, `skills/primer-tally/`, and `skills/primer-notami/`, and run `npm run skills:check` after skill-library changes. Run `npm run docs:build` for guide or navigation changes.

CI has no runner tag requirement. It needs a shell runner that accepts untagged jobs and provides `mise`, using Node 24 and Python 3.12 from `mise.toml`. Run `npm ci` for the Astro documentation dependencies, then `npm run site:build` to verify the complete docs, prototype, and mockup site. GitLab runs validation; Vercel hosts the site. See [the repository map](repository.md) for authored and generated file locations and [deployment](deployment.md) for hosting setup. Core token generation and adapters have no runtime dependencies. The package name is `@hyugin/primer`. It stays private. Apps receive a delivered bundle, not a registry install. No license was selected. Protect `v*` tags in GitLab so a published tag cannot be moved.
