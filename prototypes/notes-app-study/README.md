# Commonplace · Daily pages

## Decision status

Saved as a design exploration on October 17, 2026. The user considers the revision acceptable to preserve, but is still not convinced that any of the explored directions is worth building. This is not product validation or an approved implementation plan.

The open question is whether automatic homes and a rich daily page remove enough recurring capture-and-retrieval friction to justify another notes app. A useful next evaluation would compare the same real meeting, saved source, and loose idea against the user's current workflow, including finding them again later. More visual polish alone would not establish that value.

## Open and edit

Open `index.html` from the Primer prototype library or a local static server. The standalone page includes its font and cover image. Icons and supplementary tooltip behavior load from pinned CDN resources; core writing and navigation render without waiting for them.

Edit `source.fragment`, then run:

```sh
node prototypes/notes-app-study/build.mjs
node prototypes/notes-app-study/build.mjs --check
```

The committed browser shell in `_templates/` preserves the original visualization export's sandbox, icon/tooltip runtime, and browser-local state bridge. Building requires only Node and does not require Codex, a plugin installation, an account, or network access. Browser preferences and edits are stored on the viewing device, not in this repository. The screenshot in `preview.png` records the reviewed dark appearance.

## What this explores

The supplied brief centered on one person's notes: predefined Pages, People, Projects, Meetings, and Sources; a rich daily page; optional connections; and tasks that retain their source. People are subjects of notes. Collaboration and team permissions are outside the scope.

The prototype includes daily writing, rich-text controls, new-item capture, bucket browsing, card/list views, search, contextual previews, renameable items with stable references, and shared tasks. New items appear in their bucket and leave a reference in Today. Passage conversion can leave an inline reference where the selection started. A backup preview contains the prototype's records and tasks, with copying and a browser-dependent file download.

Colored source dots and the influence legend map these ideas to the user's brief: Capacities, Reflect, Obsidian, Anytype, Evernote, NotePlan, Amplenote, Tana, and Notion. RemNote, Readwise, Heptabase, and Zotero remain explicitly deferred influences. These are design attributions, not a review of those products' current capabilities. Unmarked decisions are original synthesis from the brief.

## Foundations and limits

Primer's sand, brown, and Outfit foundations informed the application-owned styling. Scoped light/dark aliases preserve the reviewed output without changing shared tokens or type rules. Colored attribution dots are a deliberate exception to the single-accent palette so that the design's sources remain distinguishable. Page headings, 17px writing, and reading measure are application-owned editorial choices. The cover reuses the original generated reading-desk image from the Reading Room study, resized and embedded with the font for portability.

This is a browser prototype with illustrative personal content and sample source URLs. The editor uses browser editing commands rather than a production rich-document engine. It has a limited preview-state budget, no account, no optional-device sync implementation, no real web clipping, no attachment store, no import workflow, and no full backup/restore system. A local save is not a dependable production storage guarantee. Production editing, undo across browsers, robust accessibility, large libraries, attachment recovery, and durable export still need separate work if the product becomes worth pursuing.

## Evidence from this exploration

- Packaging-verified: the standalone page exactly matches its editable source; script syntax, local resources, registry consistency, and whitespace checks pass. A clean snapshot of this commit passes `npm run build` and `npm run verify` (55 tests).
- Browser-verified before packaging: meeting creation without required links; automatic bucket placement and a reference in Today; new-item and task persistence after reload; library search; shared task completion across Today and a project; source-dot explanations; and a reviewable backup containing rich text and stable item references, with working copy-to-clipboard behavior.
- Visually reviewed: daily writing in light and dark, library views, contextual dialogs, and the daily page and navigation at a 390px browser viewport. The mobile page fit without horizontal overflow.
- The embedded browser's download event was not confirmed. The backup content and copy fallback were verified instead.
- Full assistive-technology, production editor, sync, storage-recovery, and cross-browser audits were not performed.

This commit preserves the later, fuller direction from the exploration. Earlier rejected layouts and machine-specific preview-server logs are not part of this study.
