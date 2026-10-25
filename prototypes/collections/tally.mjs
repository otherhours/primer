// Canonical Tally studies. Rebuild with npm run prototypes.
export default {
  "project": "Tally",
  "source": "prototypes/workbench/",
  "tags": [
    "tasks",
    "planning",
    "calendar"
  ],
  "studies": [
    {
      "id": "tally-notes",
      "group": "Tally · Notes extension",
      "name": "Tally · Notes alongside the work",
      "note": "Planner-first extension of the actual Tally board: task notes, a daily page, and linked reference material in an optional drawer.",
      "url": "prototypes/tally-notes/index.html",
      "source": "prototypes/tally-notes/"
    },
    {
      "id": "tally-html-board",
      "group": "Tally · HTML reference",
      "name": "Tally board · Empty day",
      "note": "Reusable rail, header, toolbar, day columns, task cards, and calendar based on the running Tally page.",
      "url": "prototypes/workshop/tally-board.html",
      "source": "prototypes/_templates/pages/tally-board.html",
      "kind": "reference"
    },
    {
      "id": "tally-html-board-populated",
      "group": "Tally · HTML reference",
      "name": "Tally board · With tasks",
      "note": "The same HTML pieces with fictional tasks, subtasks, and estimated effort.",
      "url": "prototypes/workshop/tally-board.html?state=populated",
      "source": "prototypes/_templates/pages/tally-board.html",
      "kind": "reference"
    },
    {
      "id": "concept",
      "group": "Tally concept",
      "name": "Slow productivity",
      "note": "Today, weekly rhythm, craft, holding tank, and focus composed from shared Tally HTML pieces.",
      "url": "prototypes/concept/index.html",
      "source": "prototypes/_templates/pages/slow-productivity.html"
    },
    {
      "id": "board-current-board-wide",
      "group": "Today board layouts",
      "name": "Wider Board",
      "note": "Round 3 · Give the current board more room.",
      "url": "prototypes/current-board-wide.html",
      "source": "prototypes/_templates/pages/daily-workbench.html"
    },
    {
      "id": "board-task-led-board",
      "group": "Today board layouts",
      "name": "Task-led Board",
      "note": "Round 3 · Tasks lead; calendar supports.",
      "url": "prototypes/task-led-board.html",
      "source": "prototypes/_templates/pages/daily-workbench.html"
    },
    {
      "id": "board-split-focus-v2",
      "group": "Today board layouts",
      "name": "Quiet Split",
      "note": "Round 2 · Intentions and protected moments.",
      "url": "prototypes/split-focus-v2.html",
      "source": "prototypes/_templates/pages/daily-workbench.html"
    },
    {
      "id": "board-day-cockpit-v2",
      "group": "Today board layouts",
      "name": "Quiet Cockpit",
      "note": "Round 2 · A slower daily rhythm.",
      "url": "prototypes/day-cockpit-v2.html",
      "source": "prototypes/_templates/pages/daily-workbench.html"
    },
    {
      "id": "board-split-focus",
      "group": "Today board layouts",
      "name": "Split Focus",
      "note": "Round 1 · Tasks and time side by side.",
      "url": "prototypes/split-focus.html",
      "source": "prototypes/_templates/pages/daily-workbench.html"
    },
    {
      "id": "board-flow-lanes",
      "group": "Today board layouts",
      "name": "Flow Lanes",
      "note": "Round 1 · Organize work by its flow.",
      "url": "prototypes/flow-lanes.html",
      "source": "prototypes/_templates/pages/daily-workbench.html"
    },
    {
      "id": "board-agenda-ribbon",
      "group": "Today board layouts",
      "name": "Agenda Ribbon",
      "note": "Round 1 · A continuous timeline.",
      "url": "prototypes/agenda-ribbon.html",
      "source": "prototypes/_templates/pages/daily-workbench.html"
    },
    {
      "id": "board-day-cockpit",
      "group": "Today board layouts",
      "name": "Day Cockpit",
      "note": "Round 1 · The day at a glance.",
      "url": "prototypes/day-cockpit.html",
      "source": "prototypes/_templates/pages/daily-workbench.html"
    },
    {
      "id": "history-inline",
      "group": "Commitment history · Sunsama",
      "name": "Inline history",
      "note": "History travels with each task.",
      "url": "prototypes/commitments/index.html?design=inline",
      "source": "prototypes/_templates/pages/commitment-history.html"
    },
    {
      "id": "history-traces",
      "group": "Commitment history · Sunsama",
      "name": "Day traces",
      "note": "A record stays in the original day.",
      "url": "prototypes/commitments/index.html?design=traces",
      "source": "prototypes/_templates/pages/commitment-history.html"
    },
    {
      "id": "history-ledger",
      "group": "Commitment history · Sunsama",
      "name": "Daily ledger",
      "note": "Each day retains its commitments.",
      "url": "prototypes/commitments/index.html?design=ledger",
      "source": "prototypes/_templates/pages/commitment-history.html"
    }
  ],
  "questions": {
    "Tally · Notes extension": {
      "question": "How much notes and PKM capability can we add while keeping Tally a planner first?",
      "try": "Use the familiar board, then open Notes & context on a task or the daily-note strip. Add a task from the daily page and browse the reference shelf.",
      "limit": "Separate mockup using Tally board markup and a local board-script copy. Task data is session-only; note writing persists separately on this device. Reference relationships are illustrative. Calendar remains a fixture."
    },
    "Tally · HTML reference": {
      "question": "Which part of the current Tally board should we iterate on?",
      "try": "Switch examples, add and complete tasks, search, change sorting, switch Today/Board, collapse the calendar, and change theme from the rail.",
      "limit": "A standalone HTML reference inspected against local Tally on October 11, 2026. Dates are fixed; populated tasks are illustrative. No drag-and-drop, live calendars, persistence, or application routing. Inactive rail actions are disabled."
    },
    "Tally concept": {
      "question": "What should slow productivity feel like?",
      "try": "Explore Today, the weekly rhythm, and focus. Look at how the experience separates planning from doing.",
      "limit": "A concept exploration; interactions are illustrative rather than a connected product."
    },
    "Today board layouts": {
      "question": "How should tasks and time share the day?",
      "try": "Compare the balance of tasks, calendar, and surrounding navigation. Open full page to judge the layout at its intended size.",
      "limit": "Layout studies have different levels of interaction. Rounds indicate iteration order, not an approved direction."
    },
    "Commitment history · Sunsama": {
      "question": "How should a day remember work that moves?",
      "try": "Commit a backlog task, move it to tomorrow, then inspect its history and the original day. Complete and reopen a task.",
      "limit": "History alternatives share demo tasks. Calendar events and integrations are illustrative."
    }
  }
};
