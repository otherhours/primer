import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../prototypes/library.js', import.meta.url), 'utf8');
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const studies = [
  {id: 'notami', name: 'Object gallery', project: 'Notami', kind: 'prototype', group: 'Notes', lifecycle: 'active', stage: 'Exploration', note: 'Connected writing', source: 'prototypes/object-notes/', tags: ['capture', 'sidebar'], url: 'prototypes/object-notes/index.html'},
  {id: 'tally', name: 'Today board', project: 'Tally', kind: 'prototype', group: 'Planning', lifecycle: 'active', stage: 'Exploration', note: 'Quiet planning', source: 'prototypes/workshop/', tags: ['tasks'], url: 'prototypes/workshop/tally.html'},
  {id: 'image', name: 'Paper direction', project: 'Notami', kind: 'mockup', group: 'Notes', lifecycle: 'reference', stage: 'Visual study', note: 'Image exploration', source: 'output/imagegen/paper.png', tags: ['paper'], url: 'output/imagegen/paper.png'},
  {id: 'fable', name: 'Fable board', project: 'Fable', kind: 'prototype', group: 'Planning', lifecycle: 'active', stage: 'Exploration', note: 'Actual board', source: 'https://example.com/source/fable/', tags: [], url: 'https://example.com/studies/fable/index.html', presentation: 'standalone', legacyIds: ['fable-kit-overview']},
  {id: 'retired', name: 'Earlier board', project: 'Tally', kind: 'prototype', group: 'Planning', lifecycle: 'archived', stage: 'Archived', note: 'Retained route', source: 'prototypes/earlier/', tags: [], url: 'prototypes/earlier/index.html'}
];

function library({hash = '', mobile = false, protocol = 'file:', clipboard = true} = {}) {
  class Element {
    constructor() {
      this.value = '';
      this.textContent = '';
      this.children = [];
      this.dataset = {};
      this.attributes = {};
      this.listeners = {};
      this.hidden = false;
      const classes = new Set();
      this.classList = {
        toggle(name, force) {
          const enabled = force ?? !classes.has(name);
          if (enabled) classes.add(name); else classes.delete(name);
          return enabled;
        },
        contains: name => classes.has(name)
      };
    }
    add(option) { this.children.push(option); }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    setAttribute(name, value) { this.attributes[name] = value; }
    getAttribute(name) { return this.attributes[name]; }
    removeAttribute(name) { delete this[name]; }
    addEventListener(name, listener) { this.listeners[name] = listener; }
    focus() { this.focused = true; }
    select() { this.selected = true; }
    fire(name, event = {}) { return this.listeners[name](event); }
  }
  const elements = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(match => [match[1], new Element()]));
  elements.lifecycle.value = 'current';
  elements.docs.hidden = true;
  const windowListeners = {};
  const copied = [];
  const redirects = [];
  const document = {querySelector: () => new Element(), getElementById: id => elements[id], createElement: () => new Element(), documentElement: {dataset: {}}, addEventListener() {}};
  const context = vm.createContext({
    primerPrototypeLibrary: {studies, questions: Object.fromEntries(['Notes', 'Planning'].map(group => [group, {question: group, try: 'Explore', limit: 'Demo'}]))},
    document, location: {hash, protocol, replace: url => redirects.push(url)},
    window: {matchMedia: () => ({matches: mobile, addEventListener() {}}), addEventListener: (name, callback) => {windowListeners[name] = callback;}},
    Option: class {constructor(text, value) {this.text = text; this.value = value;}},
    localStorage: {getItem() {throw new Error('Storage unavailable');}, setItem() {throw new Error('Storage unavailable');}},
    navigator: clipboard ? {clipboard: {writeText: async text => copied.push(text)}} : {}
  });
  vm.runInContext(source, context);
  return {elements, context, document, windowListeners, copied, redirects};
}

function resultIds(element) {
  return element.children.flatMap(section => section.children.filter(child => child.dataset.study).map(child => child.dataset.study));
}

test('search combines words across tags, project, and source, with reversible filters', () => {
  const {elements} = library();
  assert.deepEqual(resultIds(elements.catalog), ['notami', 'image', 'tally', 'fable']);
  elements.search.value = 'Notami SIDEBAR object-notes';
  elements.search.fire('input');
  assert.deepEqual(resultIds(elements.catalog), ['notami']);
  elements.kind.value = 'mockup';
  elements.kind.fire('change');
  assert.deepEqual(resultIds(elements.catalog), []);
  assert.match(elements.catalog.children[0].textContent, /clear the filters/);
  elements['clear-filters'].fire('click');
  assert.equal(elements['clear-filters'].hidden, true);
  assert.deepEqual(resultIds(elements.catalog), ['notami', 'image', 'tally', 'fable']);
  elements.project.value = 'Tally';
  elements.project.fire('change');
  assert.deepEqual(resultIds(elements.catalog), ['tally']);
});

test('archive bookmarks reveal the study and malformed bookmarks still load', () => {
  const archived = library({hash: '#retired'});
  assert.equal(archived.elements.lifecycle.value, 'archived');
  assert.equal(archived.elements.frame.src, 'prototypes/earlier/index.html');
  assert.deepEqual(resultIds(archived.elements.catalog), ['retired']);
  assert.equal(library({hash: '#%xx'}).elements.frame.src, 'prototypes/object-notes/index.html');
});

