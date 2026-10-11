# Token contract

`tokens/source.json` is the canonical **DTCG 2025.10** token document. The source and `dist/tokens.dtcg.json` use the same standard representation. Tokens Studio is a generated compatibility output, not the authoring format.

References:

- [DTCG format specification](https://www.designtokens.org/tr/2025.10/format/)
- [DTCG color specification](https://www.designtokens.org/tr/2025.10/color/)

## Authoring

Primitive tokens live in `global`; semantic theme roles live in `dark` and `light`. These group names and how Primer combines them are application conventions. They do not claim implementation of the separate DTCG Resolver Module for theme contexts.

A token has `$value` and a type declared with `$type`, inherited from a parent group, or inferred from a whole-token alias. `$description`, `$deprecated`, and `$extensions` are preserved in the DTCG output.

```json
{
  "global": {
    "palette": {
      "red": {
        "$type": "color",
        "$value": {
          "colorSpace": "srgb",
          "components": [1, 0, 0],
          "alpha": 1
        }
      }
    },
    "space": {
      "small": {
        "$type": "dimension",
        "$value": { "value": 4, "unit": "px" }
      }
    }
  },
  "dark": {
    "color": {
      "error": { "$type": "color", "$value": "{global.palette.red}" }
    }
  }
}
```

This fragment illustrates the syntax; a full Primer source also requires `light` and the terminal symbol extension.

Colors use normalized red/green/blue components from 0 to 1. Divide an 8-bit RGB channel by 255; `[196/255, 181/255, 253/255]` corresponds to `#c4b5fd` (JSON needs the evaluated numbers, not expressions). Components are authoritative. The optional six-digit `hex` fallback must agree with the components or the build fails. Fully opaque colors may omit `alpha`; Primer's current terminal contract requires opacity 1.

Dimensions use `{ "value": 4, "unit": "px" }` or `rem`. Durations use `ms` or `s`. Font families are a single name or an ordered array. Font weights are numeric (1–1000) or supported DTCG weight names. Cubic Bézier values are four numbers; terminal cell sizes and widths use `number`.

## Architecture and consumption

Primer maps to the definitions → usage → components vocabulary used by Brad Frost's token architecture skill:

| Tier | Primer location | Consumer rule |
| --- | --- | --- |
| Definitions | `global.palette`, spacing, type, radius, motion, and terminal scales | Author shared values here |
| Usage | `dark` and `light` semantic roles such as `color.text` and `color.accentFill` | Prefer these roles for themed product decisions |
| Components | Optional aliases in the consuming application | Add only for independently adjustable component decisions |

Primer intentionally stops at foundations. A button can use `--primer-color-accent-fill` and `--primer-color-on-accent` directly; it does not need a second pair of aliases just to complete a three-tier diagram. An app may introduce its own component aliases when different button variants need independent mapping. Those aliases belong to the app unless Primer's ownership scope changes.

Within the canonical source, prefer aliases for semantic roles when a definition already represents the value. A new raw semantic value needs a reason: otherwise a shared palette change may bypass it. Keep readable labels paired with their filled surfaces, and resolve both sides in each theme before checking contrast.

Judge tier structure from this source, not resolved `themes.json`: a literal in generated output may have originated from a valid alias chain. In product reviews, inspect authored CSS and templates, exclude generated/vendor copies, and distinguish hardcoded foundation values from application-owned structural CSS. An alias graph check does not prove that a product consumes the roles correctly.

See [design skills](design-skills.md) for the imported architecture workflow and [design review](design-review.md) for evidence and verification conventions.

## References and validation

Whole-token aliases are fully qualified: `{global.palette.brown.300}`. The compiler also supports chained aliases, inherited group types, group `$root` tokens, local JSON Pointers via `$ref`, and property-level references inside structured values.

```json
{
  "accent": { "$type": "color", "$ref": "#/global/palette/brown/300/$value" },
  "gap": {
    "$type": "dimension",
    "$value": {
      "value": { "$ref": "#/global/terminal/space/large/$value" },
      "unit": "px"
    }
  }
}
```

The compiler rejects cycles, missing paths, incompatible whole-token types, invalid names/values, legacy `type`/`value` token nodes, malformed pointers, and ambiguous CSS names. Property references resolve before value validation.

## Supported scope

The source follows DTCG syntax. Primer's compiler is a deliberately scoped translation tool, not a complete DTCG implementation or a conformance-certified tool. It supports the types used by this system: `color`, `dimension`, `fontFamily`, `fontWeight`, `duration`, `cubicBezier`, and `number`.

Current output limits:

- Only opaque sRGB colors are translated. Other color spaces, `none` components, and alpha below 1 fail explicitly; they are not silently flattened or approximated.
- Composite types such as shadows, gradients, borders and typography require future transforms and currently fail explicitly.
- Group `$extends` and external-file references are not implemented. Local JSON Pointers are supported.
- Theme composition uses Primer's `global` plus `dark`/`light` groups, rather than a DTCG resolver document.

## Terminal extensions

Arbitrary symbol strings are not standard token types. They live in the source's vendor extension:

```json
"$extensions": {
  "io.primer.terminalSymbols": {
    "terminal.symbols.success": "✓",
    "terminal.symbols.warning": "!",
    "terminal.symbols.error": "×",
    "terminal.symbols.info": "i",
    "terminal.symbols.progress": "━",
    "terminal.symbols.empty": "─"
  }
}
```

The application adapters still receive these established dotted keys. Their six values plus 75 standard tokens produce the existing 81-value per-theme contract. Custom vendor extension metadata survives the canonical export.

## Outputs

- `tokens.css`: CSS custom properties named `--primer-` plus kebab-case paths. Same-set/global curly aliases remain CSS variable references. Property pointers and cross-theme references are resolved during the build.
- `themes.json`: `dark` and `light` objects with existing dotted keys and resolved app-facing values. Colors become six-digit hex; dimensions/durations become unit strings; font stacks become CSS strings; terminal cells remain numbers.
- `tokens.dtcg.json`: a serialized copy of the canonical source, retaining structured values, aliases, metadata and extensions.
- `tokens-studio.json`: a generated legacy `type`/`value` compatibility document with global/dark/light sets, aliases, `$themes` and token ordering. Dimension roles map to Tokens Studio types as needed. Use this for the existing Supernova CLI integration.

Do not edit generated files. Commit them alongside source changes so consumers can use the repository without building. CI rejects stale outputs.

## Customization and compatibility

1. Edit the canonical source.
2. Run `npm run build` and `npm run verify`.
3. Reload the catalog and inspect both themes and your actual terminal.

The migration retains every pre-migration resolved consumer value; `tests/fixtures/themes-v0.1.json` records the legacy values. A regression test compiles a frozen migrated input fixture against those values, so future palette edits remain free to change colors without rewriting the migration fixture. Public CSS variable names, JSON consumer keys and adapter APIs stay compatible. Source-authoring syntax changes from `type`/`value` to `$type`/`$value`; old files are intentionally rejected.

Renaming/removing public tokens or changing APIs is a breaking change. Palette changes still need visual review even if all compatibility checks pass.
