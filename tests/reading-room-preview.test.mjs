import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const scope=vm.createContext({});
vm.runInContext(await readFile(new URL('../prototypes/reading-room/preview-trail.js',import.meta.url),'utf8'),scope);
const Trail=scope.CommonplacePreviewTrail;

test('following connections keeps the source note outside preview history',()=>{
  const trail=new Trail('note');
  trail.visit('book',{fromId:'note',passage:{text:'The reason for reading'}});
  trail.current.scrollTop=180;
  trail.visit('author',{fromId:'book'});
  assert.equal(trail.rootId,'note');
  assert.equal(trail.current.fromId,'book');
  trail.move(-1);
  assert.equal(trail.current.id,'book');
  assert.equal(trail.current.scrollTop,180);
  assert.equal(trail.current.passage.text,'The reason for reading');
  trail.move(1);
  assert.equal(trail.current.id,'author');
});
test('a new thread after Back drops the abandoned forward path',()=>{
  const trail=new Trail('note');
  trail.visit('book');trail.visit('author');trail.move(-1);trail.visit('project');
  assert.equal(trail.current.id,'project');
  assert.equal(trail.canForward,false);
  trail.move(-1);assert.equal(trail.current.id,'book');
  trail.move(1);assert.equal(trail.current.id,'project');
});
test('returning to the source is distinct from opening another preview',()=>{
  const trail=new Trail('note');trail.visit('book');
  assert.equal(trail.visit('note'),false);
  assert.equal(trail.current.id,'book');
  assert.equal(trail.entries.length,1);
  assert.equal(trail.move(-1),false);
  assert.equal(trail.go(10),false);
  assert.equal(trail.go(NaN),false);
  assert.equal(trail.current.id,'book');
});
