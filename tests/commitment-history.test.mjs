import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {renderTemplate} from '../scripts/prototype-templates.mjs';

const source = await readFile(new URL('../prototypes/commitments/sunsama.js', import.meta.url), 'utf8');
const card = await renderTemplate('pieces/tally/task-card.html');
const add = await renderTemplate('pieces/tally/add-task.html');
function demo() {
  const stored = new Map();
  const context = vm.createContext({document: {body: {dataset: {study: 'commitments'}}}, location: {search: '?design=inline'}, URLSearchParams,
    localStorage: {getItem: key => stored.get(key) || null, setItem: (key, value) => stored.set(key, value)}});
  const run = code => vm.runInContext(code, context);
  run(source.slice(0, source.indexOf("document.addEventListener('click'")));
  run(`sharedTaskMarkup = ${JSON.stringify(card.trim())}; sharedAddMarkup = ${JSON.stringify(add.trim())}; render = () => {}; toast = () => {};`);
  return {run, stored};
}

test('three history treatments retain moved and completed commitments', () => {
  const {run} = demo();
  assert.match(run('card(tasks[0])'), /First committed Oct 9 · 1 move/);
  run("design = 'traces'");
  const traces = run('column(TODAY)');
  assert.match(traces, /Moved to Oct 11/);
  assert.match(traces, /Returned to backlog/);
  assert.match(traces, /draggable="false"/);
  run("design = 'ledger'");
  const ledger = run('column(TODAY)');
  for (const title of ['Finish the onboarding flow', 'Sketch the settings page', 'Explore a weekly review ritual']) assert.ok(ledger.includes(title));
  assert.match(ledger, /Completed/);
});

test('committing and moving a task preserves both days and saves its history', () => {
  const {run, stored} = demo();
  run('changePlan(tasks.find(t => t.id === 6), TODAY); changePlan(tasks.find(t => t.id === 6), shift(TODAY, 1), "Make room");');
  assert.equal(run('planned(tasks.find(t => t.id === 6), TODAY)'), true);
  assert.equal(run('planned(tasks.find(t => t.id === 6), shift(TODAY, 1))'), true);
  const saved = JSON.parse([...stored.values()][0]).find(task => task.id === 6);
  assert.deepEqual(saved.events.map(event => event.type), ['commit', 'move']);
  assert.equal(saved.events[1].reason, 'Make room');
  for (const design of ['inline', 'traces', 'ledger']) {
    run(`design = ${JSON.stringify(design)}`);
    assert.ok(run('column(TODAY)').includes(saved.title));
  }
});
