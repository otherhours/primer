import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const context = vm.createContext({});
vm.runInContext(await readFile(new URL('../prototypes/object-notes/model.js', import.meta.url), 'utf8'), context);
const model = context.NotamiModel;
const fixture = () => [
  {id:'note',type:'Note',title:'Zebra thought',body:'Attention and learning',properties:{Topic:'Design'},links:[],updated:'2026-10-20T10:00:00Z'},
  {id:'book',type:'Book',title:'Alpha book',body:'Reading notes',properties:{Status:'Reading'},links:[],updated:'2026-10-19T10:00:00Z'},
  {id:'person',type:'Person',title:'Mira',body:'Writing',properties:{Work:'Researcher'},links:[],updated:'2026-10-18T10:00:00Z'}
];
const ids = results => Array.from(results, o=>o.id);

test('object references derive backlinks and unlink removes only the edge', () => {
  const objects=fixture();
  model.connect(objects,'note','book','Inspired by');
  model.connect(objects,'person','book','Wrote');
  assert.deepEqual(Array.from(model.incoming(objects,'book'), x=>[x.source.id,x.label]), [['note','Inspired by'],['person','Wrote']]);
  objects[0].links.splice(0,1);
  assert.deepEqual(ids(objects),['note','book','person']);
  assert.deepEqual(Array.from(model.incoming(objects,'book'), x=>x.source.id),['person']);
});

test('invalid connections cannot introduce self, missing, blank or duplicate edges', () => {
  const objects=fixture();
  for(const args of [['note','note','Self'],['note','missing','Missing'],['missing','book','Source'],['note','book','  ']]) assert.throws(()=>model.connect(objects,...args));
  model.connect(objects,'note','book',' Inspired by ');
  assert.equal(objects[0].links[0].label,'Inspired by');
  assert.throws(()=>model.connect(objects,'note','book','inspired BY'));
  assert.equal(objects[0].links.length,1);
});

test('global search ignores collection scope and searches all supported object text', () => {
  const objects=fixture();
  const scoped={type:'Book',view:'Starred',starred:['book']};
  for(const query of [' ZEBRA ','attention','design']) assert.deepEqual(ids(model.results(objects,{...scoped,query})),['note']);
  assert.deepEqual(ids(model.results(objects,{...scoped,query:'Researcher'})),['person']);
  assert.deepEqual(ids(model.results(objects,{...scoped,query:'Person'})),['person']);
  assert.deepEqual(ids(model.results(objects,{...scoped,query:'   '})),['book']);
});

test('Recent lists only opened objects while global search obeys the selected sort', () => {
  const objects=fixture();
  assert.deepEqual(ids(model.results(objects,{view:'Recent'})),[]);
  objects[0].visited='2026-10-20T12:00:00Z';
  objects[1].visited='2026-10-20T11:00:00Z';
  assert.deepEqual(ids(model.results(objects,{view:'Recent',sort:'title'})),['note','book']);
  assert.deepEqual(ids(model.results(objects,{view:'Recent',query:'a',sort:'title'})),['book','person','note']);
});

test('saved work round-trips identities, properties, references and shortcuts', () => {
  const objects=fixture();model.connect(objects,'note','book','Reading');
  const payload={version:1,objects,starred:['book']};
  const restored=model.validate(JSON.parse(JSON.stringify(payload)));
  assert.equal(restored.objects[0].links[0].to,'book');
  assert.equal(restored.objects[2].properties.Work,'Researcher');
  assert.deepEqual(restored.starred,['book']);
});

test('invalid saved work is rejected instead of silently replacing usable state', () => {
  const make=()=>({version:1,objects:fixture(),starred:['book']});
  for(const mutate of [p=>p.version=2,p=>p.objects[0].id='book',p=>p.objects[0].title=' ',p=>p.objects[0].type='Unknown',p=>p.objects[0].properties.Topic=42,p=>p.objects[0].links.push({to:'missing',label:'Lost'}),p=>p.objects[0].links.push({to:'note',label:'Self'}),p=>p.starred.push('missing'),p=>p.objects[0].visited=123]){
    const payload=make();mutate(payload);assert.throws(()=>model.validate(payload));
  }
});
