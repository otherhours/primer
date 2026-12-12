# Changelog

## Unreleased

### 0.4.0 development

- Add the [Web Components pilot](docs/web-components.md) with a separate `@primer-web` registry, HTML starter and interactive catalog examples. The existing `@primer` items, their paths and the vanilla CSS API remain compatible.
- Move the catalog, design kit, and shadcn registry to [GitLab Pages](https://otherhours.gitlab.io/primer/). Update the `@primer` namespace to `https://otherhours.gitlab.io/primer/r/{name}.json` for new installs. Existing source stays in each application.
- Add an opt-in React 19 source registry with Button, Input, Select, Dialog, Popover, Dropdown Menu, Data Table, Command Palette and an Atlas-inspired workspace. Existing consumers keep their CSS, snapshots and appearance. No consumer migration is required.
- Add generated Tailwind v4 semantic utilities, interactive Astro examples, a Vite starter, installation checks and a [migration guide](docs/react.md). The Menu spec maps to `@primer/dropdown-menu`. Select now has guidance. Existing button sizes retain the same minimum target height.

- Give the design kit copyable workspace, inbox, and reading screens, a control stylesheet, and resolved token values in the contract. The kit checker rejects raw colors, raw lengths, and unknown control classes so a consumer does not invent them.
- Adopt the selected Fable-derived default: Geist, neutral paper layers, orange, and contrast-safe semantic action pairs. Preserve public token names and aliases; retain brown as an explicit alternate.
- Add workspace, focus, opacity and motion roles, component behavior guidance, native-control specimens, and six authored icon motion examples with local artwork provenance and static fallbacks.
- Clarify Primer's guidance-first ownership. Applications retain their components. The badge runtime, terminal renderer, framework CSS adapters, and development component distribution are removed. Terminal cell counts remain in `tokens/terminal.yaml`, and the badge remains a spec in `specs/badge.yaml`. The previous broad component roadmap is superseded.


- Add desktop navigation roles and a left-navigation spec: labeled 240px/220px navigation, a 64px compact reference, 44px targets, and shared icon, label, and grouping dimensions. Open-canvas navigation now shares the quiet neutral toolbar surface. Preserve the earlier profile and toolbar-only composition.
- Document desktop patterns and source evidence from Tally and Fable before adopting them in Wick. Publish the pattern handbook, reference audit, Fable guide, and side-rail specimen; render composition guidance in the spec catalog. Applications retain their own themes, components, and behavior.
- Add an opt-in open-canvas desktop profile and violet accent: white or charcoal workspace, lavender selection, a 64px toolbar, a 1040px content measure, and responsive contextual-column roles. Document open Home, People, and Tools compositions for reuse across Wick, Tally, and Fable without changing existing themes.
- Add an opt-in comfortable desktop density: 15px working text, 44px controls, 48px rows, a focused content width, and responsive page spacing. Document restrained navigation and contextual actions for Wick, Tally, and Fable to compose in their own interfaces.
- Add the opt-in native desktop profile: system interface font, semantic surfaces and selection, quieter elevation, rounded controls, and shared spacing. Wick adopts it; Tally and Fable can consume the same foundation snapshot.
- Add CSS-only `data-primer-theme="system"` appearance, including alternate accents, without changing explicit dark/light defaults.
- Add typed shadow serialization to preserve elevation in the DTCG interchange file, and contrast guarantees for desktop surfaces and selection.

### 0.2.0

- Tokens are authored in YAML. DTCG is a generated exchange file.
- Public names use the base / subdued / strong scale. Old names remain as deprecated aliases.
- Chart series and `color.critical.on-fill` are part of the public contract.
- The palette is public but deprecated. It becomes internal in 1.0.0.
- Contrast and scale-order guarantees fail the build when they do not hold.
- `dist/contract.json` and `dist/tokens.d.ts` describe the public contract without values.
- `tokens:check`, `tokens:migrate`, `tokens:diff`, and `release:check` enforce the contract.
- One accent is active at a time. Brown is the default; green, amber, and blue are `data-primer-accent` values. Red is reserved for critical, and the build rejects an accent fill that matches it.
- The package name is `@hyugin/primer`. Apps get a delivered bundle, not a registry install.
- `dist/adapters/shadcn.css` and `dist/adapters/affine.css` are generated reference adapters for Tally and Notami. Neither app imports them yet.
- The Tally and Notami reference guides and the `primer-tally` and `primer-notami` skills describe each mapping and its open decisions.
- `npm run deliver` exists but has not been run. Delivery waits until an app's owner asks for adoption.
- Component specs live in `specs/`. Primer does not ship web components.
- Letter spacing is a percent in the source. The DTCG file converts it to pixels for each style.
- Stylelint is not installed. Custom properties were not added. Neither has a current need.

## 0.1.0

- First tagged baseline, before the YAML token contract.
