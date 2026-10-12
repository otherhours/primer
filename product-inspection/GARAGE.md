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
