(() => {
  const body = document.body;
  const days = document.querySelector('[data-days]');
  const search = document.querySelector('input[type="search"]');
  const sort = document.querySelector('[aria-label="Sort tasks"]');
  const example = document.querySelector('[data-example]');
  const today = new Date(2026, 9, 11); // Fixed reference date; never suggests this is live data.
  let offset = 0;
  let mode = 'board';
  let calendarVisible = true;
  let nextId = 0;
  let tasks = [];
  const fixture = [
    {day: 0, title: 'Prepare customer interviews', estimate: 'about 45m', session: '6:50 pm'},
    {day: 0, title: 'Explore ideas for the next release', estimate: 'about 1 hour', session: '7:20 pm'},
    {day: 0, title: 'Plan the product launch', estimate: 'about 1 hour', session: '7:50 pm', split: '2 of 2', subtasks: ['Draft the launch checklist', 'Review with the team']},
    {day: 1, title: 'Review the homepage design', estimate: 'about 45m'},
    {day: 1, title: 'Write the weekly update'},
    {day: 2, title: 'Polish the onboarding flow'}
  ];
  function announce(text) { document.querySelector('[data-tally-status]').textContent = text; }
  function loadExample() {
    tasks = example.value === 'populated' ? fixture.map(task => ({...task, id: ++nextId, complete: false, checks: []})) : [];
    offset = 0;
    search.value = '';
    render({resetScroll: true});
  }
  function dateFor(day) { const date = new Date(today); date.setDate(today.getDate() + day); return date; }
  function format(date, options) { return date.toLocaleDateString('en-US', options); }
  function card(task) {
    const node = document.querySelector('#tally-task-template').content.firstElementChild.cloneNode(true);
    node.querySelector('[data-task-title]').textContent = task.title;
    const complete = node.querySelector('[data-complete]');
    complete.checked = task.complete;
    node.querySelector('[data-complete-label]').textContent = `Complete ${task.title}`;
    complete.addEventListener('change', () => { task.complete = complete.checked; render(); days.querySelector(`[data-task-id="${task.id}"] input`)?.focus(); announce(`${task.title} ${task.complete ? 'completed' : 'reopened'}.`); });
    node.dataset.taskId = task.id;
    for (const [selector, text] of [['[data-estimate]', task.estimate || ''], ['[data-session]', task.session || ''], ['[data-session-split]', task.split || '']]) {
      node.querySelector(selector).textContent = text;
      node.querySelector(selector).hidden = !text;
    }
    const subtasks = node.querySelector('.tally-subtasks');
    subtasks.hidden = !task.subtasks?.length;
    task.subtasks?.forEach((title, index) => {
      const item = document.createElement('li');
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox'; input.checked = Boolean(task.checks[index]);
      input.addEventListener('change', () => { task.checks[index] = input.checked; });
      label.append(input, document.createTextNode(title)); item.append(label); subtasks.append(item);
    });
    return node;
  }
  function render({resetScroll = false} = {}) {
    const scroll = resetScroll ? 0 : days.scrollLeft;
    days.replaceChildren();
    const query = search.value.toLowerCase().trim();
    for (let index = 0; index < (mode === 'day' ? 1 : 10); index++) {
      const day = offset + index;
      const date = dateFor(day);
      const node = document.querySelector('#tally-day-template').content.firstElementChild.cloneNode(true);
      const name = day === 0 ? 'Today' : day === 1 ? 'Tomorrow' : format(date, {weekday: 'long'});
      node.querySelector('[data-day-name]').textContent = name;
      node.querySelector('[data-day-date]').textContent = format(date, {month: 'long', day: 'numeric'});
      node.setAttribute('aria-label', `${name}, ${format(date, {month: 'long', day: 'numeric'})}`);
      const dayTasks = tasks.filter(task => task.day === day);
      const open = dayTasks.filter(task => !task.complete).length;
      const count = node.querySelector('[data-open-count]'); count.hidden = !open; count.textContent = open; count.setAttribute('aria-label', `${open} open tasks`);
      let visible = dayTasks.filter(task => task.title.toLowerCase().includes(query));
      if (sort.value === 'title') visible = [...visible].sort((a, b) => a.title.localeCompare(b.title));
      for (const task of visible) node.querySelector(task.complete ? '.tally-completed-list' : '.tally-task-list').append(card(task));
      const completed = visible.filter(task => task.complete).length;
      const details = node.querySelector('.tally-completed'); details.hidden = !completed; details.open = true;
      node.querySelector('[data-completed-count]').textContent = completed;
      const add = node.querySelector('[data-add-task]'); add.setAttribute('aria-label', `Add task on ${name}, ${format(date, {month:'long',day:'numeric'})}`);
      node.querySelector('[data-add-label]').hidden = day !== 0;
      const form = node.querySelector('form');
      add.addEventListener('click', () => { add.hidden = true; form.hidden = false; form.elements.title.focus(); });
      node.querySelector('[data-cancel-add]').addEventListener('click', () => { form.hidden = true; add.hidden = false; add.focus(); });
      form.addEventListener('submit', event => {
        event.preventDefault(); const title = form.elements.title.value.trim(); if (!title) return;
        tasks.push({id: ++nextId, day, title, complete: false, checks: []});
        render(); days.children[index]?.querySelector('[data-add-task]').focus(); announce(`Added ${title} to ${name}.`);
      });
      days.append(node);
    }
    document.querySelector('[data-date-label]').textContent = offset === 0 ? 'Today' : format(dateFor(offset), {month:'short',day:'numeric'});
    document.querySelector('[data-calendar-date]').textContent = format(dateFor(offset), {month:'short',day:'numeric'});
    document.querySelector('[data-calendar-weekday]').textContent = format(dateFor(offset), {weekday:'short'}).toUpperCase();
    days.scrollLeft = scroll;
  }
  document.querySelectorAll('[data-board-view]').forEach(button => button.addEventListener('click', () => {
    mode = button.dataset.boardView; body.dataset.view = mode;
    document.querySelectorAll('[data-board-view]').forEach(control => control.setAttribute('aria-pressed', String(control.dataset.boardView === mode)));
    render({resetScroll: true});
  }));
  document.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => { offset += Number(button.dataset.step); render({resetScroll: true}); }));
  document.querySelector('[data-today]').addEventListener('click', () => { offset = 0; render({resetScroll: true}); });
  document.querySelectorAll('[data-calendar-toggle]').forEach(button => button.addEventListener('click', () => {
    calendarVisible = !calendarVisible; document.querySelector('.tally-calendar').hidden = !calendarVisible;
    document.querySelectorAll('[data-calendar-toggle]').forEach(control => control.setAttribute('aria-expanded', String(calendarVisible)));
  }));
  document.querySelector('button[data-tally-theme]').addEventListener('click', event => {
    const dark = document.documentElement.dataset.tallyTheme !== 'dark'; document.documentElement.dataset.tallyTheme = dark ? 'dark' : 'light';
    event.currentTarget.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
  });
  document.querySelector('[data-tally-reset]').addEventListener('click', () => { loadExample(); announce('Demo tasks reset.'); });
  example.addEventListener('change', loadExample); search.addEventListener('input', render); sort.addEventListener('change', render);
  document.addEventListener('keydown', event => { if ((event.metaKey || event.ctrlKey) && event.key === 'k') { event.preventDefault(); search.focus(); } });
  for (let hour = 0; hour < 24; hour++) {
    const row = document.createElement('li'); row.textContent = `${hour % 12 || 12}${hour < 12 ? 'am' : 'pm'}`;
    document.querySelector('[data-calendar-hours]').append(row);
  }
  document.querySelector('.calendar-hours').scrollTop = 12 * 64;
  example.value = new URLSearchParams(location.search).get('state') === 'empty' ? 'empty' : 'populated';
  body.dataset.view = mode;
  document.addEventListener('tally-note-action', event => {
    tasks.push({id: ++nextId, day: offset, title: event.detail.title, estimate: 'about 30m', complete: false, checks: []});
    render(); announce('Added a task from your note.');
  });
  loadExample();
})();
