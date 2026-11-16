# Prototypes and mockups

Open the repository's `index.html` to browse prototypes, mockups, and references in one library. Search by name, idea, source path, or tag; use the project and type filters to narrow the work. The generated `prototypes/README.md` project index lists every registered study and its editable source so the work is also easy to find in an editor.

The library includes Notami, Commonplace, Tally, Daybook, Duet, Fable, and Primer visual studies. Interactive HTML prototypes and static image mockups are labeled separately. The shell previews the original files without changing application code. It has no runtime dependencies and does not turn prototypes into exported Primer components.

## Site navigation

The documentation and study library use a site-owned workspace sidebar with Docs and Studies links. On desktop, the sidebar can be collapsed and the choice is remembered locally. On smaller screens it opens as a drawer; Escape, the close control, or the backdrop closes it. Search and Settings stay at the bottom of the sidebar. These are local site compositions for exploration, not a standardized Primer interaction or a component API. The study library remains usable from a local file, where the hosted documentation link is unavailable.

## Find the source

| Location | Maintain here |
| --- | --- |
| `prototypes/collections/<project>.mjs` | Names, projects, types, tags, review context, and source locations |
| `prototypes/studies.mjs` | Collection imports and the normalized metadata contract |
| `prototypes/<project>/` | Application-owned HTML, CSS, JavaScript, and local assets |
| `prototypes/_templates/` | Shared Tally markup and authored page templates |
| `output/imagegen/` | Original UI concept images and prompts |
| `assets/brand/` | Brand artwork, identity studies, and export packages |
| `product-inspection/` | Review reports, captured evidence, and work orders |

The generated `prototypes/catalog.js` drives the browser; `prototypes/README.md` is the matching editor index. Edit the collection modules, then rebuild both. Keep original app and asset paths stable: existing bookmarks, relative links, and browser demo storage depend on them. The retained Duet files are a standalone build in `prototypes/duet/dist/`; an upstream project source is not included.

## Review a study

Use the narrow-view control to inspect a phone-sized viewport. Exploration, Mockup, Reference, and Archived describe the material; none indicates approval. Rounds in layout notes indicate chronology. A static mockup shows the original image; its pictured controls are not interactive.

Use the demo’s own Reset demo control to restore its saved tasks. Some alternatives share browser storage; reload a preview after editing tasks in another alternative. Open alternatives in separate browser tabs when comparing.

## Run and share

Run `npm run prototypes` after changing a collection or HTML template. This rebuilds the template workshop pages and refreshes the committed browser catalog and project index, then prints the local path to `index.html`. `npm run prototypes:build` is an equivalent command for CI and deployment workflows.

The shell and prototypes use relative paths, so they work when opened from the filesystem or hosted with the repository assets under a subdirectory. Study bookmarks use stable hashes such as `#reading-room`, `#duet`, and `#board-agenda-ribbon`.

## Add a prototype or mockup

Keep authored HTML, CSS, and JavaScript in `prototypes/`. Add the study to the matching module in `prototypes/collections/`; create a module and import it from `prototypes/studies.mjs` when adding a project. Each collection supplies its project name, default source location, default tags, studies, and group-level review questions.

Give each study a stable `id`, `name`, `group`, `note`, and repository-relative `url`. Set `kind` to `prototype`, `mockup`, or `reference`; prototypes are active by default, while mockups and references default to the reference lifecycle. Override `source` and add `tags` when the collection defaults are too broad. An explicit `lifecycle: 'archived'` preserves a route outside the default view. Query strings can select alternatives within the same HTML page. Add review context to `questions` for a new group.

For example, a static mockup can use `url: 'output/imagegen/my-project/concept.png'`, `kind: 'mockup'`, and a source path pointing to its image or prompts. Treat generated images and captured screenshots as static references, not evidence that the pictured interaction exists.

`scripts/prototypes.mjs` serializes the normalized registry to `prototypes/catalog.js` and generates `prototypes/README.md`. Edit the collection rather than either generated file. Primer still owns foundations, while the shell and demos own their components and layouts.