test('the obsolete Fable kit bookmark opens its actual application replacement', () => {
  const oldLink = library({hash: '#fable-kit-overview'});
  assert.deepEqual(oldLink.redirects, ['https://example.com/studies/fable/index.html']);
  assert.equal(oldLink.elements.frame.src, undefined);
  assert.deepEqual(library({hash: '#fable'}).redirects, []);
});

test('history from archive to an active study restores visibility and keeps compatible filters', () => {
  const {elements, context, windowListeners} = library({hash: '#retired'});
  elements.project.value = 'Tally';
  elements.kind.value = 'prototype';
  elements.collection.value = 'Planning';
  elements.search.value = 'board';
  context.location.hash = '#tally';
  windowListeners.hashchange();
  assert.equal(elements.lifecycle.value, 'current');
  assert.equal(elements.project.value, 'Tally');
  assert.equal(elements.kind.value, 'prototype');
  assert.equal(elements.collection.value, 'Planning');
  assert.equal(elements.search.value, 'board');
  assert.deepEqual(resultIds(elements.catalog), ['tally']);
});

test('history clears incompatible project, type, collection, and query filters', () => {
  const {elements, context, windowListeners} = library({hash: '#image'});
  elements.project.value = 'Notami';
  elements.kind.value = 'mockup';
  elements.collection.value = 'Notes';
  elements.search.value = 'paper';
  context.location.hash = '#tally';
  windowListeners.hashchange();
  for (const id of ['project', 'kind', 'collection', 'search']) assert.equal(elements[id].value, '');
  assert.ok(resultIds(elements.catalog).includes('tally'));
  assert.equal(elements.frame.src, 'prototypes/workshop/tally.html');
});

test('image previews unload the previous demo and preserve source/full image links', () => {
  const {elements, context, windowListeners} = library();
  context.location.hash = '#image';
  windowListeners.hashchange();
  assert.equal(elements.frame.hidden, true);
  assert.equal(elements.frame.src, undefined);
  assert.equal(elements.mockup.hidden, false);
  assert.equal(elements.mockup.src, 'output/imagegen/paper.png');
  assert.equal(elements.source.value, 'output/imagegen/paper.png');
  assert.equal(elements.open.href, 'output/imagegen/paper.png');
  context.location.hash = '#notami';
  windowListeners.hashchange();
  assert.equal(elements.mockup.hidden, true);
  assert.equal(elements.mockup.src, undefined);
  assert.equal(elements.frame.hidden, false);
});

test('source copying works and falls back to selectable text when unavailable', async () => {
  const connected = library();
  await connected.elements['copy-source'].fire('click');
  assert.deepEqual(connected.copied, ['prototypes/object-notes/']);
  const offline = library({clipboard: false});
  await offline.elements['copy-source'].fire('click');
  assert.equal(offline.elements.source.selected, true);
  assert.match(offline.elements['copy-status'].textContent, /Control C/);
});

test('mobile browse closes after selection and theme works without storage', () => {
  const {elements, document} = library({mobile: true});
  assert.equal(elements.browse.getAttribute('aria-expanded'), 'false');
  elements.browse.fire('click');
  assert.equal(elements.browse.getAttribute('aria-expanded'), 'true');
  elements.catalog.fire('click', {target: {closest: () => ({dataset: {study: 'notami'}})}, button: 0, preventDefault() {}});
  assert.equal(elements.browse.getAttribute('aria-expanded'), 'false');
  assert.equal(elements['preview-title'].focused, true);
  assert.equal(document.documentElement.dataset.primerTheme, 'dark');
  elements.theme.fire('click');
  assert.equal(document.documentElement.dataset.primerTheme, 'light');
  assert.equal(elements.docs.hidden, true);
  assert.equal(library({protocol: 'https:'}).elements.docs.hidden, false);
});


test('standalone entries follow their link and bookmarked details never embed them', () => {
  const {elements, context, windowListeners} = library();
  let prevented = false;
  elements.catalog.fire('click', {target: {closest: () => ({dataset: {study: 'fable'}})}, button: 0, preventDefault() { prevented = true; }});
  assert.equal(prevented, false);
  assert.equal(context.location.hash, '');
  context.location.hash = '#fable';
  windowListeners.hashchange();
  assert.equal(elements.frame.hidden, true);
  assert.equal(elements.frame.src, undefined);
  assert.equal(elements['launch-card'].hidden, false);
  assert.equal(elements.launch.href, 'https://example.com/studies/fable/index.html');
  assert.equal(elements.viewport.hidden, true);
  assert.equal(elements.reload.hidden, true);
  assert.equal(elements.source.value, 'https://example.com/source/fable/');
  context.location.hash = '#tally';
  windowListeners.hashchange();
  assert.equal(elements.frame.src, 'prototypes/workshop/tally.html');
  assert.equal(elements.frame.hidden, false);
  assert.equal(elements['launch-card'].hidden, true);
  assert.equal(elements.viewport.hidden, false);
  assert.equal(elements.reload.hidden, false);
  prevented = false;
  elements.catalog.fire('click', {target: {closest: () => ({dataset: {study: 'notami'}})}, button: 0, preventDefault() { prevented = true; }});
  assert.equal(prevented, true);
  assert.equal(context.location.hash, 'notami');
});
