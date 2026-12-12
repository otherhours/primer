# Adopt Primer one workflow at a time

Start with the records toolbar in Atlas. If a person can still find an expense, edit it and return to the same saved view on a phone, move on to the table.

These are proposed pilots based on the source revisions below. Check each assumption against the current application before starting. The tests describe what to verify during adoption.

| Application | First change | Keep in the application |
| --- | --- | --- |
| Atlas | [React controls](react.md) for search and filters | Saved views, sorting and edits |
| Openband | [Vanilla CSS](agent-kit.md) for one inbox row | Portable reader and reading preferences |
| Wick | A matched pair of desktop stylesheets | Offline launch and native shortcuts |
| Tally | One settings action alongside existing controls | Typography, shortcuts and local editor state |

Choose the [smallest integration that fits](getting-started.md). Record the revision, installed files and dependencies in the application repository. Keep the lockfile and license notices with each update. For a worked example of sharing a company component while keeping authorization and validation in the service, follow the [enterprise guide](enterprise.md).

## Atlas first

Atlas at `9d1b0c54` uses React 19, Vite and JSX. Its records view includes local search, column controls, saved views, narrow layouts and editing. Compare it with [Workspace](/components/workspace/) using fictional records. Follow the [workspace recipe](workspace-recipe.md) for a neutral current destination and one orange primary action.

### Establish a baseline

Run `tests/browser/full-workspace.spec.mjs` at phone and desktop widths. Include a long title, a transaction amount, saved column preferences and a search with no matches. Keep the original view available for comparison.

Try `@primer/workspace` in a disposable Vite project. In Atlas, install only the controls the pilot uses. Map the configured UI path consistently in Vite and TypeScript. Vite can transform the new TSX alongside existing JSX. Run the type checker separately.

### Contain the styles

`workbench.css` and `workspace.css` set global control rules and variables such as `--border` and `--muted`. Limit legacy styles to existing views. Scope the Primer foundation and any shadcn aliases to the pilot. Check a control immediately outside it. Keep the existing reset.

In a mixed shell, pass a themed descendant as the [portal container](react.md) for floating content. Avoid ancestors that clip it. A dedicated shell can set `<html data-primer-theme="system">` and `<body class="primer">` so portals inherit the same appearance.

### Move one interaction at a time

1. **Toolbar** — Use Input for search, Button for actions, Popover for filters and Select for a single choice. Keep `TableTools.jsx` in charge of operators and sorting. Preserve the count and explain whether search covers the current page or all loaded records.
2. **Table** — Compare [Data Table](/components/data-table/) with `TableBlock` in `src/client/blocks.jsx`. Preserve row keys, comparison rules, pagination and saved views. Apply sorting once. Check `aria-sort`, keyboard access to actions and readable amounts without horizontal scrolling. Keep the existing phone layout until the replacement passes.
3. **Overlays** — Try the action menu, editor and workspace search separately. `Workspace.jsx` checks for `dialog[open]` before handling shortcuts. Track active overlays explicitly when adding Radix portals. Escape should close just the top layer. Restore focus to the opener or a surviving row action after deletion. Preserve pending saves and conflict recovery.

### Decide whether to expand

Run Atlas's DOM, browser and Pages tests. Change a filter, switch phone layouts, save an edit and reload. Confirm the saved view, compact density and edited value survive. Test empty results and a failed save. Check keyboard shortcuts, dismissal and focus return in light and dark themes and during a system appearance change.

## Other consumers

### Openband

At `5aeb66da`, the Astro route `src/pages/app.astro` shares `reader/web/index.html` with the portable reader. Start with one [inbox row](inbox-recipe.md). Preserve the light preference and relative asset paths.

Open the same story in hosted and portable builds. Check reading width, keyboard shortcuts, saved state and return to the feed without mounting React. If both readers serve local ES modules over HTTP, try a shared [Web Component menu](web-components.md) next. Evaluate the React reader at `/classic` separately.

### Wick

At `0a53f0e4`, the desktop sync script expects `@hyugin/primer`, `dist/tokens.css` and `styles/desktop.css`. Keep that snapshot format. Update both stylesheets and their checksum manifest together. Preserve bootstrap order, the violet accent, open canvas and system appearance listener.

Verify the checksums and launch the Wails app offline. Change system appearance with a dialog open. Check focus after closing the command palette and test native window shortcuts. Before trying a Web Component, package its modules locally and verify native popover support in every supported WebView.

### Tally

At `ceec3ed7`, the client already uses Tailwind v4, Radix and local UI controls. Compare one settings action against the [Fable mapping](tally.md). Install beside the existing controls. Preserve Dovli typography, the Tailwind text scale and appearance preferences.

In the web and desktop shells, press Escape in a field using `data-escape-local`. The edit should cancel while its dialog stays open. Check touch targets, reduced motion, editor shortcuts, reading preferences and saved work.

## Roll back a pilot

Route people back to the original view. Revert source, imports, configuration and lockfile together. For a kit or desktop update, restore the entire previous snapshot and its matching lock or manifest. Repeat the baseline with the same records. A presentation change should require no data migration.

## Priorities after the first collection

These are proposed additions. Before implementing each, finish its specification in `specs/` with anatomy, roles, variants, sizes, states, keyboard and touch behavior. Prefer native elements where they already do the job. Exercise each addition in a populated template, with an interactive catalog example, automated tests and [accessibility review](accessibility.md) in both appearances and at phone and desktop widths.

| Priority and workflow | Components to specify and exercise | Template outcome |
| --- | --- | --- |
| 1 · Find and edit Atlas records | Label, Textarea, Checkbox, Radio, Form Field, Search Input, Combobox, Filter Toolbar, Pagination, Empty State, Record Editor, Alert and Alert Dialog | Data Management using the Application Workspace example. Verify invalid input, long values, no matches and destructive confirmation. |
| 2 · Navigate and configure a workspace | Icon Button, Tooltip, Switch, Separator, Tabs, Breadcrumbs, Drawer, Navigation Sidebar, Settings Panel, Toast and Spinner | Settings and Authentication. Test narrow navigation, password managers, pending changes and recoverable errors. |
| 3 · Scan and read Openband stories | Badge, Avatar, Skeleton and Context Menu | Inbox and Reading View. Preserve the [reading measure](reading-recipe.md), handle missing art and expose a visible alternative to right-click. |
| 4 · Review a range of measurements | Calendar, Date Picker and Chart | Dashboard. Define locale, date boundaries, keyboard navigation and a text or table equivalent before choosing dependencies. |
