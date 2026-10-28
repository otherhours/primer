# Notami object notes: product decisions and review

Review date: October 20, 2026. Scope: the local prototype in `prototypes/object-notes/`, opened through `index.html?direction=gallery`.

## Product intent

Notami is a quiet personal notes space built around connected objects. The object model supplies structure; the interface should make writing, browsing, and returning to a thought feel straightforward. It is not a task manager, a generic database console, or a production replacement for Capacities.

The user selected the Object gallery direction, requested a Craft-inspired shell and neutral colors, chose the Calm sidebar, and explicitly restored the gallery-plus-side-panel interaction after a full-page redesign removed it. These are accepted requirements, not options to reconsider during polish.

## Accepted decisions

| Decision | Intent and rationale | Tradeoff or boundary |
| --- | --- | --- |
| Calm sidebar is the baseline | Navigation supports the content. Search and New object are easy to reach without a large competing accent. | Capture and Objects first remain comparison alternatives, not the preferred product hierarchy. |
| Neutral Craft-inspired shell | A soft-gray sidebar, white reading surface, restrained separators, and consistent icons create separation without decorative weight. | Colors are approximations, not verified official Craft design tokens. Visual resemblance has not been browser-verified. |
| Object types remain first-class | Notes, Books, People, and Projects have stable identities, type-specific properties, and links to other objects. | Four fixture types are a deliberate prototype boundary; no custom schema builder or Capacities import is implied. |
| Gallery remains visible when opening an object | Browsing context should survive selection. The object opens in a right-side panel on desktop. | Narrow layouts may need a sequential layout to preserve readable widths; desktop side-panel behavior must not become implicit full-page navigation. |
| Focus is an explicit mode | The user chooses when writing should occupy the available space. Exiting Focus restores the gallery and panel with the same object. | Focus must never silently replace the normal open-object interaction. |
| Properties are disclosed on demand | Structured information stays available without making every note look like a form. | Discovery needs a clear label; relationships and backlinks must remain reachable. |
| Relationships point to objects | A book can be referenced from several notes without duplicating it. Backlinks derive from those references. | A relationship is not a copy, folder, or separate note. Removing a link must preserve both objects. |
| Search is integrated with navigation | An icon, keyboard shortcut, clear control, and visible results support retrieval with little chrome. | Search scope must be explicit and consistent; a global-looking search must not silently exclude other types. |
| Review controls stay outside the sidebar | The user removed Design studies from navigation but requested a top-bar sidebar toggle on the main page. | These controls are review scaffolding, not a proposed permanent product feature. |

## Completion boundary

The completed prototype should support a coherent personal-notes loop: browse → open alongside the gallery → edit → connect → follow a connection → return → find the object again. Creating an object and preserving local work support this loop. External accounts, sync, collaboration, rich-text editing, attachments, custom types, task planning, and production security are outside this pass.

The design agent owns implementation. The product-owner agent owns this review, challenges decisions against the accepted intent, and independently verifies behavior where tools permit. Source and model checks cannot establish rendered visual quality, real keyboard focus, or assistive-technology usability.

## Acceptance and verification

Product-owner verdict: the completed source and independently exercised model/controller flows satisfy the bounded prototype intent. This is **not** visual acceptance: browser rendering, pointer interaction, real focus behavior, and screen-reader behavior remain unverified.

Independent verification command: `node --test tests/object-notes-*.test.mjs` — **11 passed, 0 failed**. Six tests exercise the model; five exercise application event handlers and state transitions in a minimal DOM harness. The harness does not render CSS, implement a browser accessibility tree, or prove viewport behavior.

| Requirement | Evidence | Result |
| --- | --- | --- |
| Calm default and top-bar comparison toggle | Source: `index.html`, sidebar data attributes, `setSidebarVariant`, shared stylesheet | Preserved. Separate comparison HTML files use the same application. No Design studies section remains in the sidebar. |
| Gallery plus side panel | Source: `.detail-open` grid rules and `openObject`; controller checks preserve `detailOpen` | Desktop intent preserved. Actual widths, overflow, and visual balance require browser review. |
| Explicit Focus and return | Controller test enters Focus, edits body, exits, then navigates Back | Object and edits retained. CSS hides the gallery only in Focus; rendered behavior remains unverified. |
| Create and edit | Controller test creates a Note, rejects blank creation, edits title/body, reloads saved payload | Passed. Type-specific property inputs and per-type creation paths are source-inspected; each type was not separately exercised through a real form. |
| Connect, unlink, and derived backlinks | Model tests plus connection-form and unlink event-handler test | Passed. Invalid self/missing/blank/duplicate connections are rejected. Unlink removes the edge, not either object. |
| History | Controller test follows Book → Person, repeats selection, and goes Back twice | Passed. Duplicate selection does not add a redundant history step. |
| Starred and Recent | Controller star/unstar checks shortcuts; model tests Recent before and after visits | Passed. Recent excludes unopened objects. |
| Global search, clear, and shortcut | Model tests search text across title/type/body/properties regardless of collection; controller tests shortcut from Focus and clear | Passed. Clear restores the earlier collection scope. |
| Persistence and failure | Controller reload test; blocked-write, corrupt-data, and reset tests | Passed in the harness. Corrupt saved data is not silently overwritten; session-only failure is disclosed. Actual browser file-origin storage behavior remains environment-dependent. |
| Export and reset | Export source inspected; reset dialog/cancel/confirm controller checks; JSON model round-trip | Reset flow passed. Export initiates a JSON download; browser download completion was not verified. There is no import UI. |
| Responsive and accessible structure | Source inspection of labels, named dialogs, hidden states, focus controls, and breakpoints | Partial. At narrow widths, gallery and panel stack; on desktop they remain adjacent. Real keyboard/touch/screen-reader checks are outstanding. |

