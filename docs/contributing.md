# Contributing

1. Change source tokens, web styles, or adapter code.
2. Add behavior tests when changing alias resolution, serialization, terminal fallbacks, layout constraints, or public interactions.
3. Run `npm run build` and `npm run verify`, plus `python3 -m unittest discover -s tests -p 'test_*.py'` for the Python adapter. Open `/tests/web.html` on the catalog server for browser component regression checks.
4. Review the catalog in dark/light and mobile/desktop widths. Check the field error/correction flow, tabs with arrows/Home/End, dialog Escape/cancel/confirm and focus return, and terminal ASCII preview.
5. Run the terminal example with plain output and truecolor; inspect your own terminal background.
6. Update the API/usage documents. Commit generated artifacts alongside source changes.

CI uses Node 24 and Python 3.12 without downloading core dependencies. The public API is version 0.1.0 and private. Before a public release, choose the registry identity, add a license you intend to grant, and decide which API is stable. No license was selected on your behalf.
