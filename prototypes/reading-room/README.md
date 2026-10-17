# Commonplace · Reading Room

The selected Reading Room concept, implemented as a separate local application prototype. Open `index.html` through a local static server, or from Primer's prototype library. No dependencies or cloud account are required. The other Commonplace explorations remain separate.

## Try it

- Read or write directly in the page. Formatting appears while writing. Plain-text paste, headings, quotes, bullet lists, checklists, object links, figures with captions, editable tables, and code blocks are supported. Use the block menu to insert material; Tab indents inside code, and Command/Ctrl Enter returns to prose. Type `/` at the start of a block or `@` to insert a connection.
- Use **Aa** for 16–22px text, three reading widths, paper/evening themes, and the cover toggle. **Focus** leaves a centered page; Escape returns to the workspace.
- The two panel controls in the document toolbar open the object browser and the page guide. These supporting panels trade places to preserve the writing space. Named navigation stays visible in the narrow desktop pane; phones use the labeled navigation menu.
- Browse Books, People, Projects, Places, Notes, and Favorites. Search a collection or filter its status. Command/Ctrl K searches the whole library.
- Favorites and Notes show actual prose and callouts. Books use a reading shelf, People use identity cards, and Projects show purpose and related material. Switch between card and list layouts, filter Favorites by type, sort the collection, and star objects to keep them close.
- Click an inline object link, a linked property, or an incoming mention to open a contextual preview. Follow its connections using the preview’s Back/Forward controls or trail. Escape or **Back to your note** returns to the source; **Open full page** explicitly navigates. Edit properties to change typed relationships. Incoming links are derived from both property references and inline object links.
- Create a new object, write in it, connect it to another object, and reload. Writing, objects, properties, favorites, relationships, and reading preferences persist under `commonplace-reading-room-v1` in this browser's local storage.
- Export the current object as a readable standalone HTML page. Cross-object links still refer to the prototype's object identifiers; this is not a complete library export.

## Design and scope

Sources: `docs/design-principles.md`, `docs/type.md`, `docs/web.md`, `docs/accessibility.md`, `docs/design-review.md`, the selected raster concept in `output/imagegen/capacities-concepts/02-reading-room.png`, and the application source in this directory.

Primer supplies semantic light/dark colors and the bundled Outfit font. All components, object schemas, interactions, and layout belong to this application. The document's default 18px / 1.8 typography, variable weight 350, and adjustable measure deliberately expand Primer's general 16px / 1.5 body rule for sustained reading. Shared tokens and typography are unchanged.

This is a design prototype with a browser-local object model and illustrative personal content. It has no account, cloud sync, collaboration, Capacities import, custom type builder, a separate attachment manager, version history, or production editor engine. Two book objects and personal profiles are fictional fixtures; book reflections are original sample writing, not quotations from the books.

The desk header is an original image generated with the built-in image tool and saved in `assets/reading-desk.png`. Prompt: a quiet sunlit oak reading desk, cream notebook, ceramic cup, plain unlettered books, architectural leaf shadows; editorial photography in sand and brown; a shallow panoramic composition with no text or UI.

## Validation

- Source-verified: syntax; semantic color use; typed property schemas; derived backlinks; local persistence; sanitized rich content; local export; responsive rules; prototype registry and resource resolution.
- Browser-verified: paper and evening layouts at 1280 × 720; the reading page at 390 × 844 in a local review frame; reading size adjustment; focus and return; collection filtering; book properties; object creation; writing and inline connection insertion; persistence after reload; the corresponding backlink in the target object; browser/context panel switching; Command K search.
- `npm run prototypes:build`, JavaScript syntax checks, and all three relevant catalog/resource checks pass. `npm run verify` passes 51 of 52 checks; its remaining failure is the pre-existing unregistered `prototypes/duet/dist/index.html` file, which is outside this change.
- Review screenshots are in `output/reading-room-review/`. The narrow review surfaced an automatically opened context drawer; it now starts closed on narrow screens and opens on request. The prototype has not received a full keyboard, screen-reader, or production editor audit.

## October 16 design iteration

Following the user's request to continue refining the design, three passes addressed the comparison review:

1. **Composition:** replaced generic icon cards with real excerpts, quotes, book jackets, person identities, and project material. Book, Person, and Project detail pages now have distinct compositions around the same editable content and real relationship model.
2. **Reading and responsive craft:** quieter prose weight; compact note imagery; larger secondary labels; named navigation at the actual 649px pane; labeled phone navigation; cover lettering that scales without splitting words; whole-word wrapping and consistent optical details.
3. **Interaction polish:** formatting overlays a reserved control row without moving the text; favorites preserve active filters; card/list view and type filtering work; empty searches recover through Clear filters; project material expands to show every counted note; global search includes body text and linked-object titles. Focus mode removes supporting material from each detail composition.

Browser-verified for this revision:

- All four core object detail pages at 1440 × 1000, with no horizontal overflow in their reading areas. The same four compositions were visually inspected in the 649 × 893 pane.
- Favorites, Books, and People collections, labeled navigation, and Note reading at 390 × 844. The phone collection's page and scroll widths both measured 390px.
- Note reading in Paper and Evening at desktop and phone sizes. Focus hides the navigation and margin; Escape restores the workspace.
- The Write control focuses the editor and reveals formatting. Editor offset was 55px both before and after entry, confirming no control-induced movement.
- Book status filtering, list/card switching, adding/removing a favorite while preserving its filter, type filtering, empty search and recovery, Command K search, and expanding all five notes counted in the sample project.
- The original local storage key and object records are retained. Test changes to favorites and reading preferences were restored.

