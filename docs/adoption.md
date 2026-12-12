# Adopt Primer one workflow at a time

Start with records in Atlas. Keep each change reversible and compare it with the existing workflow before replacing another screen. The recommendations below come from source review of four applications. The acceptance tests describe work to run in each application during adoption.

Use the [platform decisions](platform.md) to choose the [vanilla design kit](agent-kit.md), [Web Components](web-components.md) or the [React registry](react.md). Pin the snapshot, record the installed items and commit the consumer's lockfile. Keep the Geist license with the font. The application retains its routes, data, permissions, preferences and validation.

## Atlas first

Atlas at `9d1b0c54` uses React 19, Vite and JSX. Its records flow already supports saved views, local search, column controls, narrow layouts and editing. Use the [workspace recipe](workspace-recipe.md) to preserve the distinction between navigation and records. Give the current destination a neutral fill and reserve orange for the primary action.

1. **Capture a baseline.** Record a desktop and phone run of `tests/browser/full-workspace.spec.mjs` with demo records. Include a long title, a transaction amount, saved column preferences and no matches. Keep private data out of fixtures.
2. **Isolate the pilot.** Install `@primer/workspace` in a disposable Vite project and compare the composition with Atlas. In Atlas, install just the controls needed for the pilot under `@ui/primer`. Resolve the same alias in Vite and the type checker. Vite can consume TSX alongside existing JSX. Type-check the imported files separately. Tailwind v4 is optional.
3. **Start at the toolbar.** Use Input for search, Button for actions, Popover for filter controls and Select for a single choice. Keep `TableTools.jsx` in charge of filter operators and sorting. Preserve labels, the result count and the explanation of whether a search covers this page or all loaded records.
4. **Move the table.** Compare Data Table with `TableBlock` in `src/client/blocks.jsx`. Keep row keys, comparison rules, pagination and saved views in Atlas. Apply sorting once. Verify `aria-sort`, keyboard access to record actions, and that phone users can read amounts without horizontal scrolling. Keep the current narrow view until it passes.
5. **Move overlays last.** Pilot a row action menu, the editor dialog and workspace search separately. `Workspace.jsx` checks for `dialog[open]` before handling shortcuts. Track active overlays explicitly when adding Radix portals. A single Escape should dismiss only the top layer. Restore focus to the opener or a surviving row after deletion. Guard pending saves and retain the existing conflict recovery path.

**Contain the CSS.** Both `workbench.css` and `workspace.css` set global control rules and variables including `--border` and `--muted`. Limit legacy rules to the existing views. Scope shadcn aliases to the pilot and check a control outside it. For a dedicated Primer shell, use `<html data-primer-theme="system">` and `<body class="primer">` so portalled content shares the appearance. In a mixed shell, verify that overlays render in the intended themed scope. Avoid adding a global reset.

**Exit test.** Run Atlas's DOM, browser and Pages tests. Change a filter, switch phone layouts, edit once, reload and confirm the saved view, compact density and edited value survive. Check empty, pending, failed and successful saves. Verify dismissal, focus and shortcuts in explicit light and dark and with a system appearance change.

## Other consumers

For a nonmodal action shared across apps, compare the Web Component demo against the existing behavior before adding a dependency. Openband's hosted and portable readers can share one action menu when both serve local ES modules over HTTP. For Wick, package the files locally and check native popover support and keyboard shortcuts in each supported WebView first. Atlas and Tally can keep Radix where their existing React controls need controlled state. All adoption remains opt-in.
| Consumer and source revision | First change | Compatibility test |
| --- | --- | --- |
| Openband `5aeb66da` | Start with a vanilla [inbox](inbox-recipe.md) row. The Astro route `src/pages/app.astro` shares `reader/web/index.html` with the portable reader. Keep the current light preference and relative asset paths. The React reader at `/classic` can trial a separate menu. | Open the same story in hosted and portable builds. Check reading width, keyboard shortcuts, saved state and return to the feed. Verify the default reader still works without a React mount. |
| Wick `0a53f0e4` | Keep the desktop snapshot. Its sync script expects `@hyugin/primer`, `dist/tokens.css` and `styles/desktop.css`. Upgrade both stylesheets and the checksum manifest together. Preserve bootstrap order, the violet accent, open canvas layout and system appearance listener. | Run the foundation checksum check and launch the Wails desktop app offline. Toggle system appearance while a dialog is open. Check keyboard return from the command palette and native window shortcuts. |
| Tally `ceec3ed7` | Compare one settings action with the [Fable mapping](tally.md). The client already has Tailwind v4, Radix and local UI controls. Install alongside them. Preserve Dovli typography, the existing Tailwind text scale, appearance preferences and editor shortcuts. | Open the control in the web and desktop shells. Confirm a field using `data-escape-local` can cancel an edit without closing its dialog. Check touch targets, reduced motion, reading preferences and saved work. |

## Roll back a pilot

Keep the existing view reachable until the candidate passes. If a check fails, route back to that view and revert the pilot's source, imports, configuration and lockfile as a unit. For a kit or Wick update, restore the complete previous snapshot and its matching lock or manifest. Re-run the baseline with the same records. A presentation change should require no data migration.

## Priorities after the first collection

These are proposed additions. Before implementing each, finish its specification in `specs/` with anatomy, roles, variants, sizes, states, keyboard and touch behavior. Prefer native elements where they already do the job. Exercise each addition in a populated template, with an interactive catalog example, automated tests and [accessibility review](accessibility.md) in both appearances and at phone and desktop widths.

| Priority and workflow | Components to specify and exercise | Template outcome |
| --- | --- | --- |
| 1 · Find and edit Atlas records | Label, Textarea, Checkbox, Radio, Form Field, Search Input, Combobox, Filter Toolbar, Pagination, Empty State, Record Editor, Alert and Alert Dialog | Data Management using the Application Workspace example. Verify invalid input, long values, no matches and destructive confirmation. |
| 2 · Navigate and configure a workspace | Icon Button, Tooltip, Switch, Separator, Tabs, Breadcrumbs, Drawer, Navigation Sidebar, Settings Panel, Toast and Spinner | Settings and Authentication. Test narrow navigation, password managers, pending changes and recoverable errors. |
| 3 · Scan and read Openband stories | Badge, Avatar, Skeleton and Context Menu | Inbox and Reading View. Preserve the [reading measure](reading-recipe.md), handle missing art and expose a visible alternative to right-click. |
| 4 · Review a range of measurements | Calendar, Date Picker and Chart | Dashboard. Define locale, date boundaries, keyboard navigation and a text or table equivalent before choosing dependencies. |
