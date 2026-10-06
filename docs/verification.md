# Verification record

Checked locally on October 5, 2026.

| Requirement | Evidence |
| --- | --- |
| Shared editable foundations | 81 tokens per theme in `tokens/source.json`; deterministic compilation to CSS, resolved JSON, Tokens Studio and DTCG |
| Theme/custom palette propagation | Node tests modify a primitive and assert updated semantic values and exports |
| Readable light/dark palettes | Both themes pass 4.5:1 text/button and 3:1 boundary/focus checks |
| Web component behavior | 11 real-browser checks pass at `/tests/web.html` |
| User-facing interactions | Catalog tested for theme switching, short-name error/correction, keyboard arrows/End, dialog confirmation/Escape, focus return, ASCII preview |
| Responsive catalog | 1440px desktop and 390px mobile; document width equals viewport width at both sizes |
| Terminal modes and width | 18 Node tests pass overall, including NO_COLOR, forced depth, redirected output, sanitization, grapheme/CJK truncation and 8/16/32/80-column rendering |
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
