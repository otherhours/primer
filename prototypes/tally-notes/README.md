# Tally — Notes alongside the work

This revision takes Tally's existing planner as the base. It is a separate prototype; Daybook and Commonplace remain intact.

Open `index.html`. The board starts populated. Tally's narrow rail, task cards, day columns, date controls, search, sort, theme switch, and calendar remain the primary interface. The local board script is copied from `prototypes/workshop/tally.js`; HTML is expanded from the existing Tally page and its shared includes. Shared Tally CSS remains imported directly. Only the optional notes layer has new styling.

## Additions

- Every task has a **Notes & context** control that opens working notes beside the board.
- A **daily-note strip** sits below the day columns. It opens a writing surface without making writing the home screen.
- **Notes & references** opens a small shelf of notes, project reference material, a book, and a person.
- Inline links open reference notes in the same drawer.
- Adding an action explicitly from the daily note creates a real task in the board's currently selected day.
- The reference drawer replaces the calendar while open. Closing it restores the board/calendar combination, subject to the original calendar visibility toggle.

This tests PKM as a useful extension to a planner rather than a new organizing model for the application. No new sidebar, object dashboard, or product identity replaces Tally.

## Limits

Board changes are session-only. Note edits persist under a separate `tally-notes-` storage prefix; other studies' data is unaffected. Links and fixture relationships are illustrative. New reference notes exist for the current session; their text uses local storage. Daily-note content is a fixed October 11 fixture, rather than a full daily-note archive. Calendar entries do not represent connected live calendars. The drawer is a prototype extension, not a shared Primer component.

Validation: both scripts pass `node --check`; prototype build and repository checks run for registration. Browser visual QA remains unverified because the environment blocked local-server preview and file-URL browser automation earlier in this chat.
