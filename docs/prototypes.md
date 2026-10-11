# Prototype review library

The repository includes a small static shell for browsing standalone HTML prototypes. Open `index.html`, browse or filter the studies, and use the review guide for the design question, suggested actions, and limitations.

The shell embeds each demo without changing its application code. It has no runtime dependencies and does not turn prototypes into exported Primer components.

## Review a study

Use the narrow-view control to inspect a phone-sized viewport. Exploration, Original, Reference, and Visual study describe the material; none indicates approval. Rounds in layout notes indicate chronology.

Use the demo’s own Reset demo control to restore its saved tasks. Some alternatives share browser storage; reload a preview after editing tasks in another alternative. Open alternatives in separate browser tabs when comparing.

## Run and share

Run `npm run prototypes` after changing the study registry. This refreshes the committed browser catalog, then prints the local path to `index.html`. `npm run prototypes:build` is an equivalent command for CI and deployment workflows.

The shell and prototypes use relative paths, so they work when opened from the filesystem or hosted with the repository assets under a subdirectory. Study bookmarks use stable hashes such as `#sunsama-agenda`.

## Add an HTML page

Keep authored HTML, CSS, and JavaScript in `prototypes/`. Register the page in `prototypes/studies.mjs` with a stable ID, name, family, note, and relative URL. Query strings can select alternatives within the same HTML page. Add review context to `questions` when introducing a family.

`scripts/prototypes.mjs` serializes the registry to `prototypes/catalog.js` for the browser shell. Edit the registry rather than the generated catalog. Primer still owns foundations, while the shell and demos own their components and layouts.

Run `npm run verify`, `npm run prototypes:build`, and `npm run docs:build` after changing the integration. Check search, filters, notes, selection, preview resizing, full-page links, and demo interactions in a browser.

## Retain, archive, or delete

Keep an active prototype while it supports an open design question. Preserve it as a reference when it records a consequential decision, a rejected direction worth remembering, or a useful interaction case study. Set `lifecycle: 'archived'` on preserved studies that should leave the default catalog without losing their stable links.

Delete prototypes that duplicate a better study, no longer run, contain no durable learning, or would mislead readers without unavailable context. Record important conclusions in durable documentation before deleting the artifact; the prototype should not be the only explanation of a decision.
