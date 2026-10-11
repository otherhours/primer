    const studies = [
      { id: 'concept', group: 'Tally concept', name: 'Slow productivity', note: 'Today, weekly rhythm, craft, holding tank, and focus.', url: 'prototypes/concept/index.html' },
      ...[
        ['agenda', 'Agenda OS', 'A curated daily order.'],
        ['pull', 'Pull System', 'A board with work-in-progress limits.'],
        ['portfolio', 'Project Console', 'Daily work connected to project health.'],
        ['horizons', 'Time Horizons', 'Now, next, and later.'],
        ['triage', 'Triage Desk', 'Decide what incoming work deserves.'],
        ['dependencies', 'Blocker Map', 'Organize around what can move.'],
        ['playlist', 'Daily Playlist', 'A flexible sequence for the day.'],
        ['radar', 'Commitment Radar', 'Surface overload and deadline risk.']
      ].map(([id, name, note]) => (
        { id: 'sunsama-' + id, group: 'Daily workbench · Sunsama', name, note, url: 'prototypes/workbench/workbench-sunsama.html?feature=' + id }
      )),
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
      ].flatMap(([id, name, note]) => [
        { id: 'history-' + id, group: 'Commitment history · Sunsama', name, note, url: 'prototypes/commitments/index.html?design=' + id },
        { id: 'history-original-' + id, group: 'Commitment history · Original', name, note, url: 'prototypes/commitments/original.html?design=' + id }
      ]),
      { id: 'history-reference', group: 'Commitment history · Sunsama', name: 'Sunsama UI reference', note: 'The fourth study with independent demo data.', url: 'prototypes/commitments/sunsama.html' },
      { id: 'brand-studies', group: 'Primer · Visual studies', name: 'Logo studies', note: 'Printing-block and textile explorations.', url: 'assets/brand/primer-studies/index.html' },
      { id: 'brand-assets', group: 'Primer · Visual studies', name: 'Shared brand assets', note: 'Primer, Tally, Wick, and Hyugin marks.', url: 'packages/brand/index.html' },
      { id: 'type-example', group: 'Primer · Visual studies', name: 'Type specimen', note: 'Standalone typography in light and dark.', url: 'examples/basic-app.html' }
    ];

const questions = {
  'Tally concept': {question: 'What should slow productivity feel like?', try: 'Explore Today, the weekly rhythm, and focus. Look at how the experience separates planning from doing.', limit: 'A concept exploration; interactions are illustrative rather than a connected product.'},
  'Daily workbench · Sunsama': {question: 'What should guide the next piece of work?', try: 'Switch between Today and the board, complete a task, and explore the study’s right panel.', limit: 'Tasks persist across these alternatives. Calendars, integrations, and planning rituals include illustrative content.'},
  'Today board layouts': {question: 'How should tasks and time share the day?', try: 'Compare the balance of tasks, calendar, and surrounding navigation. Open full page to judge the layout at its intended size.', limit: 'Layout studies have different levels of interaction. Rounds indicate iteration order, not an approved direction.'},
  'Commitment history · Sunsama': {question: 'How should a day remember work that moves?', try: 'Commit a backlog task, move it to tomorrow, then inspect its history and the original day. Complete and reopen a task.', limit: 'History alternatives share demo tasks. The UI reference has independent data. Calendar events and integrations are illustrative.'},
  'Commitment history · Original': {question: 'How should a day remember work that moves?', try: 'Move a task between dated columns, inspect its history, and compare inline history, traces, and the ledger.', limit: 'Preserved original presentation. These three alternatives share their own demo tasks.'},
  'Primer · Visual studies': {question: 'How should the shared identity appear?', try: 'Inspect marks and typography at different sizes. These are visual references rather than task flows.', limit: 'Brand explorations and specimens; inclusion does not imply an approved product direction.'}
};
for (const study of studies) {
  study.question = questions[study.group].question;
  const stage = study.id.includes('original') ? 'Original' : study.id === 'history-reference' ? 'Reference' : study.id.startsWith('brand-') || study.id === 'type-example' ? 'Visual study' : 'Exploration';
  study.lifecycle = study.lifecycle || (stage === 'Exploration' ? 'active' : 'reference');
  study.stage = study.lifecycle === 'archived' ? 'Archived' : stage;
}

export {studies, questions};
