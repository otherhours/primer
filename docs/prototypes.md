# Prototype review library

This library runs on **Fractal**, using its standard Mandelbrot interface. Browse the study families, choose an alternative, and open its review notes under Documentation for the design question, suggested actions, and limitations.

The demos remain standalone HTML pages. Fractal embeds them without changing their application code. The preview’s full-page link opens the original demo. The bottom source and information panel is hidden so previews use the full available height. Review notes remain available under Documentation.

## Review a study

Use the native preview resize controls to inspect different widths. Each study family has native Fractal variants. Exploration, Original, and Reference describe the material; none indicates approval. Rounds in layout notes indicate chronology.

Use the demo’s own Reset demo control to restore its saved tasks. Some alternatives share browser storage; reload a preview after editing tasks in another alternative. Open alternatives in separate browser tabs when comparing. The former custom comparison and reset toolbar have been replaced by Fractal’s standard interface and the demos’ own controls.

## Run and share

From the repository root:

- `npm run prototypes` starts the Fractal development server at `http://127.0.0.1:3000`.
- `npm run prototypes:build` exports the complete static library to `work/fractal/site/`.

Serve or share that entire exported directory. Its asset paths are relative, so it can be hosted under a subdirectory. Build the library before opening the repository’s `index.html`; that entrypoint and `prototypes/index.html` open the static Fractal export. Old study ID bookmarks resolve to the corresponding Fractal alternative. Former comparison and viewport fragment parameters are not restored.

The development server serves the authored demo files directly. Reload the preview after editing HTML, CSS, or JavaScript. Restart the server after changing a study registration. No repository-private files are exposed: only the specified demo, font, brand, stylesheet, example, and generated token assets are staged.

## Add an HTML page

Keep authored HTML, CSS, and JavaScript in `prototypes/`. Register the page in `prototypes/studies.mjs` with a stable ID, name, family, note, and relative URL. Query strings can select alternatives within the same HTML page. Add review context to `questions` when introducing a family.

`scripts/fractal-library.mjs` converts these registrations to Fractal templates and variant configuration, stages the assets, and adds canonical review documentation. All generated Fractal inputs and exported files live under ignored `work/fractal/`; edit the demos and registry, not those generated files. Primer still owns foundations, while the demos own components and layouts.

Run `npm run verify`, `npm run prototypes:build`, and `npm run docs:build` after changing the integration. Check the actual Fractal UI, notes, alternative selection, preview resizing, full-page links, and demo interactions in a browser.

## Dependency maintenance

Fractal 1.5.15 and Mandelbrot 1.10.3 bring older transitive tooling dependencies. A compatible Lodash override removes the critical advisory, but npm still reports upstream advisories, including high-severity findings. Use the static export for publishing; keep the development server for trusted local work. Review dependency updates before expanding its use.
