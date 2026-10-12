const STUDIES=document.body.dataset.study==='commitments';
const studyNames={inline:'01 · Inline history',traces:'02 · Day traces',ledger:'03 · Daily ledger'};
let design=STUDIES?(Object.hasOwn(studyNames,new URLSearchParams(location.search).get('design'))?new URLSearchParams(location.search).get('design'):'inline'):'reference';
const TODAY='2026-10-10',KEY=STUDIES?'tally-commitment-sunsama-v2':'tally-sunsama-reference-v1';
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=(d,options={month:'long',day:'numeric'})=>new Date(d+'T12:00:00').toLocaleDateString('en-US',options);
const shift=(d,n)=>{let value=new Date(d+'T12:00:00Z');value.setUTCDate(value.getUTCDate()+n);return value.toISOString().slice(0,10)};
const place=d=>d==='backlog'?'Backlog':date(d,{month:'short',day:'numeric'});
const referenceSeed=()=>[
{id:1,title:'Build daily notes feature',channel:'product',minutes:60,day:TODAY,done:false,subtasks:['Mockups','Data model','Basic functionality'],events:[{type:'commit',to:shift(TODAY,-1)},{type:'move',from:shift(TODAY,-1),to:TODAY,reason:'Needed another pass on the data model.'}]},
{id:2,title:'Document customer feedback',channel:'product',minutes:90,day:TODAY,done:false,subtasks:['Summarize customer churn surveys','Review top posts in Canny'],events:[{type:'commit',to:TODAY}]},
{id:3,title:'Investigate secondary growth channels',channel:'planning',minutes:60,day:TODAY,done:true,events:[{type:'commit',to:TODAY},{type:'complete',day:TODAY}]},
{id:4,title:'Review prototype of new feature',channel:'product',minutes:120,day:shift(TODAY,1),done:false,events:[{type:'commit',to:TODAY},{type:'move',from:TODAY,to:shift(TODAY,1),reason:'Making room for customer feedback.'}]},
{id:5,title:'Explore the weekly review format',channel:'planning',minutes:30,day:'backlog',done:false,events:[{type:'commit',to:TODAY},{type:'move',from:TODAY,to:'backlog',reason:'Still an idea; needs more thought.'}]},
{id:6,title:'Answer customer support tickets',channel:'growth',minutes:30,day:shift(TODAY,1),done:false,events:[{type:'commit',to:shift(TODAY,1)}]},
{id:7,title:'Collect ideas for the next release',channel:'product',minutes:45,day:'backlog',done:false,events:[]},
{id:8,title:'Update the onboarding checklist',channel:'growth',minutes:30,day:'backlog',done:false,events:[]}
];
const studySeed = () => [
 {id:1,title:'Finish the onboarding flow',project:'Tally',duration:'60 min',day:TODAY,done:false,events:[{type:'commit',to:'2026-10-09',at:'Oct 9 · 9:12 am'},{type:'move',from:'2026-10-09',to:TODAY,reason:'Needed another pass on the empty states.',at:'Oct 9 · 4:40 pm'}]},
 {id:2,title:'Write the product update',project:'Writing',duration:'30 min',day:TODAY,done:false,events:[{type:'commit',to:TODAY,at:'Oct 10 · 8:45 am'}]},
 {id:3,title:'Review the research notes',project:'Discovery',duration:'45 min',day:TODAY,done:true,events:[{type:'commit',to:TODAY,at:'Oct 10 · 8:48 am'},{type:'complete',day:TODAY,at:'Oct 10 · 10:15 am'}]},
 {id:4,title:'Sketch the settings page',project:'Tally',duration:'45 min',day:'2026-10-11',done:false,events:[{type:'commit',to:TODAY,at:'Oct 10 · 8:50 am'},{type:'move',from:TODAY,to:'2026-10-11',reason:'Making room for the onboarding flow.',at:'Oct 10 · 11:20 am'}]},
 {id:5,title:'Explore a weekly review ritual',project:'Personal',duration:'20 min',day:'backlog',done:false,events:[{type:'commit',to:TODAY,at:'Oct 10 · 9:02 am'},{type:'move',from:TODAY,to:'backlog',reason:'Still an idea; not ready to work on it.',at:'Oct 10 · 11:25 am'}]},
 {id:6,title:'Collect ideas for the next release',project:'Tally',duration:'30 min',day:'backlog',done:false,events:[]},
 {id:7,title:'Clean up the component library',project:'Design system',duration:'90 min',day:'2026-10-12',done:false,events:[{type:'commit',to:'2026-10-12',at:'Oct 10 · 9:10 am'}]},
 {id:8,title:'Read the interview transcripts',project:'Discovery',duration:'60 min',day:'backlog',done:false,events:[]}
];
const normalizeStudyTask=t=>({...t,channel:t.project==='Writing'?'growth':t.project==='Tally'?'product':'planning',minutes:parseInt(t.duration,10)||30});
const seed=()=>STUDIES?studySeed().map(normalizeStudyTask):referenceSeed();
function initialTasks(){
 if(STUDIES){try{const old=JSON.parse(localStorage.getItem('tally-commitment-study-v1'));if(Array.isArray(old)&&old.every(t=>Array.isArray(t.events)))return old.map(normalizeStudyTask);}catch{}}
 return seed();
}
let tasks;try{tasks=JSON.parse(localStorage.getItem(KEY))||initialTasks();if(!Array.isArray(tasks)||!tasks.every(t=>Array.isArray(t.events)))tasks=initialTasks()}catch{tasks=initialTasks()}
let view='today',day=TODAY,panel='calendar',channel='',editing=null,mode='',dragging=null;
const planned=(t,d)=>t.events.some(e=>(e.type==='commit'||e.type==='move')&&e.to===d);
let searchQuery='';
const visible=t=>(!channel||t.channel===channel)&&(!searchQuery||t.title.toLowerCase().includes(searchQuery.toLowerCase()));
const duration=n=>`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;
function save(){try{localStorage.setItem(KEY,JSON.stringify(tasks))}catch{}render()}
let timer;function toast(text){$('#toast').textContent=text;$('#toast').classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('visible'),3000)}
let sharedTaskMarkup='',sharedAddMarkup='';
function sharedCardField(markup, field, content) {
  const expression = new RegExp(`(<span[^>]*data-${field}(?=[\\s=>])[^>]*>)[\\s\\S]*?(</span>)`);
  return markup.replace(expression, (_, start, end) => start + content + end);
}

function card(t,trace=false,d=day){
 const moves=t.events.filter(e=>e.type==='move'),first=t.events.find(e=>e.type==='commit');
 let markup=sharedTaskMarkup.replace('<li class="tally-task-card">',`<article class="tally-task-card task-card ${trace?'trace':''} ${t.done&&!trace?'completed':''}" data-task="${t.id}" draggable="${!trace&&!t.done}">`).replace(/<\/li>$/,'</article>');
 markup=markup.replace(/data-complete(?:="")?/,`data-complete="${t.id}" ${t.done?'checked':''} ${trace?'disabled':''}`);
 markup=sharedCardField(markup,'complete-label',`${t.done?'Reopen':'Complete'} ${esc(t.title)}`);
 markup=sharedCardField(markup,'task-title',`<button class="task-name" data-detail="${t.id}">${esc(t.title)}</button>`);
 markup=sharedCardField(markup,'estimate',t.minutes>=60?`about ${t.minutes/60} hr`:`about ${t.minutes}m`);
 markup=sharedCardField(markup,'session','');
 markup=markup.replace(/data-session(?:="")?>/,'data-session hidden>');
 const subtasks=trace?'':(t.subtasks||[]).map((title,i)=>`<li><label><input type="checkbox" data-subtask="${t.id}:${i}" ${t.checked?.includes(i)?'checked':''}>${esc(title)}</label></li>`).join('');
 markup=markup.replace(/<ul class="tally-subtasks"[^>]*>[\s\S]*?<\/ul>/,`<ul class="tally-subtasks" ${subtasks?'':'hidden'}>${subtasks}</ul>`);
 const foot=trace?'':`<div class="task-foot"><span class="channel"># ${esc(t.channel)}</span><button class="task-menu" data-menu="${t.id}" aria-label="Actions for ${esc(t.title)}">⋯</button></div>`;
 const history=trace?`Committed ${place(d)} · ${t.day==='backlog'?'Returned to backlog':'Moved to '+place(t.day)}`:moves.length&&(design==='inline'||t.day==='backlog')?`First committed ${place(first?.to||moves[0].from)} · ${moves.length} ${moves.length===1?'move':'moves'}`:'';
 return markup.replace('</article>',`${foot}${history?`<div class="history-chip"><span>↳</span><button data-detail="${t.id}">${esc(history)}</button></div>`:''}</article>`);
}
function sharedAdd(d){return sharedAddMarkup.split('<form')[0].replace(/data-add-task(?:="")?/,`data-add="${esc(d)}"`);}
function dailyHistory(d,current,left){
 if(design==='ledger'){
  const all=tasks.filter(t=>planned(t,d)&&visible(t));
  return `<details class="daily-ledger" ${view==='today'?'open':''}><summary>Commitment ledger <span>${all.length}</span></summary><p>Every task committed to ${place(d)}, including work moved elsewhere.</p>${all.map(t=>`<div class="ledger-entry"><button data-detail="${t.id}">${esc(t.title)}<small>${t.day===d?(t.done?'Completed':'Still planned'):t.day==='backlog'?'Returned to backlog':'Moved to '+place(t.day)}</small></button><span class="ledger-state">${t.day!==d?'Moved':t.done?'Done':'Planned'}</span></div>`).join('')||'<div class="empty">No commitments recorded.</div>'}</details>`;
 }
 if(!left.length)return '';
 if(design==='inline')return `<details class="moved-summary" ${view==='today'?'open':''}><summary>Moved from this day <span>${left.length}</span></summary>${left.map(t=>`<div class="inline-record"><button data-detail="${t.id}">${esc(t.title)}<small>${t.day==='backlog'?'Returned to backlog':'Now planned '+place(t.day)} · Committed ${place(d)}</small></button></div>`).join('')}</details>`;
 return `<div class="history-heading">↳ Previously committed <span>(${left.length})</span></div>${left.map(t=>card(t,true,d)).join('')}`;
}
function column(d){const current=tasks.filter(t=>t.day===d&&visible(t)),left=tasks.filter(t=>planned(t,d)&&t.day!==d&&visible(t)),total=current.reduce((n,t)=>n+t.minutes,0);return `<section class="day-column" data-drop="${d}"><header class="day-heading"><h1>${date(d,{weekday:'long'})}</h1><p>${date(d)}${d===TODAY?' · Today':''}</p><div class="workload"><span style="width:${Math.min(100,total/480*100)}%"></span></div></header><div class="add-row">${sharedAdd(d)}<span class="estimate">${duration(total)}</span></div>${current.map(t=>card(t,false,d)).join('')||'<p class="empty">No tasks planned</p>'}${dailyHistory(d,current,left)}</section>`}
function renderCalendar(){return `<div class="calendar-head"><small>${date(day,{weekday:'short'})}</small><strong>${new Date(day+'T12:00:00').getDate()}</strong></div><div class="calendar-grid">${Array.from({length:12},(_,i)=>`<div class="hour"><span>${(i+6)%12||12} ${i+6<12?'AM':'PM'}</span></div>`).join('')}<div class="calendar-event morning">Morning routine <small style="display:inline">7 – 7:30</small></div><div class="calendar-event demo">Product demo with Jenn<small>10 – 11:30</small></div><div class="calendar-event lunch">Lunch <small style="display:inline">12 – 1</small></div><div class="calendar-event review">Review prototype of new feature<small>1 – 3</small></div><div class="calendar-now"></div></div>`}
function render(){
 if(STUDIES){
  document.title='Tally · '+studyNames[design];
  document.querySelectorAll('[data-design]').forEach(b=>{b.classList.toggle('active',b.dataset.design===design);b.setAttribute('aria-pressed',b.dataset.design===design)});
  $('#study-description').textContent={inline:'History travels with each task.',traces:'A trace stays in the original day.',ledger:'Each day keeps its commitment ledger.'}[design];

 }
document.querySelectorAll('[data-view]').forEach(b=>{b.classList.toggle('selected',b.dataset.view===view);b.setAttribute('aria-pressed',String(b.dataset.view===view))});document.querySelectorAll('[data-panel]').forEach(b=>b.classList.toggle('selected',b.dataset.panel===panel));$('#date-name').textContent=day===TODAY?'Today':place(day);$('#return-today').hidden=day===TODAY;$('#board-toggle span').textContent=view==='board'?'Board':'Daily task list';$('#task-canvas').classList.toggle('today-mode',view==='today');$('#task-canvas').innerHTML=`<div class="days">${(view==='today'?[day]:[day,shift(day,1),shift(day,2),shift(day,3)]).map(column).join('')}</div>`;$('#panel-label').textContent=panel==='calendar'?'': 'Backlog';$('#calendar-button').textContent=panel==='calendar'?'☷ Calendars':'← Calendar';$('#right-content').innerHTML=panel==='calendar'?renderCalendar():`<section class="backlog-panel" data-drop="backlog"><h2>Backlog</h2><p>Drag a task into a day to commit.<br>Previous commitments stay in its history.</p>${tasks.filter(t=>t.day==='backlog'&&visible(t)).map(t=>card(t)).join('')||'<p class="empty">No tasks in the backlog</p>'}</section>`;}
function openDialog(label,title,body,controls='',submit='Save'){ $('#modal-label').textContent=label;$('#task-title').textContent=title;$('#task-body').innerHTML=body;$('#task-controls').innerHTML=controls;$('#submit').textContent=submit;$('.modal-footer').hidden=!controls;$('#task-dialog').showModal()}
function detail(id){const t=tasks.find(t=>t.id===id);mode='detail';openDialog('Task history',t.title,`<p># ${esc(t.channel)} · ${duration(t.minutes)} planned · ${t.done?'Completed':place(t.day)}</p><div class="timeline">${t.events.length?t.events.map(e=>`<div class="event">${e.type==='commit'?'Committed to '+place(e.to):e.type==='move'?place(e.from)+' → '+place(e.to):e.type==='complete'?'Completed on '+place(e.day):'Reopened on '+place(e.day)}${e.at?`<small>${esc(e.at)}</small>`:''}${e.reason?`<p>${esc(e.reason)}</p>`:''}</div>`).join(''):'<p>No commitment yet. This task is in the backlog.</p>'}</div>`)}
function move(id){editing=tasks.find(t=>t.id===id);mode='move';let days=[...new Set([TODAY,shift(TODAY,1),shift(TODAY,2),day,shift(day,1),shift(day,2),...(editing.day==='backlog'?[]:[shift(editing.day,1)])])].sort();openDialog('Schedule task',editing.title,`<p>Earlier commitments will remain in the original day’s record.</p>`,`<label>Move to<select id="destination">${days.map(d=>`<option value="${d}">${date(d,{weekday:'short',month:'short',day:'numeric'})}${d===TODAY?' · Today':''}</option>`).join('')}<option value="backlog">Backlog</option></select></label><label>Note (optional)<input id="reason" placeholder="What changed?" maxlength="180"></label>`,'Save');$('#destination').value=editing.day==='backlog'?day:shift(editing.day,1)}
function add(d){editing={day:d};mode='add';openDialog('Add task',d==='backlog'?'Add to backlog':'Add to '+place(d),'',`<label>Task name<input id="new-name" required maxlength="200" placeholder="What needs to get done?"></label><label>Channel<select id="new-channel"><option>product</option><option>growth</option><option>planning</option></select></label><label>Planned minutes<input id="new-minutes" type="number" min="1" max="480" value="30" required></label>`,'Add task');$('#new-name').focus()}
function changePlan(t,to,reason=''){if(t.day===to)return;t.events.push(t.day==='backlog'?{type:'commit',to,at:'Demo action',reason}:{type:'move',from:t.day,to,at:'Demo action',reason});t.day=to;save();toast('Moved to '+place(to)+'. Earlier commitment kept.')}
function clearMenus(){document.querySelectorAll('.card-menu').forEach(m=>m.remove())}
document.addEventListener('click',e=>{const b=e.target.closest('button, input[data-complete]');if(!b){clearMenus();return}if(!b.dataset.menu)clearMenus();if(b.dataset.design){design=b.dataset.design;const url=new URL(location);url.searchParams.set('design',design);history.replaceState({},'',url);render()}if(b.dataset.view){view=b.dataset.view;render()}if(b.id==='board-toggle'){view=view==='today'?'board':'today';render()}if(b.dataset.panel){panel=b.dataset.panel;$('#workspace').classList.toggle('mobile-right',true);render()}if(b.id==='calendar-button'){panel='calendar';$('#workspace').classList.toggle('mobile-right',false);render()}if(b.id==='collapse')$('#workspace').classList.add('collapsed');if(b.id==='expand')$('#workspace').classList.remove('collapsed');if(b.id==='previous'||b.id==='next'){day=shift(day,b.id==='next'?1:-1);render()}if(b.id==='return-today'){day=TODAY;render()}if(b.id==='date-button'){$('#date-input').value=day;$('#date-dialog').showModal()}if(b.id==='apply-date'){if($('#date-input').value){day=$('#date-input').value;render();$('#date-dialog').close()}}if(b.dataset.detail)detail(Number(b.dataset.detail));if(b.dataset.complete){const t=tasks.find(t=>t.id===Number(b.dataset.complete));t.done=!t.done;t.events.push({type:t.done?'complete':'reopen',day:t.day,at:'Demo action'});save()}if(b.dataset.menu){const existing=b.closest('.task-card').querySelector('.card-menu');clearMenus();if(!existing){b.closest('.task-card').insertAdjacentHTML('beforeend',`<div class="card-menu"><button data-move="${b.dataset.menu}">Move to another day…</button><button data-detail="${b.dataset.menu}">Commitment history</button></div>`)}}if(b.dataset.move)move(Number(b.dataset.move));if(b.dataset.add)add(b.dataset.add);if(b.hasAttribute('data-close'))b.closest('dialog').close();if(b.id==='reset'){tasks=seed();save();toast('Demo restored')}if(b.id==='focus'){const t=tasks.find(t=>t.day===day&&!t.done);if(t)detail(t.id);else toast('No remaining tasks for this day')}if(b.dataset.ritual)openDialog('Ritual',b.dataset.ritual,'<p>This prototype focuses on commitment history. Use Today to work on the day’s tasks, Home to see the board, and the Backlog button above the calendar to bring in work.</p>');if(b.dataset.info)openDialog('Right panel',b.dataset.info,'<p>This panel is a layout reference. Calendar and Backlog are available in this prototype; external integrations are not connected.</p>');if(b.id==='help')openDialog(STUDIES?studyNames[design]:'Prototype 04','Sunsama UI reference','<p>Recreated from Sunsama’s public application screenshot and navigation documentation. Tally’s commitment history is the added feature. Calendar events are illustrative.</p><p>Use H for Home, T for Today, and &lt; to collapse navigation. Click ⋯ on a task to move it or see its history.</p>');if(b.id==='search'){mode='search';openDialog('Search','Find a task','',`<label>Search tasks<input id="query" placeholder="Type a task name"></label><div id="search-results"></div>`,'Close')}});
$('#filter').addEventListener('change',e=>{channel=e.target.value;render()});
document.addEventListener('change',e=>{if(e.target.dataset.subtask){let[id,index]=e.target.dataset.subtask.split(':').map(Number),t=tasks.find(t=>t.id===id);t.checked=(t.checked||[]).filter(i=>i!==index);if(e.target.checked)t.checked.push(index);save()}});
document.addEventListener('input',e=>{if(e.target.id==='query')$('#search-results').innerHTML=tasks.filter(t=>t.title.toLowerCase().includes(e.target.value.toLowerCase())).map(t=>`<p><button data-detail="${t.id}">${esc(t.title)}</button> · ${place(t.day)}</p>`).join('')});
$('#task-form').addEventListener('submit',e=>{e.preventDefault();if(mode==='move')changePlan(editing,$('#destination').value,$('#reason').value.trim());if(mode==='add'){const title=$('#new-name').value.trim();if(!title)return;tasks.push({id:Math.max(...tasks.map(t=>t.id),0)+1,title,channel:$('#new-channel').value,minutes:Number($('#new-minutes').value),day:editing.day,done:false,events:editing.day==='backlog'?[]:[{type:'commit',to:editing.day,at:'Demo action'}]});save();toast('Task added'+(editing.day==='backlog'?'.':'. Commitment recorded.'))}$('#task-dialog').close()});
document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select')||document.querySelector('dialog[open]'))return;if(e.key.toLowerCase()==='h'){view='board';render()}if(e.key.toLowerCase()==='t'){view='today';render()}if(e.key==='<')$('#workspace').classList.toggle('collapsed');if(e.shiftKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){day=shift(day,e.key==='ArrowRight'?1:-1);render()}});
document.addEventListener('dragstart',e=>{const c=e.target.closest('[data-task]');if(!c)return;dragging=Number(c.dataset.task);e.dataTransfer.setData('text/plain',String(dragging));e.dataTransfer.effectAllowed='move'});
document.addEventListener('dragover',e=>{const c=e.target.closest('[data-drop]');if(c&&dragging){e.preventDefault();c.classList.add('drag-over')}});
document.addEventListener('dragleave',e=>{const c=e.target.closest('[data-drop]');if(c&&!c.contains(e.relatedTarget))c.classList.remove('drag-over')});
document.addEventListener('drop',e=>{const c=e.target.closest('[data-drop]');if(c&&dragging){e.preventDefault();changePlan(tasks.find(t=>t.id===dragging),c.dataset.drop)}dragging=null;document.querySelectorAll('.drag-over').forEach(c=>c.classList.remove('drag-over'))});document.addEventListener('dragend',()=>{dragging=null;document.querySelectorAll('.drag-over').forEach(c=>c.classList.remove('drag-over'))});
sharedTaskMarkup=$('#history-task-template').innerHTML.trim();
sharedAddMarkup=$('#history-add-template').innerHTML.trim();
$('.tally-demo-bar > span').textContent='Commitment history · Shared Tally pieces · Persistent demo';
$('.demo-tools label').remove();
$('.demo-tools a').href='../../index.html#history-inline';
$('[data-tally-reset]').id='reset';
for(const [label,property,value] of [['Board','view','board'],['Tasks','view','today'],['Daily planning','ritual','Daily planning'],['Daily shutdown','ritual','Daily shutdown']]){const b=$(`.tally-rail [aria-label="${label}"]`);b.disabled=false;b.dataset[property]=value;if(label==='Tasks'){b.setAttribute('aria-label','Today');b.title='Today';}}
$('.tally-rail [aria-label="Focus"]').disabled=false;
$('.tally-rail [aria-label="Focus"]').id='focus';
$('.tally-rail [aria-label="Calendar"]').dataset.panel='calendar';
$('button[data-tally-theme]').addEventListener('click',e=>{const dark=document.documentElement.dataset.tallyTheme!=='dark';document.documentElement.dataset.tallyTheme=dark?'dark':'light';e.currentTarget.setAttribute('aria-label',`Switch to ${dark?'light':'dark'} theme`)});
$('input[type="search"]').addEventListener('input',e=>{searchQuery=e.target.value;render()});
render();
