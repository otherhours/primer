// Controller/state verification in a minimal DOM harness; not a browser or layout test.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const modelSource=await readFile(new URL('../prototypes/object-notes/model.js',import.meta.url),'utf8');
const appSource=await readFile(new URL('../prototypes/object-notes/app.js',import.meta.url),'utf8');
function boot({saved=null,readError=false,writeError=false}={}){
  const nodes=new Map(), handlers=new Map(), data=new Map(saved?[['notami-object-notes-v1',saved]]:[]);
  function classList(){const values=new Set();return {add:(...xs)=>xs.forEach(x=>values.add(x)),remove:(...xs)=>xs.forEach(x=>values.delete(x)),contains:x=>values.has(x),toggle(x,force){const on=force??!values.has(x);on?values.add(x):values.delete(x);return on}};}
  function node(key){if(!nodes.has(key))nodes.set(key,{innerHTML:'',textContent:'',value:'',hidden:false,open:false,dataset:{},attributes:{},classList:classList(),setAttribute(k,v){this.attributes[k]=v},addEventListener(k,fn){this[k]=fn},focus(){document.activeElement=this},select(){},insertBefore(){},reset(){},showModal(){this.open=true},close(){this.open=false},scrollIntoView(){},click(){this.onclick?.()}});return nodes.get(key)}
  const document={activeElement:null,querySelector:s=>s==='dialog[open]'?[...nodes.values()].find(n=>n.open)||null:node(s),querySelectorAll:()=>[],addEventListener:(key,fn)=>handlers.set(key,fn),documentElement:{dataset:{primerTheme:'light'}},body:{dataset:{sidebar:'calm'},classList:classList()},createElement:()=>node('download')};
  let id=0;
  const context=vm.createContext({document,window:{matchMedia:()=>({matches:false})},URL,URLSearchParams,Date,Blob,setTimeout,structuredClone,crypto:{randomUUID:()=>`new-${++id}`},location:{href:'http://localhost/index.html',search:''},history:{replaceState(){}},FormData:class{constructor(form){this.values=form.values}get(k){return this.values[k]}},localStorage:{getItem(k){if(readError)throw Error('blocked');return data.get(k)||null},setItem(k,v){if(writeError)throw Error('quota');data.set(k,v)}}});
  vm.runInContext(modelSource,context);vm.runInContext(appSource,context);
  return {node,data,document,handlers,run:code=>vm.runInContext(code,context)};
}

test('focus keeps edits and navigation retraces linked objects before closing the panel',()=>{
 const app=boot();app.run("openObject('b1');openObject('a1');openObject('a1')");
 assert.equal(app.run('objectHistory.length'),2);
 app.run('setFocus(true)');app.node('#writing').input({target:{value:'A retained thought'}});
 app.run('setFocus(false)');assert.equal(app.run("object('a1').body"),'A retained thought');assert.equal(app.run('detailOpen'),true);
 app.node('#object-back').click();assert.equal(app.run('selected'),'b1');
 app.node('#object-back').click();assert.equal(app.run('detailOpen'),false);
});

test('create, title and body edits persist and survive controller reload',()=>{
 const app=boot();app.node('#create-form').onsubmit({preventDefault(){},target:{values:{title:' New thought ',type:'Note'}}});
 assert.equal(app.run('object(selected).title'),'New thought');assert.equal(app.run('detailOpen'),true);
 app.node('#object-title').input({target:{value:'Renamed thought'}});
 app.node('#writing').input({target:{value:'Keep this writing'}});
 const reloaded=boot({saved:app.data.get('notami-object-notes-v1')});
 assert.equal(reloaded.run("object('new-1').title"),'Renamed thought');assert.equal(reloaded.run("object('new-1').body"),'Keep this writing');
 const count=app.run('objects.length');app.node('#create-form').onsubmit({preventDefault(){},target:{values:{title:'   ',type:'Note'}}});assert.equal(app.run('objects.length'),count);
});

test('search from Focus exits to global results and clear restores collection context',()=>{
 const app=boot();app.run("selectCollection('Book');openObject('b1');setFocus(true)");
 app.handlers.get('keydown')({key:'k',metaKey:true,preventDefault(){}});
 assert.equal(app.document.body.classList.contains('focus'),false);assert.equal(app.document.activeElement,app.node('#search'));
 app.node('#search').input({target:{value:'Cal Newport'}});
 assert.equal(app.run('detailOpen'),false);assert.match(app.node('#browser').innerHTML,/Cal Newport/);
 app.node('#clear-search').click();assert.equal(app.run('filter'),'Book');assert.doesNotMatch(app.node('#browser').innerHTML,/data-open="a1"/);
});

test('storage failure is explicit and corrupt stored data is not silently overwritten',()=>{
 const blocked=boot({writeError:true});assert.match(blocked.node('#save-state').textContent,/Session only/);
 const corrupt=boot({saved:'{broken'});assert.equal(corrupt.data.get('notami-object-notes-v1'),'{broken');
 corrupt.run("openObject('n1')");corrupt.node('#writing').input({target:{value:'Session writing'}});
 assert.equal(corrupt.data.get('notami-object-notes-v1'),'{broken');assert.match(corrupt.node('#save-state').textContent,/Session only/);
 corrupt.node('#reset').click();assert.equal(corrupt.node('#reset-dialog').open,true);assert.equal(corrupt.run("object('n1').body"),'Session writing');
 corrupt.node('#reset-cancel').click();assert.equal(corrupt.run("object('n1').body"),'Session writing');
 corrupt.node('#reset-confirm').click();assert.equal(JSON.parse(corrupt.data.get('notami-object-notes-v1')).objects.length,6);assert.equal(corrupt.run('detailOpen'),false);
});

test('connection form and unlink controller keep backlinks and shortcuts consistent',()=>{
 const app=boot();app.run("openObject('n3')");
 app.node('#connect-target').value='a1';app.node('#connect-label').value='Inspired by';
 app.node('#connect-form').onsubmit({preventDefault(){}});
 assert.equal(app.run("NotamiModel.incoming(objects,'a1').some(x=>x.source.id==='n3')"),true);
 app.node('#star').click();assert.equal(app.run("starred.has('n3')"),true);assert.match(app.node('#pinned').innerHTML,/Sunday, without a plan/);
 app.node('#star').click();assert.equal(app.run("starred.has('n3')"),false);
 app.handlers.get('click')({target:{closest(selector){return selector==='[data-unlink]'?{dataset:{unlink:'1'}}:null}}});
 assert.equal(app.run("NotamiModel.incoming(objects,'a1').some(x=>x.source.id==='n3')"),false);
 assert.equal(app.run('objects.length'),6);
});
