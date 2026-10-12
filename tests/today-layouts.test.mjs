import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {renderTemplate} from '../scripts/prototype-templates.mjs';

const sharedTaskMarkup = await renderTemplate('pieces/tally/task-card.html');
const sharedAddMarkup = await renderTemplate('pieces/tally/add-task.html');

const source = await readFile(new URL('../prototypes/workbench/workbench-sunsama.js', import.meta.url), 'utf8');
const renderSource = source.slice(0, source.indexOf('document.addEventListener("click"'));
function demo() {
  const saved = new Map();
  const context = vm.createContext({
    URLSearchParams,
    window: {location: {search: ''}},
    localStorage: {getItem: key => saved.get(key) || null, setItem: (key, value) => saved.set(key, value)}
  });
  vm.runInContext(renderSource, context);
  vm.runInContext(`taskCardTemplate = ${JSON.stringify(sharedTaskMarkup.trim())}; addTaskTemplate = ${JSON.stringify(sharedAddMarkup.trim())};`, context);
  return {context, saved, run: code => vm.runInContext(code, context)};
}

function taskIds(markup) {
  return [...markup.matchAll(/<article[^>]*data-task-id="(\d+)"/g)].map(match => Number(match[1])).sort((a, b) => a - b);
}

test('all eight Today layouts render current demo tasks with working task actions', () => {
  const {run} = demo();
  const layouts = run('features.filter(feature => feature.layout).map(feature => feature.layout)');
  assert.equal(layouts.length, 8);
  const outputs = new Set();
  for (const layout of layouts) {
    run(`featureIndex = features.findIndex(feature => feature.layout === ${JSON.stringify(layout)})`);
    const markup = run(`renderTodayLayout(${JSON.stringify(layout)})`);
    outputs.add(markup);
    const expected = run(`state.tasks.filter(task => task.day === selectedDate ${layout === 'day-cockpit-v2' ? '|| (task.day === "backlog" && !task.done)' : ''}).map(task => task.id).sort((a, b) => a - b)`);
    assert.deepEqual(taskIds(markup), Array.from(expected), `${layout} must show every task once`);
    assert.ok(markup.includes('data-action="complete-task"'), layout);
    assert.ok(markup.includes('data-action="open-task"'), layout);
    assert.ok(markup.includes('data-action="schedule-task"'), layout);
  }
  assert.equal(outputs.size, 8, 'Layouts must remain distinct');
});

test('Today layouts respect date and channel filters, including empty days', () => {
  const {run} = demo();
  for (const layout of run('features.filter(feature => feature.layout).map(feature => feature.layout)')) {
    run(`featureIndex = features.findIndex(feature => feature.layout === ${JSON.stringify(layout)}); selectedDate = TODAY; channelFilter = 'client';`);
    const markup = run(`renderTodayLayout(${JSON.stringify(layout)})`);
    const expected = run(`state.tasks.filter(task => task.channel === 'client' && (task.day === selectedDate ${layout === 'day-cockpit-v2' ? '|| (task.day === "backlog" && !task.done)' : ''})).map(task => task.id).sort((a, b) => a - b)`);
    assert.deepEqual(taskIds(markup), Array.from(expected));
    run("selectedDate = '2030-01-01'; channelFilter = '';");
    assert.ok(run(`renderTodayLayout(${JSON.stringify(layout)})`).includes('Nothing here. Leave some room.'));
  }
});

test('shared cards bind sessions and serialized native-template attributes correctly', () => {
  const {run} = demo();
  // Browsers serialize empty data and boolean attributes with ="".
  const serialized = sharedTaskMarkup.trim().replace(/(data-[\w-]+|hidden)(?=[ >])/g, '$1=""');
  run(`taskCardTemplate = ${JSON.stringify(serialized)};`);
  run('featureIndex = features.findIndex(feature => feature.layout === "current-board-wide");');
  const markup = run('renderTaskCard(state.tasks.find(task => task.sessions.length), 0, {showSubtasks: true})');
  assert.match(markup, /data-action="schedule-task"/);
  assert.ok(!markup.includes('9:00 am'), 'No placeholder session time remains');
  assert.match(markup, /data-subtask=/);
  assert.ok(!markup.includes('data-task-id="1" =""'), 'Native attributes remain valid');
  run('searchQuery = "semantic";');
  assert.ok(run('visibleTasks(state.tasks).every(task => `${task.title} ${task.description || ""}`.toLowerCase().includes("semantic"))'));
});

test('layout changes retain completion, moves, working sessions, and reflection notes', () => {
  const {run, saved} = demo();
  run(`
    state.tasks[0].done = true;
    state.tasks[0].layoutStage = 'now';
    state.tasks[1].day = '2026-10-11';
    state.tasks[2].sessions.push({day: TODAY, start: '15:00', end: '16:00', color: 'green'});
    state.layoutNotes = {[TODAY]: '<Carry forward & rest>'};
    featureIndex = features.findIndex(feature => feature.layout === 'flow-lanes');
    save(false);
  `);
  const lanes = run("renderTodayLayout('flow-lanes')");
  const nowSection = lanes.slice(lanes.indexOf('<h2>Now</h2>'), lanes.indexOf('<h2>Next</h2>'));
  assert.ok(!taskIds(nowSection).includes(run('state.tasks[0].id')), 'Completed tasks leave Now');
  assert.ok(!taskIds(lanes).includes(run('state.tasks[1].id')), 'Moved tasks leave today');
  assert.ok(lanes.includes('15:00–16:00'));
  run("featureIndex = features.findIndex(feature => feature.layout === 'day-cockpit-v2');");
  const quiet = run("renderTodayLayout('day-cockpit-v2')");
  assert.ok(quiet.includes('&lt;Carry forward &amp; rest&gt;'), 'Reflection text is escaped');
  const persisted = JSON.parse([...saved.values()][0]);
  assert.equal(persisted.tasks[0].done, true);
  assert.equal(persisted.tasks[1].day, '2026-10-11');
  assert.equal(persisted.layoutNotes['2026-10-10'], '<Carry forward & rest>');
});