Final captures are in `output/reading-room-review/v2/`. Syntax and relevant prototype catalog/resource checks pass. The unrelated Duet registration failure in the full repository checks remains as recorded above. Large imported libraries, production editor behavior, and a complete assistive-technology audit remain outside this prototype review.

The cover issue recorded in the earlier comparison came from a stopped local preview server. The current loopback preview runs independently between turns; the asset readiness check returned HTTP 200. Runtime logs and its process ID are in `/private/tmp/primer-reading-room-preview.log` and `/private/tmp/primer-reading-room-preview.pid`.


## Rich material and a larger library

The next pass addressed the three remaining design gaps with original sample content and working editor controls:

- **Richer reading:** “A library you want to return to” is an 859-word note with nested headings, a full-width figure and caption, a comparison table, code, inline references, and a checklist. The block menu can add PNG/JPG/WebP/GIF figures up to 4 MB, tables with named columns, and code. Images are embedded in the browser-local note; local-storage capacity still applies.
- **Clearer relationships:** properties remain by the title, references remain in the writing, and incoming mentions appear after the document with the sentence around the link or the property that establishes the relationship. The margin now provides an active outline, jumps to figures/tables/code, and reading progress. Phone outline jumps close the drawer. Project material and the person's featured thread are not repeated in the incoming list.
- **A larger library:** `index.html?sample=large#type/Note` opens an isolated sample library: 197 initial objects, including 187 notes with long names and varied status. Its separate storage key is `commonplace-reading-room-sample-v1`; **Back to my space** returns to the original library. Content summaries are cached, collections render 36 objects at a time, and search/filter/sort operate on the whole collection. Full list titles remain readable on phones. Global search shows up to 40 results with a narrowing hint.

Verified in the running web preview:

- Paper and Evening desktop reading at 1440 × 1000; phone reading, code, table, navigation, and long-title lists at 390 × 844. The phone reading area and page both measured 390px with no page overflow; the table's 560px content scrolls inside a 348px region.
- Active outline follows the visible section; material jumps reach the figure, table, and code. Phone jumps dismiss the page guide.
- The larger library shows 36 then 72 rows on request. Searching for the long-title example and filtering Archived returns three matching notes from the full sample.
- A note with 90 incoming mentions starts with six contextual snippets and expands to 18 on request.
- In the isolated sample, created “A mixed-material working note,” inserted a 3-column/2-row table, edited cells, inserted code, typed comments and `@` without opening menus, indented, returned to prose with Command Enter, and added a figure with alt text and a caption. All persisted after reload. The additional working note makes this browser's sample count 198; it does not change the main library.
- Export produced a 2,896,446-byte HTML file containing the note title, embedded PNG figure, table, and code. Export is now reachable on smaller screens. Use the web preview for exporting built-in image assets; fetching those assets from a direct file URL may be restricted by the browser.
- JavaScript syntax, local resource/catalog checks, and whitespace checks pass. The full repository check still passes 51/52 tests, with the same unrelated Duet registry failure described above.

Captures are in `output/reading-room-review/v3/`. These are design and local-interaction checks, not a production editor or full assistive-technology certification. The browser-local prototype still needs a production document model and dependable editing/undo behavior across browsers before it can support a shipping-app quality claim.


## Contextual exploration

Connected objects now open in **Along the thread**, with the source document kept mounted and editable. The preview shows the exact linked paragraph or the relationship establishing the connection, the object's typed properties, a reading takeaway or excerpt, expandable full notes, and connected projects, people, notes, books, and places. All excerpts come from stored writing; no generated relationship claims or book quotations are added.

- At 1360px and above, the preview docks beside the document and temporarily takes the place of the page guide/browser. At narrower widths, it uses a native modal sheet. The source layout and panel preferences return on close.
- Exploration has its own Back/Forward history and clickable trail. Each visited object remembers its preview scroll position, expanded full writing, expanded context, and expanded connection groups. Returning to the root object closes the preview.
- Opening or closing a preview preserves the source editor, content, reading anchor, and cursor. Escape, the close control, the return button, and the narrow backdrop all return to the source. A full-page navigation records the source position so browser Back restores it within this session.
- Inline references, typed property links, project material, featured threads, and incoming mentions open previews; collection and workspace navigation still open pages. Modified inline-link clicks retain normal browser handling. Search/property/appearance dialogs close a preview before opening.
- Preview content is read-only, including disabled checklist controls. Use **Open full page** to edit the connected object. Exploration state is temporary and does not add records or change the storage format.

Verified for this pass:

- Book → Author → Back, Book → Project → Back, forward branching, and independent preview scrolling. The source title and route remain unchanged during exploration.
- Closing the desktop Book preview produced a 0px source scroll change, with unchanged writing after excluding its temporary active-link marker. A keyboard check resumed typing at the saved caret; its temporary marker was undone and the original writing was verified restored.
- Explicitly opening Deep Work as a full page and using browser Back returned to the original note at the same 1068px reading position.
- Paper and Evening docked previews at 1440 × 1000, the 1360px docking boundary, and the default 914px pane. Phone previews at 390 × 844 use a modal sheet; the 388px preview and its content have no horizontal overflow. Closing after nested exploration produced a 0px source scroll change.
- Expanded a long note inside a preview, followed an inline reference, and returned with its full writing still expanded and a 0px preview scroll change. Its figure, code, and table remain available; the table scrolls within its own region on a phone.
- Three new history tests and the three relevant resource/catalog checks pass. Latest full repository verification is 54/55, with the same unrelated Duet registry failure. JavaScript syntax and whitespace checks pass. Full screen-reader and cross-browser editing audits remain uninspected.

Application sources: `app.js`, `styles.css`, `index.html`, and `preview-trail.js`; regression coverage: `tests/reading-room-preview.test.mjs`. Captures: `output/reading-room-review/v4/`.
