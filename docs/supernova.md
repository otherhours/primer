# Supernova integration

Inkline follows Supernova's documented CLI sync path for Tokens Studio JSON. The canonical DTCG tokens in `tokens/source.json` are authoritative; Supernova receives a copy for design-system documentation and downstream automation. This avoids two independent places editing the same values.

Official references:
- [Tokens Studio sync and CLI arguments](https://developers.supernova.io/latest/supernova-cli/cli-commands/sync-tokens-studio-data/tokens-studio-101-bmB0dwM8)
- [Sync settings and mapping](https://developers.supernova.io/latest/supernova-cli/cli-commands/sync-tokens-studio-data/configuring-sync-behaviors-6J370dXX)
- [Installing the CLI](https://developers.supernova.io/latest/supernova-cli/what-is-supernova-cli-mrXWAWFd)

## Setup

1. Create/select a Supernova design system, its `Default` brand, and a theme named `Light`. Change the mapping names if your workspace uses different names. The target brand/theme must already exist.
2. Obtain your Supernova API key and design-system ID from your account. Keep credentials out of Git.
3. Install the official CLI: `npm install --global @supernovaio/cli@2.3.3` (or install a pinned local version in your tooling environment).
4. Set `SUPERNOVA_API_KEY` and `SUPERNOVA_DESIGN_SYSTEM_ID` in your shell or secret manager. The wrapper reads environment variables; it does not automatically load `.env` files.
5. Run `npm run build`, `npm run verify`, then `npm run supernova:sync`.

The checked-in configuration enables `dryRun: true`, `verbose: true`, and `preciseCopy: false`. Initial sync checks mapping without writing remote data. Once the dry run is successful, set `dryRun` to `false` and run again to send the tokens. Leave `preciseCopy: false` unless you deliberately want full-copy deletion semantics.

The wrapper invokes `supernova sync-tokens` with the documented API-key, design-system ID, token-file, and configuration arguments. It never prints the API key. As with the vendor CLI itself, the key is passed as a process argument, so use a trusted local/CI environment.

## Mapping

- `global` + `dark` → `Default` brand base values (`supernovaTheme: null`).
- `global` + `light` → `Default` brand `Light` theme overrides.

Payload: `dist/tokens-studio.json`. Settings: `integration/supernova.settings.json`. The DTCG file is the canonical interchange copy. The build converts it into the Tokens Studio compatibility format used by this integration.

## Tokens Studio option

The generated file also includes `$themes` and token-set ordering. If you prefer a Tokens Studio workflow, load the file through your plugin/storage provider, connect Supernova following its integration instructions, and push there. Decide whether the repository or plugin is your authoring source before editing; generated files must not become an independent source of truth.

## Verification and limits

Local tests check the exported token structure and alias/theme contract. The command flags and configuration loader were also checked against official CLI 2.3.3. A configured account, compatible installed CLI, successful dry run, and successful live sync are required to verify remote operation. No account credentials were supplied while creating this repository, so live sync is not verified. No workflow automatically sends tokens to Supernova or stores credentials.
