# Verification record

Checked locally on October 5, 2026.

| Requirement | Evidence |
| --- | --- |
| Shared editable foundations | Sand/brown product tokens in `tokens/source.json` (89 resolved values per theme, including fill and hairline roles); deterministic compilation to CSS, resolved JSON, Tokens Studio and DTCG |
| Theme/custom palette propagation | Node tests modify a primitive and assert updated semantic values and exports |
| Readable light/dark palettes | Both themes pass 4.5:1 text/button and 3:1 boundary/focus checks |
| Web component behavior | 13 real-browser checks pass at `/tests/web.html`, including lists, shortcut chips, empty states, and menus |
| User-facing interactions | Catalog tested for theme switching, short-name error/correction, keyboard arrows/End, dialog confirmation/Escape, focus return, ASCII preview |
| Responsive catalog | 1440px desktop and 390px mobile; document width equals viewport width at both sizes |
| Terminal modes and width | 32 Node tests pass overall, including NO_COLOR, forced depth, redirected output, sanitization, grapheme/CJK truncation and 8/16/32/80-column rendering |
| Python script adapter | 4 unittest checks pass; example runs with shared theme values |
| Artifact freshness | `npm run check` passes |
| Local consumption | npm package dry-run contains required exports; JS and Python examples run |
| Supernova local compatibility | Official CLI 2.3.3 help confirms flags; its loader accepts the payload and two mappings with dryRun enabled |
| Supernova remote operation | Not verified: no account API key/design-system ID supplied |

## Repeat the checks

```sh
npm run verify
python3 -m unittest discover -s tests -p 'test_*.py'
npm run demo:terminal
python3 examples/script.py
npm run dev
```

Open `http://localhost:4321/tests/web.html` for the browser checks. CI runs the Node/Python checks and terminal example; browser checks currently require opening this page. Review the catalog visually after palette or component changes. This record is evidence of the initial implementation, not a claim that later changes are automatically verified.

## DTCG migration checks

The source now uses DTCG 2025.10 token syntax and structured sRGB colors. The canonical export preserves source values and metadata. All 81 resolved per-theme values were compared with the pre-migration output and remained unchanged. A frozen DTCG input/legacy output fixture pair preserves this compiler regression check while allowing future palette edits. Additional tests cover group type inheritance, chained aliases, JSON Pointers/property references, unit/font conversion, extensions, invalid/cyclic references, and explicit unsupported-feature errors. See `docs/tokens.md` for the compiler’s supported scope.
