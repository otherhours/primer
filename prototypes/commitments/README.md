# Tally commitment-history prototypes

Open `index.html` in a browser, or serve the repository and visit `/prototypes/commitments/`.

The first three directions now use prototype 04’s Sunsama-based interface and share the same tasks and interactions. Their original UI is preserved in `original.html` (with `original.css` and `original.js`).

Three directions:

- **Inline history** (`?design=inline`): a task carries its first commitment date and move count. Today lists moved work beneath the active list.
- **Day traces** (`?design=traces`): a dashed record stays in the original board column after a task moves. Today includes the same records beneath the day's tasks.
- **Daily ledger** (`?design=ledger`): every day retains a list of the tasks committed to it, with their current outcome.

The layout follows the existing Sunsama-style Tally context: workspace sidebar, backlog, daily board columns, and a focused Today task list beside a calendar. Calendar content is an illustrative layout reference; scheduling is not implemented. References: [Sunsama Today view](https://help.sunsama.com/docs/usage-guides/today-view/) and [workspace navigation](https://help.sunsama.com/docs/usage-guides/workspace-navigation/).

Try committing a backlog task, moving it to another day, returning it to the backlog, and completing/reopening it. Click a task title to inspect the history. The board supports desktop drag and drop; Move buttons support keyboard and touch use. Tasks persist in browser local storage across the three directions. Reset demo restores the seeded state. The sample Today is October 10, 2026; use the date arrows to inspect other days.

A commitment is recorded when a task moves from the backlog to a dated column, and when it moves to another dated column. Moving it again does not rewrite earlier events. The daily commitment count counts distinct tasks committed to that date; repeated commitments to the same date remain separate events in task history.

Verified in the browser: backlog → Today, Today → tomorrow, Today → backlog, completion, task history, persistence after reload, day traces, individual day ledgers, and narrow/desktop layout. Drag and drop is implemented but was not separately exercised during the browser check.

## Fourth prototype: Sunsama UI reference

Open `sunsama.html`. This separate implementation uses the panel structure, colors, task card anatomy, right-side calendar, and integration rail from the [official Sunsama application screenshot](https://www.sunsama.com/) (hero screenshot inspected October 10, 2026). It does not use the Primer visual theme. Public references cannot establish an exact pixel match to every version of Sunsama; this is a reconstruction of the public reference with Tally branding and commitment history added.

Today and Home (board), date navigation/picker, channel filtering, task creation, subtasks, completion, task menus, moving tasks, backlog, history, keyboard shortcuts, and local persistence are implemented. Calendar events are illustrative; integrations and planning rituals are layout placeholders. The fourth prototype has its own demo data and local-storage key so the earlier studies remain independent.

Fourth-prototype validation: JavaScript syntax check; browser checks for rescheduling with retained day record, committing from backlog, persistence on reload, creating a task, Home/Today switching, channel filtering, and desktop visual inspection. Native browser automation did not complete a drag; the menu-based move flow was verified.

Upgrade validation: checked the three distinct history treatments in Today and Board, a task move reflected across directions, daily ledger outcomes, persistence after reload, and narrow/desktop layouts. Migrates existing first-three demo data into a separate storage key; prototype 04 keeps its existing data.