The repository-wide check has an unrelated known failure for `prototypes/duet/dist/index.html` missing from the prototype catalog. The parent agent owns final repository integration checks; that pre-existing issue is not evidence that these note flows fail.

The acceptance scenarios are:

1. Open a gallery card. The desktop gallery remains present, the selected object appears in the side panel, and the selected card is identifiable.
2. Enter Focus, edit the body, and exit. The same object and edits remain, and normal gallery/panel navigation returns.
3. Create each supported object type, edit its title and available properties, and retrieve it by search. Invalid blank titles must not create an unusable object.
4. Connect object A to object B with a meaningful relation label. B immediately shows the derived incoming link. Removing A's link removes the backlink while preserving both objects.
5. Follow Book → Person, then use Back. The preceding object returns before the collection is dismissed; repeated selection should not create useless history entries.
6. Star and unstar an object. Starred and sidebar shortcuts agree; Recent contains actual opened objects, not all fixture content.
7. Search across supported content, clear the query, and use the shortcut from Focus. Search must remain visible and usable.
8. Refresh after local edits. If storage is available, the work returns. If storage is unavailable, the interface honestly reports that work is session-only; it must not report successful saving.
9. Export local objects and reset the sample workspace. Export retains object identities and relationships; reset requires a clear confirmation and leaves the workspace in a coherent state.
10. Switch sidebar comparison variants without losing the selected object or edits. The sidebar itself contains no Design studies section.


## Decisions added during the completion pass

| Decision | Why it belongs in this pass | Limit |
| --- | --- | --- |
| Editable title, plain-text body, and properties | A complete notes loop needs durable object identity with editable content; display-only cards would not verify the model. | Plain text intentionally avoids implying a production rich-text editor. Blank title input restores the last valid title on blur. |
| Explicit relationship label and existing-object picker | This demonstrates object references and makes their meaning inspectable. Derived backlinks avoid a second, inconsistent copy of each relationship. | No inline mention parser, custom relation schema, or attachment linking. |
| Local save with visible status | Users need to know whether prototype work survives reload. Silent session loss would undermine evaluation of a notes app. | Storage is local to the browser/origin; no cloud sync or cross-device guarantee. File URL behavior may vary. |
| JSON export and confirmed reset | Export supplies a way to retain work; reset restores a known fixture without an unexplained destructive action. | Export is a data snapshot, not a restore workflow. The reset copy advises exporting first. |
| Small local-data footer | Save status, export, and reset explain the prototype's trust boundary. | Keep this utility area quiet; it does not justify adding profile, billing, settings, or task controls. |
| One maintained layout implementation | Earlier accumulated overrides obscured whether the gallery or document should win. Consolidated CSS makes the accepted interaction easier to preserve. | Shared source still requires rendered regression checks. |

## Review findings resolved

1. Global search initially retained the previous sidebar selection state. The designer now refreshes navigation alongside search results and when clearing the query.
2. Searching from Recent enabled Title A–Z but the model still applied visit order. Search now follows the selected sort; Recent ordering applies only when there is no search query.
3. Startup initially reported saved status before a successful write. The application now starts with a local-prototype status and probes persistence; failed saves show session-only status. Invalid pre-existing data remains protected until an explicit reset.
4. Export initially announced completion after initiating the download. The message now says the download started and asks the user to check browser downloads.
5. Stored object IDs are validated before use in object controls. This reduces malformed persisted-state risks without adding an import feature.

## Remaining review limits and next move

Earlier browser/file and local-server policy restrictions prevented a rendered review. No alternate route was used to bypass those restrictions. The independent product owner therefore cannot certify that the interface looks polished or that every control is reachable in a real browser.

Before calling the design visually approved, open the main prototype in an authorized browser and inspect light and dark themes at desktop and narrow widths. Exercise gallery selection, right-side editing, Focus/Exit, connection dialogs, search, and reset cancellation with keyboard and pointer. Check long titles, long relationship labels, and empty results for clipping and focus loss. This is the remaining acceptance work, not a request to reconsider the established design direction.
