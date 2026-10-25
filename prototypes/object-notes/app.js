const iconPaths = {
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6',
 close:'m6 6 12 12 M18 6 6 18',
 note:'M6 3h9l4 4v14H6z M14 3v5h5 M9 12h7 M9 16h7',
 book:'M4 4h7l1 2 1-2h7v16h-7l-1 1-1-1H4z M12 6v15',
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2a8 8 0 0 1 16 0v2',
 project:'M3 7h7l2-3h9v16H3z',
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 7v5l3 2',
 star:'m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z',
 panel:'M3 4h18v16H3z M9 4v16',
 back:'m14 5-7 7 7 7',
 plus:'M12 5v14 M5 12h14',
 theme:'M21 12a9 9 0 1 1-9-9v18 M12 3a9 9 0 0 1 9 9'
};
const icon = name => `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPaths[name]}"/></svg>`;
const schemas = {
  Note: {icon:icon('note'), plural:'Notes', fields:['Topic']},
  Book: {icon:icon('book'), plural:'Books', fields:['Status','Year']},
  Person: {icon:icon('person'), plural:'People', fields:['Work']},
  Project: {icon:icon('project'), plural:'Projects', fields:['Status']}
};
const seedObjects = [
  {id:'n1',type:'Note',title:'Make room for the good work',date:'2026-10-20',time:'09:40',properties:{Topic:'Attention & intention'},body:'A smaller day can hold better work.\n\nI keep coming back to the idea that a useful system should help me notice what matters, then get out of the way. The goal is not a perfectly organized library. It is a thought I can find again when I need it.\n\nWhat would change if I started with the work I want to be proud of, rather than the list I want to finish?',links:[{to:'b1',label:'Inspired by'},{to:'p1',label:'Part of'}]},
  {id:'b1',type:'Book',title:'Slow Productivity',date:'2026-10-20',time:'08:15',properties:{Status:'Reading',Year:'2024'},body:'My reading notes\n\nDo fewer things. Let the work have a natural rhythm. Give quality enough room to develop.\n\nAn idea to try: keep a small active list and let everything else wait without attaching a promise to it.',links:[{to:'a1',label:'Author'}]},
  {id:'n2',type:'Note',title:'A home for unfinished thoughts',date:'2026-10-19',time:'16:20',properties:{Topic:'Design'},body:'Some thoughts need time before they need a category.\n\nCapture should be easy, but returning should feel inviting. I want a space that makes a half-written paragraph feel like an open door.\n\nObjects give the thought a place in the world. The page gives it room to breathe.',links:[{to:'p1',label:'Part of'},{to:'n1',label:'Related thought'}]},
  {id:'p1',type:'Project',title:'Notami',date:'2026-10-19',time:'11:30',properties:{Status:'Exploring'},body:'A personal space for connected thoughts.\n\nDesign principles\n\nWriting first. Structure when it helps. Objects that stay the same wherever you meet them.\n\nA book can appear in a reading collection, a daily entry, and a project without becoming three separate notes.',links:[{to:'b1',label:'Reading'}]},
  {id:'a1',type:'Person',title:'Cal Newport',date:'2026-10-18',time:'14:00',properties:{Work:'Author · Computer scientist'},body:'Ideas about attention, meaningful work, and building a life with more intention.\n\nKeep reading notes on the book itself; use this page for connections across his work.',links:[]},
  {id:'n3',type:'Note',title:'Sunday, without a plan',date:'2026-10-18',time:'10:10',properties:{Topic:'Everyday life'},body:'Coffee slowly. A walk with no destination. A few pages of a book.\n\nThere is a kind of clarity that only shows up when I stop trying to manufacture it.',links:[{to:'b1',label:'Reading'}]}
];
const $ = s => document.querySelector(s);
const escape = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STORAGE_KEY = 'notami-object-notes-v1';
let objects = structuredClone(seedObjects), starred = new Set(['p1','b1']);
let storageAvailable = true, saveMessage = 'Local prototype';
try {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {const data = NotamiModel.validate(JSON.parse(raw));objects = data.objects;starred = new Set(data.starred);}
} catch {storageAvailable=false;saveMessage='Session only · saved data unavailable';}
let selected=null, filter='All', query='', view='All', sort='updated', detailOpen=false;
const objectHistory=[];
const object = id => objects.find(o=>o.id===id);
function announce(message) {$('#status').textContent=message;}
function payload() {return {version:1,objects,starred:[...starred]};}
function persist() {
  if(storageAvailable) try {localStorage.setItem(STORAGE_KEY,JSON.stringify(payload()));saveMessage='Saved on this device';}
  catch {storageAvailable=false;saveMessage='Session only · local save unavailable';announce('Local saving is unavailable. Export your workspace before closing.');}
  $('#save-state').textContent=saveMessage;
  $('#save-state').classList.toggle('save-warning',!storageAvailable);
}
function touch(o) {o.updated=new Date().toISOString();persist();}
function heading(){return query.trim()?`Search results for “${query.trim()}”`:filter!=='All'?schemas[filter].plural:view==='Recent'?'Recently opened':view==='Starred'?'Starred objects':'All objects';}
function renderNavigation(){
 $('#types').innerHTML=Object.entries(schemas).map(([t,s])=>`<button data-type="${t}" aria-pressed="${filter===t&&!query.trim()}"><span class="nav-icon">${s.icon}</span>${s.plural}<span class="count">${objects.filter(o=>o.type===t).length}</span></button>`).join('');
 $('#pinned').innerHTML=[...starred].map(id=>object(id)).filter(Boolean).map(o=>`<button data-open="${o.id}"><span class="nav-icon">${schemas[o.type].icon}</span><span class="pin-title">${escape(o.title)}</span></button>`).join('')||'<small class="sidebar-empty">Star an object to keep it here.</small>';
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(filter==='All'&&b.dataset.view===view&&!query.trim())));
}
function render(){
 document.body.classList.add('gallery');
 document.body.classList.toggle('detail-open',detailOpen);
 $('#detail').hidden=!detailOpen;
 $('#object-back').hidden=!detailOpen;
 renderNavigation();renderBrowser();renderDetail();
 $('#save-state').textContent=saveMessage;
 $('#save-state').classList.toggle('save-warning',!storageAvailable);
}
function art(o){
 if(o.type==='Book')return `<span class="book-cover">BOOK<strong>${escape(o.title)}</strong><small>${escape(o.properties.Status||'Reading notes')}</small></span>`;
 if(o.type==='Person')return `<span class="person-cover">${escape(o.title.trim().split(/\s+/).map(w=>w[0]).slice(0,2).join(''))}</span>`;
 if(o.type==='Project')return `<span class="project-cover">${schemas.Project.icon}<span>${escape(o.properties.Status||'Project notes')}</span></span>`;
 return `<span class="note-cover">${escape(o.body.trim().slice(0,170)||'A little space for your next thought.')}</span>`;
}
function renderBrowser(){
 $('#clear-search').hidden=!query;
 $('.search').classList.toggle('has-query',Boolean(query));
 $('#intro').innerHTML=`<h1>${escape(heading())}</h1>${query.trim()?'<p class="search-context">Searching across all object types.</p>':''}`;
 const results=NotamiModel.results(objects,{query,type:filter,view,starred:[...starred],sort});
 $('#result-count').textContent=`${results.length} ${results.length===1?'object':'objects'}`;
 $('#sort').disabled=view==='Recent'&&!query.trim();
 $('#browser').innerHTML=results.map(o=>`<button class="object" data-kind="${o.type}" data-open="${o.id}" aria-current="${detailOpen&&selected===o.id}"><span class="art" aria-hidden="true">${art(o)}</span><span class="kind">${schemas[o.type].icon}${o.type}${starred.has(o.id)?'<span class="card-star" aria-label="Starred">☆</span>':''}</span><strong>${escape(o.title)}</strong></button>`).join('')||`<div class="empty"><h2>${query.trim()?'No matching objects':view==='Recent'?'A fresh start':view==='Starred'?'Keep a few things close':'Nothing here yet'}</h2><p>${query.trim()?'Try a title, a phrase from your notes, or a property.':view==='Recent'?'Open an object and it will appear here.':view==='Starred'?'Open an object and select its star to save a shortcut.':'Create your first '+(filter==='All'?'object':filter.toLowerCase())+'.'}</p>${!query.trim()&&view==='All'?'<button class="new" data-create>Create object</button>':''}</div>`;
 if(!detailOpen)$('#breadcrumb').textContent=heading();
}
function renderDetail(){
 if(!detailOpen||!object(selected)){$('#detail').innerHTML='';return;}
 const o=object(selected), incoming=NotamiModel.incoming(objects,o.id);
 $('#breadcrumb').textContent=`${schemas[o.type].plural} / ${o.title}`;
 $('#detail').innerHTML=`<div class="detail-top"><span class="object-type">${schemas[o.type].icon}${o.type}</span><div class="detail-actions"><button id="star" aria-label="${starred.has(o.id)?'Unstar':'Star'} object" aria-pressed="${starred.has(o.id)}">${icon('star')}</button><button id="focus" aria-pressed="${document.body.classList.contains('focus')}">${document.body.classList.contains('focus')?'Exit focus':'Focus ↗'}</button><button id="close-detail" aria-label="Close object">${icon('close')}</button></div></div>
 <label class="sr-only" for="object-title">Object title</label><input id="object-title" class="object-title" value="${escape(o.title)}" maxlength="140" placeholder="Untitled object" autocomplete="off">
 <details class="object-properties"><summary>Properties <span>${schemas[o.type].fields.length}</span></summary><div class="properties">${schemas[o.type].fields.map(key=>`<label class="property"><span>${key}</span><input aria-label="${key}" data-property="${key}" value="${escape(o.properties[key]||'')}" placeholder="Add ${key.toLowerCase()}"></label>`).join('')}</div></details>
 <label class="sr-only" for="writing">Object notes</label><textarea id="writing" placeholder="Start writing…" spellcheck="true">${escape(o.body)}</textarea>
 <section class="connections"><div class="section-heading"><h2>Connections <span>${o.links.length}</span></h2><button id="connect">${icon('plus')} Connect</button></div>${o.links.map((l,i)=>`<div class="relation-row"><button class="relation" data-open="${l.to}"><span>${escape(object(l.to).title)}<small>${escape(l.label)} · ${object(l.to).type}</small></span><span aria-hidden="true">↗</span></button><button class="unlink" data-unlink="${i}" aria-label="Remove ${escape(l.label)} connection to ${escape(object(l.to).title)}" title="Remove connection">${icon('close')}</button></div>`).join('')||'<p class="quiet-empty">Connect a book, person, project, or another thought.</p>'}</section>
 <section class="connections backlinks"><div class="section-heading"><h2>Linked from <span>${incoming.length}</span></h2></div>${incoming.map(({source,label})=>`<button class="relation" data-open="${source.id}"><span>${escape(source.title)}<small>${escape(label)} · ${source.type}</small></span><span aria-hidden="true">↗</span></button>`).join('')||'<p class="quiet-empty">Objects that link here will appear automatically.</p>'}</section>`;
 $('#star').onclick=()=>{starred.has(o.id)?starred.delete(o.id):starred.add(o.id);persist();renderNavigation();renderBrowser();renderDetail();$('#star').focus()};
 $('#focus').onclick=()=>setFocus(!document.body.classList.contains('focus'));
 $('#close-detail').onclick=closeDetail;
 $('#connect').onclick=openConnect;
 $('#object-title').addEventListener('input',e=>{const title=e.target.value.trim();if(title){o.title=title;touch(o);renderNavigation();renderBrowser();$('#breadcrumb').textContent=`${schemas[o.type].plural} / ${o.title}`;}});
 $('#object-title').addEventListener('blur',e=>{e.target.value=o.title;});
 $('#writing').addEventListener('input',e=>{o.body=e.target.value;touch(o);renderBrowser()});
 document.querySelectorAll('[data-property]').forEach(input=>input.addEventListener('input',()=>{o.properties[input.dataset.property]=input.value;touch(o);renderBrowser()}));
}
function setFocus(enabled){document.body.classList.toggle('focus',enabled);$('#focus').textContent=enabled?'Exit focus':'Focus ↗';$('#focus').setAttribute('aria-pressed',String(enabled));$('#sidebar-toggle').setAttribute('aria-expanded',String(!enabled&&!document.body.classList.contains('sidebar-collapsed')));$('#focus').focus();}
function openObject(id){
 if(!object(id))return;
 if(!detailOpen||id!==selected)objectHistory.push(detailOpen?selected:null);
 selected=id;detailOpen=true;object(id).visited=new Date().toISOString();persist();render();$('#object-title').focus({preventScroll:true});
 if(window.matchMedia('(max-width: 720px)').matches)$('#detail').scrollIntoView({block:'start',behavior:'instant'});
}
function closeDetail(){const id=selected;objectHistory.length=0;detailOpen=false;document.body.classList.remove('focus');render();syncSidebar();(document.querySelector(`#browser [data-open="${id}"]`)||$('#main')).focus({preventScroll:true});}
function selectCollection(type='All',nextView='All'){filter=type;view=nextView;query='';$('#search').value='';objectHistory.length=0;detailOpen=false;document.body.classList.remove('focus');render();syncSidebar();}
function openCreate(){ $('#create-form').reset();$('#create-form [name="type"]').value=filter==='All'?'Note':filter;$('#create').showModal();$('#create-form [name="title"]').focus();}
function openConnect(){
 const choices=objects.filter(o=>o.id!==selected);
 $('#connect-target').innerHTML=choices.map(o=>`<option value="${o.id}">${escape(o.title)} · ${o.type}</option>`).join('');
 $('#connect-label').value='Related to';$('#connect-error').textContent='';$('#connect-submit').disabled=!choices.length;
 $('#connect-dialog').showModal();$('#connect-target').focus();
}
function syncSidebar(){$('#sidebar-toggle').setAttribute('aria-expanded',String(!document.body.classList.contains('sidebar-collapsed')&&!document.body.classList.contains('focus')));}
document.addEventListener('click',e=>{
 const open=e.target.closest('[data-open]');if(open){openObject(open.dataset.open);return;}
 const type=e.target.closest('[data-type]');if(type){selectCollection(type.dataset.type);document.querySelector(`[data-type="${filter}"]`).focus();return;}
 const nav=e.target.closest('[data-view]');if(nav){selectCollection('All',nav.dataset.view);return;}
 if(e.target.closest('[data-create]'))openCreate();
 const unlink=e.target.closest('[data-unlink]');if(unlink){const o=object(selected),[removed]=o.links.splice(Number(unlink.dataset.unlink),1);touch(o);renderDetail();$('#connect').focus();announce(`Connection to ${object(removed.to).title} removed. The object itself remains.`);}
});
$('#search').addEventListener('input',e=>{query=e.target.value;if(query&&detailOpen){detailOpen=false;objectHistory.length=0;document.body.classList.remove('focus');render();syncSidebar()}else{renderNavigation();renderBrowser()}});
$('#clear-search').onclick=()=>{query='';$('#search').value='';renderNavigation();renderBrowser();$('#search').focus()};
$('#sort').onchange=e=>{sort=e.target.value;renderBrowser()};
$('#theme').onclick=()=>{const dark=document.documentElement.dataset.primerTheme!=='dark';document.documentElement.dataset.primerTheme=dark?'dark':'light';$('#theme').setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode')};
$('#sidebar-toggle').onclick=()=>{if(document.body.classList.contains('focus'))setFocus(false);document.body.classList.toggle('sidebar-collapsed');syncSidebar()};
$('#object-back').onclick=()=>{const previous=objectHistory.pop();document.body.classList.remove('focus');if(previous&&object(previous)){selected=previous;detailOpen=true}else detailOpen=false;render();syncSidebar();(detailOpen?$('#object-title'):$('#main')).focus()};
$('#new').onclick=openCreate;$('#cancel').onclick=()=>$('#create').close();
$('#create-form').onsubmit=e=>{e.preventDefault();const data=new FormData(e.target),title=data.get('title').trim();if(!title){$('#create-form [name="title"]').focus();return;}const type=data.get('type'),now=new Date().toISOString();const o={id:crypto.randomUUID(),type,title,date:now.slice(0,10),time:now.slice(11,16),updated:now,properties:Object.fromEntries(schemas[type].fields.map(k=>[k,''])),body:'',links:[]};objects.unshift(o);selectCollection();$('#create').close();openObject(o.id);$('#writing').focus();announce(`Created ${type}: ${title}`);};
$('#connect-cancel').onclick=()=>$('#connect-dialog').close();
$('#connect-form').onsubmit=e=>{e.preventDefault();try{NotamiModel.connect(objects,selected,$('#connect-target').value,$('#connect-label').value);touch(object(selected));$('#connect-dialog').close();renderDetail();$('#connect').focus();announce('Connection added. A backlink appears on the connected object.');}catch(error){$('#connect-error').textContent=error.message;}};
$('#export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(payload(),null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='notami-workspace.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);announce('Download started. Check your browser downloads.');};
$('#reset').onclick=()=>$('#reset-dialog').showModal();$('#reset-cancel').onclick=()=>$('#reset-dialog').close();
$('#reset-confirm').onclick=()=>{objects=structuredClone(seedObjects);starred=new Set(['p1','b1']);storageAvailable=true;persist();selectCollection();$('#reset-dialog').close();$('#main').focus();announce('Demo restored to its six sample objects.');};
function setSidebarVariant(variant){
 if(!['calm','capture','objects'].includes(variant))variant='calm';document.body.dataset.sidebar=variant;
 const sidebar=$('#sidebar');sidebar.insertBefore($('#primary'),$('#star-section'));sidebar.insertBefore($('#type-section'),$('#star-section'));
 if(variant==='objects'){sidebar.insertBefore($('#type-section'),$('#primary'));sidebar.insertBefore($('#new'),$('.search'));}else sidebar.insertBefore($('#new'),$('#primary'));
 document.querySelectorAll('[data-sidebar-variant]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sidebarVariant===variant)));
}
setSidebarVariant(new URLSearchParams(location.search).get('sidebar')||document.body.dataset.sidebar||'calm');
document.querySelectorAll('[data-sidebar-variant]').forEach(button=>button.addEventListener('click',()=>{setSidebarVariant(button.dataset.sidebarVariant);const url=new URL(location.href);url.searchParams.set('sidebar',button.dataset.sidebarVariant);try{history.replaceState(null,'',url)}catch{}}));
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]'))return;
 if(e.key==='Escape'&&document.activeElement===$('#search')&&query){e.preventDefault();$('#clear-search').click();return;}
 if(e.key==='Escape'&&detailOpen){e.preventDefault();document.body.classList.contains('focus')?setFocus(false):closeDetail();}
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(document.body.classList.contains('focus'))setFocus(false);document.body.classList.remove('sidebar-collapsed');syncSidebar();$('#search').focus();$('#search').select();}
});
if(window.matchMedia('(max-width: 720px)').matches){document.body.classList.add('sidebar-collapsed');syncSidebar();}
render();
persist();
