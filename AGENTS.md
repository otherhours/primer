# Working on Primer

Primer supplies shared primitives, semantic tokens, typography, component guidance, and working catalog specimens. Applications own their component markup, interactions, routing, data, persistence, and validation. The optional React and Web Component registries supply editable controls. Catalog-only code stays out of consumer source. See docs/component-guidance.md and docs/fable-foundations.md.

Do not introduce npm publishing or require consumers to depend on Primer's source checkout. For vanilla apps use docs/agent-kit.md. For React 19, discover items in the built /r/registry.json and follow docs/react.md. Keep the application’s installed copy and pin the namespace to a reviewed release.

For framework-independent overlays, read docs/web-components.md and /r/web/registry.json. Use @primer-web for Dialog, Popover and Dropdown Menu, and native controls for ordinary inputs. Keep markup in the host, share semantics with React and test both catalog/web-preview and examples/web-react. Keep registry/web/ as dependency-free browser ES modules. Preserve native form behavior, accessible names, focus return, license files and scope.

Use docs/getting-started.md and the catalog’s /registry/ explorer to choose an integration. For a company registry follow docs/registry.md and verify the downloadable example with npm run registry:smoke. Keep company-specific elements separate from Primer registry entries. Follow docs/enterprise.md for app-owned data, permissions and staged upgrades.

Start at docs/platform.md and docs/adoption.md. Finish the YAML guidance before adding registry/ui/<name>.tsx. Reuse native HTML, then Radix for floating interactions. Use relative sibling imports, add the entry to scripts/registry/build.mjs and include a live example in catalog/preview/examples, an Astro component page and tests. Check the role in dist/contract.json. Update generated outputs with npm run build. Run npm run verify, npm run site:build, npm run registry:smoke and npm run test:browser. Populate a real workspace and check both themes and phone width. The generated foundation.css is a build output.

Use primitives → semantic roles → component guidance. New visual decisions start in tokens/*.yaml or specs/*.yaml. Standard follows a documented recipe, Composition combines app-owned controls, and Extension updates the guidance first. See docs/token-procedures.md.

The current default is Geist, neutral paper surfaces, orange, and light/dark/system appearance derived from selected Fable decisions. Applications keep their own implementations and appearance until adoption is explicitly requested. Start design work in skills/primer-design/SKILL.md and docs/design-standard.md; use primer-tally or primer-notami for those reference integrations.

Maintain canonical guides in docs/, not generated catalog/src/content/docs/guides/. Maintain tokens in tokens/*.yaml, not generated dist/. Follow docs/contributing.md for validation. Keep catalog-only player code and artwork separate from supported consumer runtime exports.
