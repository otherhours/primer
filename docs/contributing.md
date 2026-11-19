# Contributing

1. Change authored source: YAML in `tokens/`, type rules, or an element's implementation and public contract.
2. Add behavior tests when changing alias resolution, serialization, or terminal fallbacks.
3. Run `npm run build`, `npm run tokens:check`, and `npm run verify`, plus `python3 -m unittest discover -s tests -p 'test_*.py'` for the Python adapter.
4. Review the catalog in dark and light, at desktop and mobile widths, including an alternate accent.
5. Run the terminal example with plain output and truecolor.
6. Update the usage documents. Commit generated foundation artifacts alongside source changes. Component development output is ignored; retain immutable release archives through the element release workflow.
7. For a release, run `npm run release:check`, tag `v*`, and deliver from that tag.

When reviewing an existing checkout, run `npm run build:elements` and `npm run build:distribution`, then `npm run verify` before a full build. This prepares ignored component output without overwriting committed foundations before their freshness check.

For element and delivery changes, follow [elements](elements.md) for the build, public declarations, browser checks, immutable release checks, and hosted/local loading paths. Keep the existing foundation and terminal interfaces compatible. The existing badge is a compatibility surface; guidance specimens do not add shared controls or migrate Fable.

For design decisions, use [design review](design-review.md) to distinguish foundation or shared element defects from application-owned patterns. The [design skills](design-skills.md) guide explains the imported Brad Frost workflows and Primer's scope. Keep imported skill files unchanged; maintain local guidance in `skills/primer-design/`, `skills/primer-tally/`, and `skills/primer-notami/`, and run `npm run skills:check` after skill-library changes. Run `npm run docs:build` for guide or navigation changes.

CI has no runner tag requirement. It needs a shell runner that accepts untagged jobs and provides `mise`, using Node 24 and Python 3.12 from `mise.toml`. It builds the ignored component artifacts before freshness checks, installs Chromium and WebKit, and runs the browser delivery suite as well as the existing checks. Run `npm ci`, `npm run build`, and `npm run verify` locally, then `npm run site:build` to verify the complete documentation site. GitLab runs validation; Vercel hosts the site. See [the repository map](repository.md) for authored and generated file locations and [deployment](deployment.md) for hosting setup. Core token generation and terminal adapters have no runtime dependencies. The package name is `@hyugin/primer` and stays private. Consumers use hosted browser files or a delivered local bundle without a registry install. No license was selected. Protect `v*` tags in GitLab so a published tag cannot be moved.
