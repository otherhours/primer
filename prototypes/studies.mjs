    const studies = [
      { id: 'reading-room', group: 'Commonplace · Reading Room', name: 'Commonplace · Reading Room', note: 'The selected reading-first direction: editable pages, a collapsible browser, connected objects, and a quiet context margin.', url: 'prototypes/reading-room/index.html' },
      { id: 'tally-html-board', group: 'Tally · HTML reference', name: 'Tally board · Empty day', note: 'Reusable rail, header, toolbar, day columns, task cards, and calendar based on the running Tally page.', url: 'prototypes/workshop/tally-board.html' },
      { id: 'tally-html-board-populated', group: 'Tally · HTML reference', name: 'Tally board · With tasks', note: 'The same HTML pieces with fictional tasks, subtasks, and estimated effort.', url: 'prototypes/workshop/tally-board.html?state=populated' },
      { id: 'concept', group: 'Tally concept', name: 'Slow productivity', note: 'Today, weekly rhythm, craft, holding tank, and focus composed from shared Tally HTML pieces.', url: 'prototypes/concept/index.html' },
      ...[
        ['current-board-wide', 'Wider Board', 'Round 3 · Give the current board more room.'],
        ['task-led-board', 'Task-led Board', 'Round 3 · Tasks lead; calendar supports.'],
        ['split-focus-v2', 'Quiet Split', 'Round 2 · Intentions and protected moments.'],
        ['day-cockpit-v2', 'Quiet Cockpit', 'Round 2 · A slower daily rhythm.'],
        ['split-focus', 'Split Focus', 'Round 1 · Tasks and time side by side.'],
        ['flow-lanes', 'Flow Lanes', 'Round 1 · Organize work by its flow.'],
        ['agenda-ribbon', 'Agenda Ribbon', 'Round 1 · A continuous timeline.'],
        ['day-cockpit', 'Day Cockpit', 'Round 1 · The day at a glance.'],
      ].map(([id, name, note]) => ({ id: 'board-' + id, group: 'Today board layouts', name, note, url: 'prototypes/' + id + '.html' })),
      ...[
        ['inline', 'Inline history', 'History travels with each task.'],
        ['traces', 'Day traces', 'A record stays in the original day.'],
        ['ledger', 'Daily ledger', 'Each day retains its commitments.']
      ].map(([id, name, note]) => ({ id: 'history-' + id, group: 'Commitment history · Sunsama', name, note, url: 'prototypes/commitments/index.html?design=' + id })),

      { id: 'brand-assets', group: 'Primer · Visual studies', name: 'Shared brand assets', note: 'Primer, Tally, Wick, and Hyugin marks.', url: 'packages/brand/index.html' },
      { id: 'type-example', group: 'Primer · Visual studies', name: 'Type specimen', note: 'Standalone typography in light and dark.', url: 'examples/basic-app.html' }
    ];

const questions = {
  'Commonplace · Reading Room': {question: 'Can object-based knowledge feel as comfortable to read as a well-made page?', try: 'Write in the page, use Aa to adjust text and width, try Focus, open the object browser, follow a book or person, edit properties, and create or connect an object. Command/Ctrl K searches the library.', limit: 'Interactive local design prototype with fictional personal content. Objects, properties, relationships, preferences, and writing persist in this browser. No account, cloud sync, collaborative editor, or Capacities import. Export preserves the current object as HTML; cross-object links remain prototype links.'},
  'Tally · HTML reference': {question: 'Which part of the current Tally board should we iterate on?', try: 'Switch examples, add and complete tasks, search, change sorting, switch Today/Board, collapse the calendar, and change theme from the rail.', limit: 'A standalone HTML reference inspected against local Tally on October 11, 2026. Dates are fixed; populated tasks are illustrative. No drag-and-drop, live calendars, persistence, or application routing. Inactive rail actions are disabled.'},
  'Tally concept': {question: 'What should slow productivity feel like?', try: 'Explore Today, the weekly rhythm, and focus. Look at how the experience separates planning from doing.', limit: 'A concept exploration; interactions are illustrative rather than a connected product.'},
  'Today board layouts': {question: 'How should tasks and time share the day?', try: 'Compare the balance of tasks, calendar, and surrounding navigation. Open full page to judge the layout at its intended size.', limit: 'Layout studies have different levels of interaction. Rounds indicate iteration order, not an approved direction.'},
  'Commitment history · Sunsama': {question: 'How should a day remember work that moves?', try: 'Commit a backlog task, move it to tomorrow, then inspect its history and the original day. Complete and reopen a task.', limit: 'History alternatives share demo tasks. Calendar events and integrations are illustrative.'},
  'Primer · Visual studies': {question: 'How should the shared identity appear?', try: 'Inspect marks and typography at different sizes. These are visual references rather than task flows.', limit: 'Brand explorations and specimens; inclusion does not imply an approved product direction.'}
};
for (const study of studies) {
  study.question = questions[study.group].question;
  const stage = study.id.startsWith('brand-') || study.id === 'type-example' ? 'Visual study' : 'Exploration';
  study.lifecycle = study.lifecycle || (stage === 'Exploration' ? 'active' : 'reference');
  study.stage = study.lifecycle === 'archived' ? 'Archived' : stage;
}

export {studies, questions};
