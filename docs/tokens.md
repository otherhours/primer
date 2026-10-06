# Token contract

`tokens/source.json` uses Tokens Studio's `type`/`value` JSON representation. Primitive tokens live in `global`; semantic theme roles live in `dark` and `light`. Theme sets override primitive keys only when deliberately needed. `$themes` and `$metadata` describe interchange behavior.

References such as `{palette.violet.300}` are resolved across the combined global/theme set. The compiler rejects missing references, type mismatches, cycles, malformed color/dimension/duration values, and unsupported types. New supported token types require a deliberate compiler transform.

## Outputs

- CSS variables use `--il-` plus kebab-case paths: `color.accentStrong` becomes `--il-color-accent-strong`. CSS retains aliases so changing a primitive variable also changes its semantic consumers.
- `themes.json` has `dark` and `light` objects keyed by dotted paths. All aliases are resolved. Colors are six-digit hex; web dimensions are px strings; terminal dimensions are cell numbers.
- `tokens-studio.json` preserves the source sets and references for Supernova sync.
- `tokens.dtcg.json` converts names/types and dimension/duration units to the Design Tokens Community Group format. Theme sets are separate groups, and cross-group aliases explicitly address `global`. Terminal symbol strings live under `$extensions.io.inkline.terminalSymbols`, because arbitrary strings are outside the standard token type vocabulary. The export is not advertised as a Supernova import path; use Tokens Studio JSON for that.

## Customization

1. Edit primitives or semantic aliases in the source.
2. `npm run build` regenerates all outputs deterministically.
3. `npm run verify` checks references, generated drift, text/control contrast, and terminal fallbacks.
4. Reload the catalog and check both themes, mobile layout, and your actual terminal background.

Do not edit generated files directly. Generated files are tracked so apps and designers can consume the repository without a build tool. CI rejects stale outputs.

Treat removal/renaming of tokens, CSS classes, or public component APIs as a breaking change. Adding tokens is additive. Palette changes still need visual review even if the API remains compatible.
