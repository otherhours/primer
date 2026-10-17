# Prototype review profile

Reviewed October 11, 2026. Scope: all 27 registrations in `prototypes/studies.mjs` and `prototypes/catalog.js`; 24 product directions and 3 visual references. Landing pages, redirect wrappers, shared scripts, and the library shell are navigation/infrastructure rather than additional product candidates.

Intent: evaluate which explorations best support choosing meaningful daily work, reserving attention, controlling commitments, and retaining history when plans change. This is inferred from each registered design question and the concept's own copy. No user testing or product metrics were supplied.

This is a focused review using product-inspection stations 5 (usability) and 6 (visual design), plus a separate comparative prototype rubric. It is not a ten-station production audit. Prototype incompleteness is judged by whether it prevents testing the stated idea.

| Evidence | Access and scope |
| --- | --- |
| Running pages | Confirmed on http://127.0.0.1:8877; all 27 viewed directly, outside the presentation shell, at 1440 × 1000. |
| Narrow views | 390 × 844: concept, Quiet Cockpit, Flow Lanes, current Day traces, original Inline history, Pull System. |
| Source | Registry; concept HTML/CSS/JS; shared workbench renderer/actions; current and original history implementations; reference pages; Primer canonical design/type/web/review guides. |
| Interaction samples | Concept Today/week/craft/focus; triage acceptance into backlog; pull into progress; project filter; horizon change; playlist reorder; agenda sort; blocker resolution; radar quieting; Flow Lanes movement; history movement/reload/cross-variant retention; original/current board navigation; typography light/dark toggle. |
| Automated evidence | `node --test tests/today-layouts.test.mjs tests/prototype-library.test.mjs`: 7 passed. These test shared rendering/state and inventory, not end-user usability. |
| Design source | No Figma link supplied; inspected authored browser UI and canonical repository intent. |
| Not inspected | Exhaustive keyboard/screen-reader/contrast audits, every dialog, every feature at every breakpoint, drag-and-drop, backend/integrations, security/performance, analytics, user validation. |

Browser checks used a separate localhost origin from the user's active library. Review mutations in the shared workbench and current history were reset through their demo controls. Existing source edits were left untouched.

Report: [prototype ranking](reports/2026-10-11-prototype-ranking.md). Next changes: [work order](work-orders/2026-10-11-prototype-review.md).

## October 16, 2026 — Reading Room design comparison

Separate, focused Station 6 review of Commonplace Reading Room against Capacities' published interface; the October 11 portfolio review above remains unchanged. Intent comes from the user's request: retain object-based organization, add more visual character, and prioritize readable material in the editor. The selected reference is `output/imagegen/capacities-concepts/02-reading-room.png`.

Access: live Favorites and Note screens at `http://127.0.0.1:4173/prototypes/reading-room/index.html`, 649 × 893, light theme; authored `prototypes/reading-room/app.js` and `styles.css`; earlier desktop/evening screenshots in `output/reading-room-review/`; official Capacities UI overview and Profile screenshots and page-layout documentation. No Figma source was supplied; the generated mockup is the design source. Capacities was inspected through its published materials, not through the user's account or a hands-on product trial. No app source or user data was changed.

Report: [Reading Room versus Capacities](reports/2026-10-16-reading-room-design.md). Next changes: [design refinements](work-orders/2026-10-16-reading-room-design.md).

The user later authorized further iteration. The comparison above is the baseline build, not the redesigned result. [Current implementation and verification](../prototypes/reading-room/README.md#october-16-design-iteration) records the new object-specific layouts, collection previews, reading typography, responsive navigation, interaction checks, and retained limits.


### October 16 — Reading Room, rich material follow-up

[verified: runtime] Added and inspected an 859-word mixed-material note, isolated 197-object library, contextual incoming mentions, active outline, phone table scrolling, and real figure/table/code insertion with reload persistence. The sample library's extra QA note brings its saved count to 198. Main-library records and preferences retain their original key. Captures: `output/reading-room-review/v3/`; exact interactions and remaining limits: `prototypes/reading-room/README.md`. Exported HTML includes an embedded figure, table, and code. Relevant checks pass; full verification remains 51/52 with the same unrelated Duet registry failure. No 10/10 or production-editor claim is established by this pass.


### October 16 — Reading Room, contextual exploration

[verified: runtime] Added “Along the thread” contextual previews for inline references, properties, related material, and incoming mentions. Inspected nested Book/Person/Project/Note exploration, independent history and scroll, restored expanded rich content, source reading and caret restoration, full-page navigation and browser Back, Paper/Evening desktop, and phone sheets. Exact checks and limits: `prototypes/reading-room/README.md`; captures: `output/reading-room-review/v4/`. Three history regressions and relevant resource checks pass; full verification is 54/55 with the existing unrelated Duet registry failure. No shared foundation changes or numeric design-rating claim accompanies this pass.
