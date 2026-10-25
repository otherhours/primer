# Daybook — work with context

A completely separate mockup combining the existing Tally/Sunsama daily-planning work and Commonplace's connected knowledge model. Open `index.html` locally. No install, account, network assets, or backend required.

## Design hypothesis

The useful overlap is context. A task is an action with an estimate, a day, a completion state, and an optional source object. Projects gather actions and reference material. Notes can contain thoughts that never become obligations.

Today combines a manageable task plan, a substantial daily writing surface, and a calendar in the margin. Selecting a task replaces the calendar with its project, source, estimate, and working notes. Week provides Tally-like day columns and explicit moves. The Library contains projects, meetings, books, people, and ideas. Field Notes brings the two models together in one project overview. A focus control removes navigation and secondary panels.

The visual direction bridges Commonplace Editorial's warm document surface and generous prose with Tally's compact task cards and scheduling density. App-owned olive accents and Georgia prose are intentional exploratory departures from Primer's standard palette and typography. Outfit is bundled locally for navigation and controls. Shared Primer foundations and the earlier prototypes are unchanged.

## Review the loop

1. Open Reading circle in the sidebar or calendar.
2. Turn its next step into a task. This explicitly promotes a thought; reading a note creates no task.
3. Open the new task in Today to inspect its source and working notes.
4. Open Field Notes. The task is the same object in both places.
5. Complete it there and return to Today, or move it to tomorrow in Week.
6. Write on Today's page; open The Dispossessed inline for related reading context.
7. Use Quick capture / Command or Ctrl K to add a task or note. Tasks enter Today (or Holding space when captured from Inbox); notes enter Library.
8. Explore the focus control and the in-app concept notes.

## Limits and validation

Tasks and completion are shared across views in session memory, resetting on reload. Writing persists in local storage. The fixture calendar does not reschedule itself when tasks move. The focus clock measures view elapsed time, not tracked task duration. Close the day brings attention to the daily reflection surface; it is not a full shutdown wizard. Reference notes and profiles are illustrative previews. There is no connected cloud, calendar service, drag-and-drop, or production task engine.

Source references: `prototypes/_templates/pages/tally-board.html`, Tally's navigation include, `prototypes/workshop/tally.css`, `prototypes/concept/app.js`, and the Commonplace prototype. This mockup owns its own markup, styling, and behavior; it does not modify or inherit the earlier prototypes' storage.

Source checks: JavaScript syntax, prototype registry build, and repository verification. Visual rendering and browser interaction are not verified in this environment; previous preview attempts were blocked by the local-server sandbox and file-URL browser policy.
