# Changelog

## Unreleased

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
