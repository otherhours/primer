# Tally commitment-history prototypes

Open `index.html` in a browser, or serve the repository and visit `/prototypes/commitments/`.

The three directions use shared Tally HTML templates and share the same tasks and interactions.

Three directions:

- **Inline history** (`?design=inline`): a task carries its first commitment date and move count. Today lists moved work beneath the active list.
- **Day traces** (`?design=traces`): a dashed record stays in the original board column after a task moves. Today includes the same records beneath the day's tasks.
- **Daily ledger** (`?design=ledger`): every day retains a list of the tasks committed to it, with their current outcome.

The layout follows the existing Sunsama-style Tally context: navigation rail, backlog, daily board columns, and a focused Today task list beside a calendar. Calendar content is an illustrative layout reference; scheduling is not implemented. References: [Sunsama Today view](https://help.sunsama.com/docs/usage-guides/today-view/) and [workspace navigation](https://help.sunsama.com/docs/usage-guides/workspace-navigation/).

Try committing a backlog task, moving it to another day, returning it to the backlog, and completing/reopening it. Click a task title to inspect the history. The board supports desktop drag and drop; Move buttons support keyboard and touch use. Tasks persist in browser local storage across the three directions. Reset demo restores the seeded state. The sample Today is October 10, 2026; use the date arrows to inspect other days.

A commitment is recorded when a task moves from the backlog to a dated column, and when it moves to another dated column. Moving it again does not rewrite earlier events. The daily commitment count counts distinct tasks committed to that date; repeated commitments to the same date remain separate events in task history.

Verified in the browser: backlog → Today, Today → tomorrow, Today → backlog, completion, task history, persistence after reload, day traces, individual day ledgers, and narrow/desktop layout. Drag and drop is implemented but was not separately exercised during the browser check.
