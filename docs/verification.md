# Verification record

Checked locally on October 5, 2026.

| Requirement | Evidence |
| --- | --- |
| Shared editable foundations | Sand/brown product tokens in `tokens/*.yaml`; deterministic compilation to CSS, resolved JSON, the public contract, and a DTCG exchange file |
| Theme/custom palette propagation | Node tests modify a primitive and assert updated semantic values and exports |
| Readable light/dark palettes | Both themes pass 4.5:1 text/button and 3:1 boundary/focus checks |
| Type rules | `styles/type.css` sets the Outfit scale and text colors. No components shipped in this October 5 verification pass. See [elements](elements.md) for the later component milestone. |
| User-facing review | Catalog covers theme switching and the type scale |
| Responsive catalog | 1440px desktop and 390px mobile; document width equals viewport width at both sizes |
| Terminal modes and width | 32 Node tests pass overall, including NO_COLOR, forced depth, redirected output, sanitization, grapheme/CJK truncation and 8/16/32/80-column rendering |
| Python script adapter | 4 unittest checks pass; example runs with shared theme values |
| Artifact freshness | `npm run check` passes |
| Local consumption | npm package dry-run contains required exports; JS and Python examples run |
| Contract checks | `npm run tokens:check`, `npm run tokens:diff`, and `npm run release:check` |

## Repeat the checks

```sh
npm run verify
python3 -m unittest discover -s tests -p 'test_*.py'
npm run demo:terminal
python3 examples/script.py
npm run dev
```

GitLab CI runs the Node/Python checks, the site build, and the terminal example without a runner tag requirement. The shell runner must accept untagged jobs and provide `mise`. Review the catalog visually after palette or type changes. This record is evidence of an earlier implementation pass, not a claim that later changes are automatically verified.

## DTCG migration checks

The source now uses DTCG 2025.10 token syntax and structured sRGB colors. The canonical export preserves source values and metadata. All 81 resolved per-theme values were compared with the pre-migration output and remained unchanged. A frozen DTCG input/legacy output fixture pair preserves this compiler regression check while allowing future palette edits. Additional tests cover group type inheritance, chained aliases, JSON Pointers/property references, unit/font conversion, extensions, invalid/cyclic references, and explicit unsupported-feature errors. See `docs/tokens.md` for the compiler’s supported scope.