Run `npm run verify`, `npm run prototypes:build`, and `npm run docs:build` after changing the integration. Check search, filters, notes, selection, preview resizing, full-page links, and demo interactions in a browser.

## Fable-owned application studies

Fable owns the source, builds, and hosting for **Sunsama-inspired task pages**, **Recurring page designs**, and **Actual sidebar and board**. Primer catalogs links to each study and its Fable source. The runnable links depend on the deployment of [Fable MR !139](https://gitlab.com/hyugin/tally/-/merge_requests/139); they may not work until that deployment is available.

The task pages compare Current Fable and Sunsama-inspired treatments across Backlog, Today and Recurring. The Recurring study opens Cadence list and also offers the current baseline, Inspector workspace and Backlog inspector. The sidebar and board study uses Fable's application components. Each uses isolated sample data.

These studies open at full browser width to preserve Fable's responsive layout. Earlier `#fable-kit-*` bookmarks redirect to the sidebar and board study. The older Fable page component study remains a local Primer prototype.

## Reuse settled HTML pieces

The template workshop is a repo-local prototyping layer, separate from Primer's exported tokens and type rules. It uses build-time HTML includes rather than web components or a browser framework. Generated pages contain ordinary HTML and work directly from the filesystem.

Start with **Tally board · Empty day** or **Tally board · With tasks** in the library. They use shared Tally markup with different sample data.

| Source | Purpose |
| --- | --- |
| `prototypes/_templates/pieces/tally/*.html` | Reusable markup held steady across pages |
| `prototypes/_templates/pages/*.html` | Authored pages, including experimental sections |
| `prototypes/workshop/tally.css` | Shared Tally reference styling |
| `prototypes/workshop/tally.js` | Small, shared demo interactions |
| `prototypes/workshop/*.html` | Generated pages; commit them, but edit their templates |

Insert a piece with an HTML comment:

```html
<!-- include: ../pieces/tally/calendar.html -->
```

Include paths resolve relative to the template containing the comment. Includes may contain other includes. Asset and link URLs resolve relative to the **generated page** in `prototypes/workshop/`, so use `../../dist/tokens.css` for the foundation stylesheet. Missing files, circular includes, malformed directives, and paths outside the template directory fail the build. Templates are trusted repository source, not user input.

This deliberately small include mechanism has no parameters, loops, or expression language. Put variable content in the authored page, or use a separate piece when it represents a distinct design. If passing data into repeated markup becomes a regular need, adopt an established template engine rather than extending the comment syntax into a language.

### Iterate on one piece

1. Copy a page template in `prototypes/_templates/pages/` to create a variation. Keep includes for the pieces you consider settled.
2. Edit the experimental section as ordinary HTML. Keep CSS for the variation scoped to a dedicated class or the page's `data-variation` attribute.
3. Run `npm run prototypes:watch` to rebuild templates when they change. Open `prototypes/workshop/tally-board.html` and refresh after edits. CSS and JavaScript edits need only a refresh. Restart the watcher after changing the registry or build scripts.
4. Add a study entry and review context in `prototypes/collections/<project>.mjs` for each new page, then run `npm run prototypes:build` to update the catalog and project index.
5. When a section settles, move its markup to a named file in `pieces/` and replace the inline section with an include. Changes to that piece now reach every page using it. Keep the earlier baseline if the comparison remains useful; version a piece separately when a historical baseline must stay frozen.

Use `npm run prototypes:build` followed by `npm run verify` before committing, and `npm run docs:build` for guide changes. Existing standalone prototypes remain authored directly; adopt includes only when they help the current question.

### Prototype from the actual Tally board

Open **Tally board · Empty day** or **Tally board · With tasks** in the library. Their source is `prototypes/_templates/pages/tally-board.html`, with reusable pieces in `prototypes/_templates/pieces/tally/`. Copy that page template for a new exploration and replace only the include for the region you want to change. For example, leave the rail, header, and day columns in place while replacing the calendar include with experimental HTML.

| Piece | Inspected Tally source |
| --- | --- |
| `navigation.html` | `AppSidebar` |
| `header.html` | `Header` and the static demo banner |
| `board-toolbar.html` | `KanbanBoardToolbar` |
| `day-column.html` | `DayColumn` |
| `add-task.html` | `AddTaskInline` |
| `task-card.html` | `TaskCardContent` |
| `calendar.html` | `KanbanCalendarPanel` |

This is a reference of the local Tally Board view inspected on October 11, 2026, not production code or a redesign. The empty example follows the visible current-day state. The populated example adapts fictional demo task titles into a fixed October 11–13 fixture. It does not copy the browser's storage or change the running application.

`tally.css` preserves Tally's compact geometry, Geist font, and application-owned light/dark surface roles from its `DESIGN.md`. These are application-owned reference styles; they do not change Primer tokens or exports. Geist loads from Google Fonts, with a system fallback offline. The existing repo Tally mark is used in light mode; `tally-mark-dark.png` is the unmodified dark mark from Tally's public assets. Icon paths follow Lucide with the accompanying license in `prototypes/workshop/tally-icons.LICENSE.txt`.

Day columns and task cards also appear inside native HTML `<template>` elements. `tally.js` clones those pieces and fills text fields for dates and fictional tasks; these are ordinary HTML templates, not custom elements. Editing the included markup changes every instance. Preserve the `data-*` hooks used by that script when changing structure, or update the script alongside the markup.

The reference supports local add, completion/reopening, subtasks, search, title sorting, date navigation, Today/Board, calendar collapse, theme switching, and fixture reset. These interactions exist to support prototyping. Application routing, drag-and-drop, user menus, live calendars, settings, persisted data, and release-policy enforcement are outside this reference; inactive rail controls are disabled. Reloading restores the chosen example. The narrow layout preserves a horizontally scrollable board and hides the calendar; it is not a reproduction of Tally's separate mobile application view.

### Slow productivity on the same pieces

The **Slow productivity** study now uses the shared Tally navigation rail, header, icons, task-card template, and calendar frame. Today and Natural pace use the shared day-column template. Today, the weekly rhythm, Holding tank, and the Craft list use the same compact task-card template; the quality document and focus flow remain concept-specific. Unique layouts stay in `prototypes/concept/styles.css`; they use the shared Tally surface and typography contracts rather than the old concept palette and serif fonts.

Edit `prototypes/_templates/pages/slow-productivity.html` for this composition. The template builder writes it to the study's existing URL, `prototypes/concept/index.html`. This is generated HTML; edit the template, then rebuild. `prototypes/concept/app.js` fills the shared cards with concept-specific content and adapts the shared calendar frame to the illustrative attention map. Editing the shared card include or `tally.css` affects both studies.

Concept interactions remain illustrative: capture and reflection show confirmations, holding-tank pulls show guidance, and focus measures elapsed session time without completing the task. Completion is explicit and local. Search filters the Today cards and holding-tank items; theme switching applies to every view. Finishing a session does not finish its task. This visual migration does not implement production commitment policies or persistence.

### Today board layouts on the same pieces

The eight Today board layouts share `prototypes/_templates/pages/daily-workbench.html` and its generated workbench renderer. The Daily workbench · Sunsama feature studies have been removed from the library and selector. The retained layout links, shared Tally pieces, task actions, and browser storage remain available.

## Retain, archive, or delete

The Inline history, Day traces, and Daily ledger studies also use the shared Tally rail, header, task-card and add-task includes. Edit `prototypes/_templates/pages/commitment-history.html`; the builder writes `prototypes/commitments/index.html`. Their existing query-string links and shared browser-storage key remain stable. Historical traces are read-only records, while current cards retain completion, move menus, and task-history dialogs.

Keep an active prototype while it supports an open design question. Preserve it as a reference when it records a consequential decision, a rejected direction worth remembering, or a useful interaction case study. Set `lifecycle: 'archived'` on preserved studies that should leave the default catalog without losing their stable links.

Delete prototypes that duplicate a better study, no longer run, contain no durable learning, or would mislead readers without unavailable context. Record important conclusions in durable documentation before deleting the artifact; the prototype should not be the only explanation of a decision.
