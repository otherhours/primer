(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const icon = (name, extra = '') => `<svg class="icon ${extra}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  const typeInfo = {Note:{icon:'note',plural:'Notes',description:'Thoughts worth keeping, with room to grow.'},Book:{icon:'book',plural:'Books',description:'A personal shelf. The ideas you read, and the connections you make.'},Person:{icon:'person',plural:'People',description:'The people behind the ideas, conversations, and work.'},Project:{icon:'project',plural:'Projects',description:'Give your work a home, and keep its context close.'},Place:{icon:'place',plural:'Places',description:'Places that find their way into your thinking.'}};
  const schemas = {
    Note:[['project','Project','Project'],['status','Status',['Developing','Evergreen','Archived']],['book','Related book','Book'],['person','Person','Person']],
    Book:[['author','Author','Person'],['status','Reading status',['To read','Reading','Finished']],['rating','Rating',['Not rated','★','★★','★★★','★★★★','★★★★★']]],
    Person:[['role','Role','text'],['location','Location','Place']],
    Project:[['status','Status',['Active','On hold','Complete']],['lead','Lead','Person']],
    Place:[['kind','Kind',['City','Reading spot','Landscape']],['country','Country','text']]
  };
  const objectLink = (id, title) => `<a class="object-link" data-object="${escape(id)}" href="#object/${escape(id)}" contenteditable="false">${escape(title)}</a>`;
  const defaults = () => [
    {id:'quiet',type:'Note',title:'A quieter workspace',subtitle:'Notes on attention, tools, and making room to think.',cover:true,favorite:true,props:{project:'knowledge',status:'Developing',book:'deep-work',person:'alex'},content:`<h2>Make room for the thought</h2><p>A good workspace should help an idea unfold. Capture needs to be quick, but returning to a note should feel like opening a well-made book.</p><p>The useful part of object-based notes is context. A book, a person, and a project can connect without forcing the same idea into three different folders.</p><p>This connects to ${objectLink('deep-work','Deep Work')} and the conversation with ${objectLink('alex','Alex Morgan')} about protecting attention.</p><blockquote>Keep the structure available. Let the writing lead.</blockquote><h2>What I want to try</h2><ul class="checklist"><li><input type="checkbox" aria-label="Give every note a comfortable reading width" contenteditable="false"><span>Give every note a comfortable reading width</span></li><li><input type="checkbox" aria-label="Keep related objects one click away" contenteditable="false"><span>Keep related objects one click away</span></li></ul>`},
    {id:'unfinished',type:'Note',title:'A place for unfinished ideas',subtitle:'Some ideas need more time. A quick capture keeps them close.',favorite:true,props:{project:'knowledge',status:'Developing',person:'alex'},content:`<h2>Leave something open</h2><p>I want a place where an idea can stay unfinished without getting lost. A title, a few sentences, and a connection are often enough to begin.</p><p>In ${objectLink('quiet','A quieter workspace')}, I wrote about keeping structure available without letting it take over. The same principle applies here.</p><blockquote>A useful note can be a question I have not learned how to answer yet.</blockquote><h2>Questions to return to</h2><ul><li>What makes me come back to a thought?</li><li>When does organizing become a way of avoiding the work?</li></ul>`},
    {id:'reading',type:'Note',title:'Reading as a conversation',subtitle:'Books become more useful when their ideas meet each other.',props:{project:'knowledge',status:'Evergreen',book:'deep-work'},content:`<h2>Read with something in mind</h2><p>I remember a book better when I connect it to a question I already have. Highlighting is a start; writing a response is where the thinking happens.</p><p>${objectLink('deep-work','Deep Work')} connects to ${objectLink('quiet','A quieter workspace')} through the question of attention.</p><h2>A small reading ritual</h2><ul><li>Write the question before opening the book.</li><li>Keep one idea in my own words.</li><li>Connect it to something already in the library.</li></ul>`},
    {id:'weekend',type:'Note',title:'Weekend in the city',subtitle:'A slow weekend. Good coffee, interesting people, and a book.',props:{status:'Developing',person:'maya',project:'field-notes'},content:`<h2>Look a little longer</h2><p>A morning at ${objectLink('reading-cafe','The reading café')}. We talked about how much more you notice when there is nowhere urgent to be.</p><p>${objectLink('maya','Maya Chen')} has been keeping a list of small observations. I want to try the same for ${objectLink('field-notes','Field notes')}.</p><h2>Things I noticed</h2><ul><li>The way light moves across an empty table.</li><li>People tend to choose the same seat.</li><li>A good conversation leaves more questions than it answers.</li></ul>`},
    {id:'returning',type:'Note',title:'Things worth returning to',subtitle:'A short list of ideas, books, and places that stay with me.',props:{status:'Evergreen',project:'knowledge'},content:`<h2>A small shelf of favorites</h2><p>Not everything needs to be new. There is value in returning to a thought and seeing what has changed around it.</p><p>${objectLink('reading','Reading as a conversation')} is one of those thoughts. So is ${objectLink('unfinished','A place for unfinished ideas')}.</p><blockquote>Revisit the question. Notice the difference.</blockquote>`},
    {id:'today',type:'Note',title:'Today, at a slower pace',subtitle:'A little room for what is on your mind.',props:{status:'Developing',project:'knowledge'},content:`<h2>A thought to begin with</h2><p>The most useful thing I can do today is give one important idea my full attention.</p><p>I want to return to ${objectLink('quiet','A quieter workspace')} and make a little progress on ${objectLink('knowledge','Personal knowledge')}.</p><h2>Room for the day</h2><p>What would make today feel well spent?</p>`},
    {id:'deep-work',type:'Book',title:'Deep Work',subtitle:'Cal Newport · Notes on focus in a distracted world.',favorite:true,props:{author:'cal',status:'Reading',rating:'★★★★'},content:`<h2>Why this is on my shelf</h2><p>I am reading this with a practical question in mind: what would it take to make focused work a regular part of my day?</p><p>My reading notes connect to ${objectLink('quiet','A quieter workspace')} and the ${objectLink('knowledge','Personal knowledge')} project.</p><h2>My working takeaway</h2><p>Make room in the calendar before making another promise to focus. A clear boundary is easier to keep than a vague intention.</p><blockquote>Personal reflection: start with one protected hour, then pay attention to what interrupts it.</blockquote><h2>Something to try</h2><ul class="checklist"><li><input type="checkbox" aria-label="Set aside an hour for focused work" contenteditable="false"><span>Set aside an hour for focused work</span></li></ul>`},
    {id:'small-observations',type:'Book',title:'Small Observations',subtitle:'An imaginary book from a personal library.',props:{author:'maya',status:'To read',rating:'Not rated'},content:`<h2>Before reading</h2><p>A place to collect observations about everyday spaces, rituals, and conversations.</p><p>Connected to ${objectLink('field-notes','Field notes')}.</p>`},
    {id:'open-questions',type:'Book',title:'Open Questions',subtitle:'An imaginary book about curiosity and paying attention.',props:{author:'alex',status:'Finished',rating:'★★★★★'},content:`<h2>What stayed with me</h2><p>A well-formed question gives a conversation somewhere to go. I want to keep that in mind when I take notes.</p><h2>Related thought</h2><p>${objectLink('unfinished','A place for unfinished ideas')}.</p>`},
    {id:'alex',type:'Person',title:'Alex Morgan',subtitle:'Writer, researcher, and a good person to think with.',props:{role:'Writer · Researcher',location:'new-york'},content:`<h2>Conversations to keep</h2><p>We have been talking about attention, personal libraries, and why some ideas stay with us.</p><p>The conversation about protecting attention became ${objectLink('quiet','A quieter workspace')}.</p><h2>Next time</h2><ul><li>Ask about the reading project.</li><li>Share ${objectLink('reading','Reading as a conversation')}.</li></ul>`},
    {id:'maya',type:'Person',title:'Maya Chen',subtitle:'Designer and collector of small observations.',props:{role:'Designer',location:'new-york'},content:`<h2>Shared interests</h2><p>Architecture, slow weekends, and noticing what is already here.</p><p>Working together on ${objectLink('field-notes','Field notes')}.</p>`},
    {id:'cal',type:'Person',title:'Cal Newport',subtitle:'Author · Deep Work',props:{role:'Author'},content:`<h2>In my library</h2><p>Author of ${objectLink('deep-work','Deep Work')}. My personal reading notes live on the book object.</p>`},
    {id:'knowledge',type:'Project',title:'Personal knowledge',subtitle:'A useful home for ideas, people, and things worth keeping.',props:{status:'Active',lead:'alex'},content:`<h2>What this is for</h2><p>A library that helps me think. Quick to capture into, comfortable to read, and easy to connect.</p><h2>Working principles</h2><ul><li>Start with the writing.</li><li>Give each thing the properties it needs.</li><li>Let relationships cross object types.</li></ul><p>The design starts with ${objectLink('quiet','A quieter workspace')}.</p>`},
    {id:'field-notes',type:'Project',title:'Field notes',subtitle:'Paying closer attention to everyday places.',props:{status:'Active',lead:'maya'},content:`<h2>A small practice</h2><p>Collect one thing each day that I would otherwise overlook.</p><p>Start with ${objectLink('weekend','Weekend in the city')}.</p>`},
    {id:'new-york',type:'Place',title:'New York',subtitle:'A city with plenty of room for a good walk.',props:{kind:'City',country:'United States'},content:`<h2>Ways to see the city</h2><p>Leave time for an unplanned turn. Take a book. Find a place to sit.</p>`},
    {id:'reading-cafe',type:'Place',title:'The reading café',subtitle:'An imaginary neighborhood spot, best in the morning.',props:{kind:'Reading spot',country:'United States'},content:`<h2>Why I come back</h2><p>Warm light, a quiet table, and nobody in a hurry.</p>`}
  ].map((o,i) => ({...o,updated:Date.now()-i*3600000}));

  const sampleLibrary = new URLSearchParams(location.search).get('sample') === 'large';
  const storageKey = sampleLibrary ? 'commonplace-reading-room-sample-v1' : 'commonplace-reading-room-v1';
  let objects = defaults();
  let prefs = {size:18,width:700,theme:'light',context:true,browser:false,cover:true,view:'cards'};
  let storageFailed = false;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved?.version === 1 && Array.isArray(saved.objects) && saved.objects.length && saved.objects.every(o => o && typeInfo[o.type] && typeof o.id === 'string' && typeof o.title === 'string' && typeof o.content === 'string' && o.props && typeof o.props === 'object')) objects = saved.objects;
    if (saved?.prefs) {
      prefs = {...prefs,...saved.prefs};
      prefs.size = Math.min(22, Math.max(16, Number(prefs.size)||18));
      prefs.width = [620,700,820].includes(Number(prefs.width)) ? Number(prefs.width) : 700;
      prefs.theme = prefs.theme === 'dark' ? 'dark' : 'light';
      prefs.view = prefs.view === 'list' ? 'list' : 'cards';
    }
  } catch { storageFailed = true; }
  // Add new design examples without replacing existing writing or preferences.
  if (!objects.some(o => o.id === 'return-visit')) objects.push(structuredClone(window.CommonplaceSamples.research));
  if (sampleLibrary && !objects.some(o => o.id === 'sample-note-1')) objects.push(...window.CommonplaceSamples.expanded());
  const contentCache = new WeakMap();
  const collectionPageSize = 36;
  let collectionLimit = collectionPageSize, mentionLimit = 6;
  let currentId = 'quiet', collection = null, special = null, focusMode = false, narrowContextOpen = false;
  const isNarrow = () => window.matchMedia('(max-width:1000px)').matches;
  let editing = false, browserQuery = '', collectionQuery = '', collectionStatus = 'All', collectionType = 'All', collectionSort = 'Default';
  let activeRange = null, saveTimer, toastTimer, lastFocused = null, searchMode = 'navigate';
  const dialog = $('#dialog');
  const find = id => objects.find(o => o.id === id);
  const current = () => find(currentId) || objects[0];
  function contentInfo(o) {
    const cached = contentCache.get(o);
    if (cached?.html === o.content) return cached;
    const parsed = new DOMParser().parseFromString(o.content,'text/html');
    const headings = $$('h2,h3',parsed).map(el=>({text:el.textContent,level:el.tagName==='H3'?3:2}));
    const inline = [...new Set($$('[data-object]',parsed).map(el=>el.dataset.object))];
    const first = $$('p',parsed).map(el=>el.textContent.trim()).find(Boolean);
    $$('p,div,h2,h3,li,blockquote,br,td,th,caption,pre,figcaption',parsed).forEach(el=>el.append(parsed.createTextNode(' ')));
    const text = (parsed.body.textContent||'').replace(/\s+/g,' ').trim();
    const info = {html:o.content,text,first,headings,inline,words:text.split(/\s+/).filter(Boolean).length};
    contentCache.set(o,info);return info;
  }
  const propertyRefs = o => schemas[o.type].filter(([, ,kind]) => typeof kind==='string' && typeInfo[kind]).map(([key,label])=>({object:find(o.props[key]),label})).filter(r=>r.object && r.object.id!==o.id);
  const refs = o => [...new Set([...propertyRefs(o).map(r=>r.object.id),...contentInfo(o).inline])].map(find).filter(x=>x&&x.id!==o.id);
  const backlinks = o => objects.filter(x=>x.id!==o.id && refs(x).some(r=>r.id===o.id));
  const plain = html => {
    const doc = new DOMParser().parseFromString(html,'text/html');
    $$('p,div,h2,h3,li,blockquote,br,td,th,caption,pre,figcaption',doc).forEach(el=>el.append(doc.createTextNode(' ')));
    return (doc.body.textContent||'').replace(/\s+/g,' ').trim();
  };
  function sanitize(html) {
    const doc = new DOMParser().parseFromString(html,'text/html');
    const allowed = new Set(['P','DIV','BR','H2','H3','STRONG','B','EM','I','U','UL','OL','LI','BLOCKQUOTE','HR','A','SPAN','INPUT','FIGURE','IMG','FIGCAPTION','TABLE','CAPTION','THEAD','TBODY','TR','TH','TD','PRE','CODE']);
    [...doc.body.querySelectorAll('*')].forEach(el => {
      if (['SCRIPT','STYLE','IFRAME','OBJECT','SVG'].includes(el.tagName)) { el.remove(); return; }
      if (!allowed.has(el.tagName)) { el.replaceWith(...el.childNodes); return; }
      const ref = el.dataset.object;
      const checked = el.hasAttribute('checked');
      const checklist = el.tagName === 'UL' && el.classList.contains('checklist');
      const label = el.getAttribute('aria-label');
      const tableWrap = el.tagName==='DIV' && el.classList.contains('table-wrap');
      const src = el.getAttribute('src'), alt = el.getAttribute('alt'), href = el.getAttribute('href'), scope = el.getAttribute('scope'), width=Number(el.getAttribute('width')),height=Number(el.getAttribute('height'));
      [...el.attributes].forEach(a => el.removeAttribute(a.name));
      if (checklist) el.className = 'checklist';
      if (tableWrap) { el.className='table-wrap';el.setAttribute('role','region');el.setAttribute('aria-label',label||'Scrollable table');el.tabIndex=0; }
      if (el.tagName==='TH' && ['col','row'].includes(scope)) el.setAttribute('scope',scope);
      if (el.tagName==='IMG') {
        if(src==='assets/reading-desk.png' || /^data:image\/(?:png|jpeg|gif|webp);base64,[A-Za-z0-9+/=\s]+$/.test(src||'')){el.setAttribute('src',src);el.setAttribute('alt',alt||'');el.setAttribute('loading','lazy');el.setAttribute('contenteditable','false');if(width>0&&width<=20000)el.setAttribute('width',width);if(height>0&&height<=20000)el.setAttribute('height',height);}
        else el.remove();
      }
      if (el.tagName === 'INPUT') {
        el.type = 'checkbox'; el.contentEditable = 'false';
        el.setAttribute('aria-label',label || 'Complete item');
        if (checked) el.setAttribute('checked','');
      }
      if (el.tagName === 'A') {
        if (ref && find(ref)) {
          el.className = 'object-link'; el.dataset.object = ref;
          el.href = '#object/' + encodeURIComponent(ref); el.contentEditable = 'false';
        } else if (/^https?:\/\//i.test(href||'')) {el.setAttribute('href',href);el.setAttribute('target','_blank');el.setAttribute('rel','noopener noreferrer');}
        else el.replaceWith(...el.childNodes);
      }
    });
    return doc.body.innerHTML;
  }
  objects.forEach(o => { o.content = sanitize(o.content); });
  function persist() {
    try { localStorage.setItem(storageKey,JSON.stringify({version:1,objects,prefs})); storageFailed = false; }
    catch { storageFailed = true; }
    updateSaveState();
  }
  function updateSaveState(pending = false) {
    const message = storageFailed ? 'Storage unavailable · export to keep edits' : pending ? 'Saving on this device…' : 'Saved on this device';
    $$('[data-save-status]').forEach(el => {el.textContent = message;});
  }
  function queueSave() {
    current().updated = Date.now();
    updateSaveState(true); clearTimeout(saveTimer);
    saveTimer = setTimeout(persist,400);
  }
  function toast(message) { $('#toast').textContent = message; $('#toast').classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('show'),2600); }
  function applyPrefs() {
    if(prefs.browser) prefs.context=false;
    document.documentElement.dataset.primerTheme = prefs.theme;
    document.documentElement.style.setProperty('--reading-size',prefs.size+'px');
    document.documentElement.style.setProperty('--reading-width',prefs.width+'px');
    document.body.classList.toggle('focus-mode',focusMode);
    document.body.classList.toggle('browser-open',prefs.browser && !collection);
    document.body.classList.toggle('context-requested',isNarrow() && narrowContextOpen);
  }
  function route() {
    closePreview(false);
    if(!collection&&$('#reading-scroll'))pagePositions.set(currentId,$('#reading-scroll').scrollTop);
    const parts = location.hash.slice(1).split('/').map(x => {try{return decodeURIComponent(x)}catch{return ''}});
    collection = null; special = null; editing = false; collectionQuery=''; collectionStatus='All'; collectionType='All'; collectionSort='Default'; collectionLimit=collectionPageSize;mentionLimit=6;activeRange=null;
    if (parts[0] === 'type' && typeInfo[parts[1]]) collection = parts[1];
    else if (parts[0] === 'favorites') {collection = 'Note';special='favorites';}
    else if (parts[0] === 'object' && find(parts[1])) currentId = parts[1];
    else currentId = 'quiet';
    render();
    if(!collection&&pagePositions.has(currentId)){const scroller=$('#reading-scroll');scroller.style.scrollBehavior='auto';scroller.scrollTop=pagePositions.get(currentId);scroller.style.scrollBehavior='';}
  }
  function navigate(hash, keepBrowser = false) {
    if(isNarrow()){narrowContextOpen=false;if(!keepBrowser)prefs.browser=false;}
    clearTimeout(saveTimer); persist(); closeDialog();
    if (location.hash === '#'+hash) {route();return;}
    location.hash = hash;
  }
  const initials = o => o.title.split(/\s+/).map(s=>s[0]).slice(0,2).join('');
  const connected = o => [...new Map([...refs(o),...backlinks(o)].map(x=>[x.id,x])).values()];
  const plural = (count,one,many=one+'s') => count+' '+(count===1?one:many);
  function excerpt(o, length=180) {
    const info=contentInfo(o),text=info.first||info.text||o.subtitle||'An open page. A thought waiting to happen.';
    return text.length>length?text.slice(0,length).replace(/\s+\S*$/,'')+'…':text;
  }
  function dateLabel(o) {
    const date=new Date(o.updated||Date.now()),today=new Date();
    return date.toDateString()===today.toDateString()?'Today':date.toLocaleDateString('en-US',{month:'short',day:'numeric'});
  }
  function bookCover(o) {
    const variant=[...o.id].reduce((n,c)=>n+c.charCodeAt(0),0)%3;
    const longest=Math.max(...o.title.split(/\s+/).map(word=>word.length),4);
    return `<span class="book-cover cover-${variant}" style="--longest-word:${longest}" aria-hidden="true"><span class="cover-edition">THE PERSONAL LIBRARY</span><span class="cover-book-title">${escape(o.title)}</span><span class="cover-rule"></span><span class="cover-author">${escape(find(o.props.author)?.title||'Reading notes')}</span><span class="cover-mark">c.</span></span>`;
  }
  function objectSymbol(o) {
    if(o.type==='Person')return `<span class="person-initial" aria-hidden="true">${escape(initials(o))}</span>`;
    if(o.type==='Book')return bookCover(o);
    return `<span class="object-symbol">${icon(typeInfo[o.type].icon)}</span>`;
  }
  function favoriteButton(o) {
    return `<button class="icon-button favorite-button ${o.favorite?'is-favorite':''}" data-favorite="${escape(o.id)}" aria-label="${o.favorite?'Remove':'Add'} ${escape(o.title)} ${o.favorite?'from':'to'} favorites" aria-pressed="${Boolean(o.favorite)}" title="${o.favorite?'Remove from':'Add to'} favorites">${icon('star')}</button>`;
  }
  function miniObject(o) {
    return `<button class="mini-object" data-route="object/${escape(o.id)}">${icon(typeInfo[o.type].icon)}<span>${escape(o.title)}<small>${escape(o.type)}</small></span>${icon('right')}</button>`;
  }
  function navButton(type) {
    const info=typeInfo[type],active=collection===type&&!special||!collection&&current().type===type;
    return `<button class="nav-button ${active?'active':''}" data-route="type/${type}" ${active?'aria-current="page"':''}>${icon(info.icon)}<span>${info.plural}</span><small>${objects.filter(o=>o.type===type).length}</small></button>`;
  }
  function sidebar() {
    return `<aside class="sidebar" aria-label="Workspace navigation"><button class="brand" data-route="favorites" aria-label="Commonplace favorites">${icon('leaf','brand-mark')}<span>Commonplace</span></button><div class="workspace-name">${sampleLibrary?'Sample library · '+objects.length+' objects':'Your personal library'}</div>
      <button class="sidebar-search" data-action="search">${icon('search')}<span>Find a thought</span><kbd>⌘ K</kbd></button><button class="new-object primary" data-action="new">${icon('plus')}<span>New object</span></button>
      <nav class="nav-group" aria-label="Quick access"><button class="nav-button ${!collection&&currentId==='today'?'active':''}" data-route="object/today">${icon('calendar')}<span>Today</span></button><button class="nav-button ${special?'active':''}" data-route="favorites" ${special?'aria-current="page"':''}>${icon('star')}<span>Favorites</span><small>${objects.filter(o=>o.favorite).length}</small></button></nav>
      <div class="nav-label eyebrow">Your objects</div><nav class="nav-group" aria-label="Object types">${Object.keys(typeInfo).map(navButton).join('')}</nav>
      <div class="pinned"><div class="nav-label eyebrow">Open threads</div>${['return-visit','quiet','unfinished'].map(find).filter(Boolean).map(o=>`<button class="nav-button thread-button" data-route="object/${escape(o.id)}">${icon('note')}<span>${escape(o.title)}</span></button>`).join('')}</div>
      <footer class="sidebar-footer"><div class="avatar">Me</div><div class="account">My space<small>${sampleLibrary?'<button class="leave-sample" data-action="leave-sample">Back to my space</button>':'A little room to think'}</small></div><button class="icon-button" data-action="theme" aria-label="Switch to ${prefs.theme==='light'?'dark':'light'} theme" title="Switch theme">${icon(prefs.theme==='light'?'moon':'sun')}</button></footer></aside>`;
  }
  function topbar() {
    const o=current(),contextVisible=isNarrow()?narrowContextOpen:prefs.context;
    const name=special?'Favorites':typeInfo[collection||o.type].plural;
    return `<header class="topbar"><button class="icon-button mobile-nav-toggle" data-action="navigation" aria-label="Open navigation" title="Open navigation">${icon('panel')}</button>
      <div class="breadcrumbs"><span class="breadcrumb-root">Library</span><span class="slash">/</span><button data-route="${special?'favorites':'type/'+(collection||o.type)}">${escape(name)}</button>${!collection?`<span class="slash object-crumb">/</span><span class="current">${escape(o.title)}</span>`:''}</div>
      ${!collection?`<span class="save-top">${icon('check')}<span data-save-status></span></span>`:''}<button class="icon-button top-search" data-action="search" aria-label="Search library" title="Search library">${icon('search')}</button>
      <button class="control type-size" data-action="appearance" aria-label="Reading appearance" title="Reading appearance">Aa</button>
      ${!collection?`<button class="control focus-control" data-action="focus" aria-pressed="${focusMode}" title="Focus mode">${icon('focus')}<span class="control-label">${focusMode?'Leave focus':'Focus'}</span></button><span class="topbar-rule"></span><button class="icon-button browser-toggle" data-action="browser" aria-label="${prefs.browser?'Hide':'Show'} object browser" aria-pressed="${prefs.browser}" title="Object browser">${icon('panel')}</button><button class="icon-button context-toggle" data-action="context" aria-label="${contextVisible?'Hide':'Show'} context panel" aria-pressed="${contextVisible}" title="Page guide">${icon('context')}</button><button class="icon-button export-control" data-action="export" aria-label="Export current object" title="Export as HTML">${icon('download')}</button>`:`<span class="topbar-note">A home for your thinking</span>`}</header>`;
  }
  function browserItems() {
    const matches=objects.filter(o=>o.type===current().type&&(o.title+' '+o.subtitle).toLowerCase().includes(browserQuery.toLowerCase())).sort((a,b)=>(b.updated||0)-(a.updated||0));
    return matches.map(o=>`<button class="note-preview ${o.id===currentId?'active':''}" data-route="object/${escape(o.id)}"><span class="preview-date">${escape(o.type)} · ${dateLabel(o)}</span><strong>${escape(o.title)}</strong><p>${escape(excerpt(o,95))}</p></button>`).join('')||'<div class="empty-state">Nothing here yet.<br>Try a different word.</div>';
  }
  function browser() {return `<aside class="browser-panel" aria-label="Object browser"><div class="browser-heading-row"><h2>${typeInfo[current().type].plural}</h2><button class="icon-button" data-action="browser" aria-label="Close object browser">${icon('close')}</button></div><input class="browser-search" id="browser-query" type="search" placeholder="Find a ${current().type.toLowerCase()}…" aria-label="Filter object browser" value="${escape(browserQuery)}"><div class="browser-tab">Recently edited</div><div id="browser-items">${browserItems()}</div></aside>`;}
  function meta(o) {
    return schemas[o.type].slice(0,2).map(([key,label,kind])=>{
      const reference=typeof kind==='string'&&typeInfo[kind],target=reference?find(o.props[key]):null;
      return `<div class="meta-item"><span>${escape(label)}</span><button ${target?`data-route="object/${escape(target.id)}"`:'data-action="properties"'} class="${key==='status'?'status-pill':''}">${reference?icon(typeInfo[kind].icon):''}${escape(target?.title||o.props[key]||'Add '+label.toLowerCase())}</button></div>`;
    }).join('')+`<button class="more-properties" data-action="properties" aria-label="Edit all ${o.type.toLowerCase()} properties">Properties ${icon('right')}</button>`;
  }
  function toolbar() {return `<div class="editor-toolbar" role="toolbar" aria-label="Text formatting"><button data-action="insert" aria-label="Insert a block">${icon('plus')}</button><span class="toolbar-separator"></span><button data-format="bold" aria-label="Bold"><b>B</b></button><button data-format="italic" aria-label="Italic"><i>I</i></button><button data-format="formatBlock" data-value="h2" aria-label="Heading">H₂</button><button data-format="insertUnorderedList" aria-label="Bullet list">${icon('list')}</button><button data-format="formatBlock" data-value="blockquote" aria-label="Quote">${icon('quote')}</button><span class="toolbar-separator"></span><button data-action="link" aria-label="Insert object link">${icon('link')}</button><span class="toolbar-caption">Writing</span></div>`;}
  function identity(o) {
    return `<div class="object-title-block"><div class="type-badge">${icon(typeInfo[o.type].icon)}${escape(o.type)}<span class="type-badge-line"></span></div><div class="title-row"><h1 class="document-title" id="object-title" contenteditable="true" role="textbox" aria-label="Object title" spellcheck="false">${escape(o.title)}</h1>${favoriteButton(o)}</div><p class="document-subtitle" id="object-subtitle" contenteditable="true" role="textbox" aria-label="Object description">${escape(o.subtitle||'')}</p></div>`;
  }
  function mentionContext(source,target) {
    const parsed=new DOMParser().parseFromString(source.content,'text/html');
    const anchor=$$('[data-object]',parsed).find(a=>a.dataset.object===target.id);
    if(anchor){const block=anchor.closest('p,li,blockquote')||anchor.parentElement;return {label:'Mentioned in the writing',text:block.textContent.trim()};}
    const relation=propertyRefs(source).find(r=>r.object.id===target.id);
    return {label:relation?relation.label+' → '+target.title:'Linked object',text:excerpt(source,180)};
  }
  function relatedContent(o) {
    // Project notes and the person's featured thread already have a home above the writing.
    let mentions=backlinks(o);
    if(o.type==='Project')mentions=mentions.filter(x=>x.type!=='Note');
    if(o.type==='Person'){const featured=connected(o).find(x=>x.type==='Note');mentions=mentions.filter(x=>x.id!==featured?.id);}
    return `<div class="section-heading"><div><span class="eyebrow">Where this idea travels</span><h2>Mentioned in <span class="mention-count">${mentions.length}</span></h2></div></div><div class="mention-list">${mentions.slice(0,mentionLimit).map(source=>{const context=mentionContext(source,o);return `<button class="mention-card" data-route="object/${escape(source.id)}"><span class="mention-source">${icon(typeInfo[source.type].icon)}<strong>${escape(source.title)}</strong>${icon('right')}</span><p>${escape(context.text.slice(0,235))}${context.text.length>235?'…':''}</p><small>${escape(context.label)}</small></button>`;}).join('')||'<p class="context-empty">When another object refers to this one, the mention appears here with its context.</p>'}</div>${mentions.length>mentionLimit?`<button class="load-mentions quiet-action" data-action="more-mentions">Show ${Math.min(12,mentions.length-mentionLimit)} more mentions ${icon('right')}</button>`:''}`;
  }
  function typeIntroduction(o) {
    const connectedObjects=connected(o),notes=connectedObjects.filter(x=>x.type==='Note'),books=connectedObjects.filter(x=>x.type==='Book');
    if(o.type==='Book') {
      const author=find(o.props.author);
      return `<header class="book-identity"><div class="book-stage">${bookCover(o)}</div><div>${identity(o)}<div class="book-properties"><button class="author-link" ${author?`data-route="object/${escape(author.id)}"`:'data-action="properties"'}>${author?`<span class="tiny-avatar">${escape(initials(author))}</span>`:icon('person')}${escape(author?.title||'Add an author')}${icon('right')}</button><button class="status-pill" data-action="properties">${escape(o.props.status||'To read')}</button><button class="rating" data-action="properties" aria-label="Edit rating">${escape(o.props.rating==='Not rated'?'Rate this book':o.props.rating||'Rate this book')}</button></div></div></header><div class="reading-bridge">${icon('link')}<span>${plural(notes.length,'note')} connected to this book</span>${notes.length?`<button data-action="mentions">Read the mentions ${icon('right')}</button>`:'<button data-action="link">Connect a thought</button>'}</div>`;
    }
    if(o.type==='Person') {
      const location=find(o.props.location);
      return `<header class="person-identity"><div class="portrait">${escape(initials(o))}<span class="portrait-mark">${icon('person')}</span></div>${identity(o)}</header><div class="profile-facts"><button data-action="properties">${icon('person')}${escape(o.props.role||'Add a role')}</button>${location?`<button data-route="object/${escape(location.id)}">${icon('place')}${escape(location.title)}</button>`:''}<span>${plural(notes.length,'linked note')}${books.length?' · '+plural(books.length,'book'):''}</span></div>${notes.length?`<section class="profile-thread"><span class="eyebrow">A shared thread</span><button data-route="object/${escape(notes[0].id)}"><strong>${escape(notes[0].title)}</strong><p>${escape(excerpt(notes[0],135))}</p><span>Open note ${icon('right')}</span></button></section>`:''}`;
    }
    if(o.type==='Project') {
      const lead=find(o.props.lead);
      const noteRow=n=>`<button data-route="object/${escape(n.id)}">${icon('note')}<span><strong>${escape(n.title)}</strong><small>${escape(excerpt(n,90))}</small></span>${icon('right')}</button>`;
      return `<header class="project-identity"><div class="project-kicker">${icon('project')}<span>A place for the work to unfold</span></div>${identity(o)}<div class="project-facts"><button class="status-pill" data-action="properties">${escape(o.props.status||'Active')}</button>${lead?`<button class="author-link" data-route="object/${escape(lead.id)}"><span class="tiny-avatar">${escape(initials(lead))}</span>${escape(lead.title)}</button>`:''}<span>${plural(connectedObjects.length,'connected object')}</span></div></header>${notes.length?`<section class="project-material"><div class="section-heading"><span class="eyebrow">On the desk</span><span class="material-count">${plural(notes.length,'note')}</span></div><div class="project-note-list">${notes.slice(0,2).map(noteRow).join('')}${notes.length>2?`<details class="more-material"><summary>${plural(notes.length-2,'more connected note')}</summary>${notes.slice(2).map(noteRow).join('')}</details>`:''}</div></section>`:''}`;
    }
    return `<header class="note-identity">${identity(o)}<div class="meta-row">${meta(o)}</div>${o.cover&&prefs.cover?'<div class="cover"><img src="assets/reading-desk.png" alt="Afternoon light across an open notebook and a quiet reading desk"><span class="cover-caption">A little space to think</span></div>':''}</header>`;
  }
  function documentView(o) {
    const label={Note:'The thought',Book:'Reading notes',Person:'Notes & conversations',Project:'Purpose & working notes',Place:'Field notes'}[o.type];
    return `<main class="reading-scroll" id="reading-scroll"><article class="document document-${o.type.toLowerCase()}" aria-label="${escape(o.title)}" data-reading-object="${escape(o.id)}">${typeIntroduction(o)}
      <section class="writing-body"><div class="writing-controls"><div class="writing-header"><span class="eyebrow editor-caption">${label}</span><button class="write-button" data-action="write">${icon('note')}Write</button></div>${toolbar()}</div><div class="editor" id="editor" contenteditable="true" role="textbox" aria-multiline="true" aria-label="${escape(o.title)} content" spellcheck="true">${sanitize(o.content)}</div></section>
      <div class="editor-footer">${icon('check')}<span data-save-status></span><span class="word-count" id="word-count">${wordCount(o)} words · ${Math.max(1,Math.ceil(wordCount(o)/220))} min read</span></div>
      <section class="document-end" aria-label="Incoming mentions">${relatedContent(o)}</section></article></main>`;
  }
  function wordCount(o) {return contentInfo(o).words;}
  function contextContent(o) {
    const info=contentInfo(o),parsed=new DOMParser().parseFromString(o.content,'text/html');
    const blocks=$$('figure,table,pre',parsed).map((el,i)=>({index:i,kind:el.tagName==='FIGURE'?'Figure':el.tagName==='TABLE'?'Table':'Code',title:$('figcaption,caption',el)?.textContent||'Implementation sketch'}));
    return `<div class="context-heading"><span>Page guide</span><button class="icon-button" data-action="context" aria-label="Close context panel">${icon('close')}</button></div>
      <section class="context-section"><div class="eyebrow">On this page</div><nav aria-label="Page outline">${info.headings.map((h,i)=>`<button class="outline-link ${h.level===3?'outline-nested':''}" data-heading="${i}">${escape(h.text)}</button>`).join('')||'<p class="context-empty">Add headings to give a longer thought a little structure.</p>'}</nav></section>
      ${blocks.length?`<section class="context-section"><div class="eyebrow">In the material</div>${blocks.map(b=>`<button class="material-jump" data-material="${b.index}"><span>${b.kind}</span><strong>${escape(b.title)}</strong></button>`).join('')}</section>`:''}
      <div class="reading-progress"><div><span id="reading-position">Beginning of the page</span><span>${Math.max(1,Math.ceil(info.words/220))} min read</span></div><progress id="reading-progress" max="100" value="0" aria-label="Reading progress"></progress><p>Properties describe the object above.<br>Incoming mentions follow the writing.</p></div>`;
  }
  function bindPageGuide() {
    const scroller=$('#reading-scroll'),editor=$('#editor');if(!scroller||!editor)return;
    const headings=$$('h2,h3',editor),links=$$('[data-heading]');
    const update=()=>{
      const edge=scroller.getBoundingClientRect().top+110;
      let active=0;headings.forEach((h,i)=>{if(h.getBoundingClientRect().top<=edge)active=i;});
      links.forEach((link,i)=>{link.classList.toggle('active',i===active);if(i===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
      const max=scroller.scrollHeight-scroller.clientHeight,percent=max>0?Math.round(scroller.scrollTop/max*100):100;
      if($('#reading-progress'))$('#reading-progress').value=percent;
      if($('#reading-position'))$('#reading-position').textContent=percent<3?'Beginning of the page':percent>96?'End of the page':percent+'% through the page';
    };
    scroller.onscroll=update;update();
  }
  function jumpToMaterial(element) {
    if(!element)return;
    if(isNarrow()){narrowContextOpen=false;applyPrefs();const button=$('.context-toggle');button?.setAttribute('aria-pressed','false');button?.setAttribute('aria-label','Show context panel');}
    element.scrollIntoView({behavior:'smooth',block:'start'});
  }
  function renderContext() {
    if($('.context-panel'))$('.context-panel').innerHTML=contextContent(current());
    if($('.document-end'))$('.document-end').innerHTML=relatedContent(current());
    bindPageGuide();
  }
  function art(o) {return objectSymbol(o);}
  function baseCollection() {return objects.filter(o=>special?o.favorite:o.type===collection);}
  function collectionItems() {
    const items=baseCollection().filter(o=>(o.title+' '+(o.subtitle||'')+' '+contentInfo(o).text).toLowerCase().includes(collectionQuery.toLowerCase())&&(collectionStatus==='All'||o.props.status===collectionStatus)&&(collectionType==='All'||o.type===collectionType));
    if(collectionSort==='Title')items.sort((a,b)=>a.title.localeCompare(b.title));
    if(collectionSort==='Recent')items.sort((a,b)=>(b.updated||0)-(a.updated||0));
    return items;
  }
  function card(o,index,featured=false) {
    const relation=refs(o),note=relation.find(x=>x.type==='Project')||relation[0],quote=$('blockquote',new DOMParser().parseFromString(o.content,'text/html'))?.textContent;
    const route=`data-route="object/${escape(o.id)}" aria-label="Open ${o.type.toLowerCase()}: ${escape(o.title)}"`;
    if(prefs.view==='list')return `<button class="object-list-row" ${route}><span class="list-symbol">${icon(typeInfo[o.type].icon)}</span><span class="list-copy"><strong>${escape(o.title)}</strong><small>${escape(o.type==='Book'?find(o.props.author)?.title||o.subtitle:o.subtitle||excerpt(o,80))}</small></span><span class="list-kind">${escape(special?o.type:find(o.props.project)?.title||find(o.props.location)?.title||o.type)}</span><span class="list-status">${escape(o.props.status||o.props.role||o.props.kind||'')}</span><span class="list-date">${dateLabel(o)}</span>${icon('right')}</button>`;
    if(o.type==='Book')return `<article class="library-card book-card"><button class="card-main" ${route}><span class="shelf-stage">${bookCover(o)}</span><span class="shelf-copy"><span class="card-eyebrow">${icon('book')}Book</span><strong class="card-title">${escape(o.title)}</strong><span class="card-author">${escape(find(o.props.author)?.title||'Add an author')}</span><span class="book-card-note">${escape(excerpt(o,115))}</span><span class="card-bottom"><span class="status-pill">${escape(o.props.status||'To read')}</span><span>${escape(o.props.rating==='Not rated'?'':o.props.rating||'')}</span></span></span></button>${favoriteButton(o)}</article>`;
    if(o.type==='Person')return `<article class="library-card person-card"><button class="card-main" ${route}><span class="person-card-top">${objectSymbol(o)}<span class="card-eyebrow">Person</span></span><strong class="card-title">${escape(o.title)}</strong><span class="card-author">${escape(o.props.role||o.subtitle||'A person in your library')}</span><span class="person-card-place">${icon('place')}${escape(find(o.props.location)?.title||'Location not added')}</span><span class="card-bottom"><span>${plural(connected(o).length,'connection')}</span>${icon('right')}</span></button>${favoriteButton(o)}</article>`;
    if(o.type==='Project')return `<article class="library-card project-card"><button class="card-main" ${route}><span class="card-eyebrow">${icon('project')}Project <span class="status-pill">${escape(o.props.status||'Active')}</span></span><strong class="card-title">${escape(o.title)}</strong><span class="card-excerpt">${escape(o.subtitle||excerpt(o,150))}</span><span class="project-card-threads">${connected(o).filter(x=>x.type==='Note').slice(0,2).map(n=>`<span>${icon('note')}${escape(n.title)}</span>`).join('')}</span><span class="card-bottom">${find(o.props.lead)?`<span class="owner"><span class="tiny-avatar">${escape(initials(find(o.props.lead)))}</span>${escape(find(o.props.lead).title)}</span>`:'<span>Keep the work connected</span>'}<span>${plural(connected(o).length,'object')}</span></span></button>${favoriteButton(o)}</article>`;
    return `<article class="library-card note-card ${featured?'featured-note':''}"><button class="card-main" ${route}><span class="card-eyebrow">${icon(typeInfo[o.type].icon)}${escape(o.type)}<span class="card-date">${dateLabel(o)}</span></span><strong class="card-title">${escape(o.title)}</strong><span class="card-excerpt">${escape(excerpt(o,featured?220:165))}</span>${quote?`<span class="card-quote">${escape(quote.length>140?quote.slice(0,137)+'…':quote)}</span>`:''}<span class="card-bottom">${note?`<span class="card-relation">${icon(typeInfo[note.type].icon)}${escape(note.title)}</span>`:`<span>${plural(wordCount(o),'word')}</span>`}<span>Read ${icon('right')}</span></span></button>${favoriteButton(o)}</article>`;
  }
  function cards() {
    const items=collectionItems();
    if(!items.length)return `<div class="empty-state">${icon('search')}<h3>${collectionQuery?'No matching thoughts':'A little room for something new'}</h3><p>${collectionQuery?'Try a different word, or clear the filters.':special?'Use the star on an object to keep it close.':'Create your first '+collection.toLowerCase()+' and let the connections grow.'}</p><button class="outline" data-action="clear-collection">${collectionQuery||collectionType!=='All'||collectionStatus!=='All'?'Clear filters':'Show all objects'}</button></div>`;
    return items.slice(0,collectionLimit).map((o,i)=>card(o,i,special&&collectionType==='All'&&!collectionQuery&&i===0&&o.type==='Note')).join('');
  }
  function updateCollection() {
    const grid=$('#object-grid');if(!grid)return;
    grid.className=`object-grid collection-${special?'favorites':collection.toLowerCase()} view-${prefs.view}`;
    grid.innerHTML=cards();
    $('.collection-list-header').hidden=prefs.view!=='list';
    $('#collection-count').textContent=plural(collectionItems().length,'object');
    $('#collection-pagination').innerHTML=collectionPagination();
    $$('[data-collection-type]').forEach(b=>{const selected=b.dataset.collectionType===collectionType;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));});
    $$('[data-collection-view]').forEach(b=>{const selected=b.dataset.collectionView===prefs.view;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));});
  }
  function collectionPagination() {
    const count=collectionItems().length;
    return count>collectionLimit?`<span>Showing ${Math.min(collectionLimit,count)} of ${count}</span><button class="outline" data-action="more-objects">Show ${Math.min(collectionPageSize,count-collectionLimit)} more ${icon('plus')}</button>`:'';
  }
  function collectionView() {
    const info=typeInfo[collection],statuses=schemas[collection].find(([key])=>key==='status')?.[2];
    const count=baseCollection().length,types=Object.keys(typeInfo).filter(type=>baseCollection().some(o=>o.type===type));
    const intro=special?'The thoughts, people, and pages you want to return to.':info.description;
    return `<main class="reading-scroll"><section class="collection"><header class="collection-header"><div><div class="collection-kicker"><span></span>${special?'A few things worth keeping close':'Your personal library'}</div><h1>${special?'Favorites':info.plural}<span class="collection-total">${count}</span></h1><p class="intro">${intro}</p></div><button class="primary" data-action="new">${icon('plus')}New ${special?'object':collection.toLowerCase()}</button></header>
      <div class="collection-navigation"><div class="collection-tabs" role="group" aria-label="Filter object type">${special?[['All','Everything'],...types.map(t=>[t,typeInfo[t].plural])].map(([value,label])=>`<button data-collection-type="${value}" class="${collectionType===value?'selected':''}" aria-pressed="${collectionType===value}">${label}${value!=='All'?`<span>${baseCollection().filter(o=>o.type===value).length}</span>`:''}</button>`).join(''):`<span class="collection-label">${collection==='Book'?'On your shelf':collection==='Person'?'People in your world':collection==='Project'?'Work with a little context':collection==='Place'?'Somewhere worth remembering':'A growing collection of thoughts'}</span>`}</div><div class="view-switch" role="group" aria-label="Collection layout"><button data-collection-view="cards" class="${prefs.view==='cards'?'selected':''}" aria-pressed="${prefs.view==='cards'}" aria-label="Card view" title="Card view">${icon('grid')}</button><button data-collection-view="list" class="${prefs.view==='list'?'selected':''}" aria-pressed="${prefs.view==='list'}" aria-label="List view" title="List view">${icon('list')}</button></div></div>
      <div class="collection-toolbar"><label class="collection-search">${icon('search')}<input id="collection-query" type="search" placeholder="Find a thought…" aria-label="Search collection" value="${escape(collectionQuery)}"></label><div class="collection-filters">${Array.isArray(statuses)&&!special?`<select id="collection-status" aria-label="Filter by status"><option value="All">All statuses</option>${statuses.map(s=>`<option>${escape(s)}</option>`).join('')}</select>`:''}<select id="collection-sort" aria-label="Sort objects"><option value="Default">Original</option><option value="Recent">Recent</option><option value="Title">Title</option></select></div></div>
      <div class="collection-list-header" ${prefs.view==='list'?'':'hidden'}><span>Object</span><span>Context</span><span>Status</span><span>Edited</span></div><div class="object-grid collection-${special?'favorites':collection.toLowerCase()} view-${prefs.view}" id="object-grid">${cards()}</div><div class="collection-pagination" id="collection-pagination">${collectionPagination()}</div><footer class="collection-footer"><span id="collection-count">${plural(collectionItems().length,'object')}</span><span>${icon('link')}Ideas can belong in more than one place.</span></footer></section></main>`;
  }
  function render() {
    closePreview(false);
    const retainedScroll=$('.document')?.dataset.readingObject===currentId&&!collection?$('#reading-scroll').scrollTop:null;
    applyPrefs();
    $('#app').innerHTML=`<div class="shell">${sidebar()}<div class="workspace">${topbar()}<div class="content-layout">${!collection&&prefs.browser?browser():''}${collection?collectionView():documentView(current())}${!collection&&prefs.context?`<aside class="context-panel" aria-label="Object context">${contextContent(current())}</aside>`:''}</div></div></div>`;
    document.title=(collection?special?'Favorites':typeInfo[collection].plural:current().title)+' · Commonplace';
    updateSaveState();bindEditor();bindPageGuide();
    $$('.document a[data-object],.document [data-route^="object/"]').forEach(el=>{el.setAttribute('aria-haspopup','dialog');el.title='Preview '+(find(el.dataset.object||el.dataset.route.slice(7))?.title||'connected object');});
    if($('#collection-sort'))$('#collection-sort').value=collectionSort;
    if($('#collection-status'))$('#collection-status').value=collectionStatus;
    if(retainedScroll!==null){const scroller=$('#reading-scroll');scroller.style.scrollBehavior='auto';scroller.scrollTop=retainedScroll;scroller.style.scrollBehavior='';}
    $$('.cover img').forEach(img=>{img.addEventListener('error',()=>img.closest('.cover').hidden=true);});
  }
  function rememberRange() {
    const selection=window.getSelection();
    if(selection.rangeCount&&$('#editor')?.contains(selection.anchorNode)){
      activeRange=selection.getRangeAt(0).cloneRange();
      if(previewSession&&document.activeElement===$('#editor')){previewSession.range=activeRange.cloneRange();previewSession.focus=$('#editor');}
    }
  }
  function restoreRange() {
    const editor=$('#editor');if(!editor)return false;
    editor.focus();const selection=window.getSelection();selection.removeAllRanges();
    if(activeRange&&editor.contains(activeRange.commonAncestorContainer))selection.addRange(activeRange);
    else {const range=document.createRange();range.selectNodeContents(editor);range.collapse(false);selection.addRange(range);}
    return true;
  }
  function syncEditor() {const el=$('#editor');if(!el)return;current().content=sanitize(el.innerHTML);queueSave();const words=wordCount(current());$('#word-count').textContent=words+' words · '+Math.max(1,Math.ceil(words/220))+' min read';}
  function bindEditor() {
    const editor=$('#editor');
    if(editor){
      editor.addEventListener('focus',()=>{editing=true;});
      editor.addEventListener('input',syncEditor);
      editor.addEventListener('paste',event=>{event.preventDefault();document.execCommand('insertText',false,event.clipboardData.getData('text/plain'));syncEditor();});
      editor.addEventListener('keydown',event=>{
        const selection=window.getSelection(),anchor=selection?.anchorNode;
        const code=(anchor?.nodeType===1?anchor:anchor?.parentElement)?.closest('pre');
        if(code){
          if(event.key==='Tab'){event.preventDefault();document.execCommand('insertText',false,'  ');syncEditor();}
          if(event.key==='Enter'){
            event.preventDefault();
            if(event.metaKey||event.ctrlKey){
              const after=document.createElement('p');after.innerHTML='<br>';code.after(after);
              const range=document.createRange();range.selectNodeContents(after);range.collapse(true);selection.removeAllRanges();selection.addRange(range);
            }else document.execCommand('insertText',false,'\n');
            syncEditor();
          }
          return;
        }
        if((event.key==='/'||event.key==='@')&&!event.ctrlKey&&!event.metaKey){
          const selection=window.getSelection();const before=selection.anchorNode?.nodeType===3?selection.anchorNode.textContent.slice(0,selection.anchorOffset):'';
          if(!before.trim()||event.key==='@'){event.preventDefault();rememberRange();event.key==='@'?showSearch('link'):showInsert();}
        }
      });
      editor.addEventListener('blur',()=>{rememberRange();persist();});
    }
    ['object-title','object-subtitle'].forEach(id=>{
      const el=$('#'+id);if(!el)return;
      el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();el.blur();}});
      el.addEventListener('paste',e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain').replace(/\n/g,' '));});
      el.addEventListener('input',()=>{current()[id==='object-title'?'title':'subtitle']=el.textContent;queueSave();});
      el.addEventListener('blur',()=>{if(id==='object-title'&&!el.textContent.trim()){current().title='Untitled '+current().type.toLowerCase();el.textContent=current().title;}persist();});
    });
  }
  function openDialog(title,body,options={}) {
    closePreview(false);
    lastFocused=document.activeElement;
    dialog.innerHTML=`<div class="dialog-header"><h2 id="dialog-title">${escape(title)}</h2><button class="icon-button" data-action="close" aria-label="Close dialog">${icon('close')}</button></div>${body}`;
    if(!dialog.open)dialog.showModal();
    if(options.focus)$(options.focus,dialog)?.focus();
  }
  function closeDialog(){if(dialog.open)dialog.close();}
  dialog.addEventListener('close',()=>{if(lastFocused?.isConnected)lastFocused.focus();});
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeDialog();}});
  function showAppearance() {
    openDialog('Make yourself comfortable',`<div class="dialog-body"><p class="dialog-intro">A reading room should fit the reader. These preferences apply across your library.</p><div class="appearance-row"><label>Text size</label><div class="size-stepper"><button data-size="-1" aria-label="Smaller text">−</button><output id="size-value">${prefs.size}px</output><button data-size="1" aria-label="Larger text">+</button></div></div><div class="appearance-row"><label>Page width</label><div class="segmented">${[[620,'Narrow'],[700,'Comfort'],[820,'Wide']].map(([w,label])=>`<button data-width="${w}" class="${prefs.width===w?'selected':''}" aria-pressed="${prefs.width===w}">${label}</button>`).join('')}</div></div><div class="appearance-row"><label>Appearance</label><div class="segmented">${['light','dark'].map(t=>`<button data-theme="${t}" class="${prefs.theme===t?'selected':''}" aria-pressed="${prefs.theme===t}">${icon(t==='light'?'sun':'moon')}${t==='light'?'Paper':'Evening'}</button>`).join('')}</div></div><div class="appearance-row"><label for="show-cover">Show note cover</label><input type="checkbox" id="show-cover" ${prefs.cover?'checked':''}></div><div class="appearance-example"><strong>A little room to think</strong>A good page gives a thought enough space to unfold. Make it comfortable, then let the writing lead.</div><div class="dialog-actions" style="margin-top:24px"><button class="primary" data-action="apply-appearance">Back to the page</button></div></div>`);
  }
  function showProperties() {
    const o=current();
    openDialog(o.type+' properties',`<form class="dialog-body" id="properties-form"><p class="dialog-intro">Properties describe this ${o.type.toLowerCase()}. Object links connect it to the rest of your library.</p>${schemas[o.type].map(([key,label,kind])=>{
      let field;
      if(Array.isArray(kind))field=`<select name="${key}">${kind.map(value=>`<option ${o.props[key]===value?'selected':''}>${escape(value)}</option>`).join('')}</select>`;
      else if(typeInfo[kind])field=`<select name="${key}"><option value="">No ${label.toLowerCase()} yet</option>${objects.filter(x=>x.type===kind&&x.id!==o.id).map(x=>`<option value="${escape(x.id)}" ${o.props[key]===x.id?'selected':''}>${escape(x.title)}</option>`).join('')}</select>`;
      else field=`<input name="${key}" value="${escape(o.props[key]||'')}" maxlength="200">`;
      return `<label class="dialog-field"><span>${escape(label)}${typeInfo[kind]?' · links to '+kind.toLowerCase():''}</span>${field}</label>`;
    }).join('')}<label class="dialog-field"><span>Close at hand</span><span><input type="checkbox" name="favorite" ${o.favorite?'checked':''} style="width:auto;margin-right:7px">Keep in Favorites</span></label><div class="dialog-actions"><button type="button" data-action="close">Cancel</button><button class="primary" type="submit">Save properties</button></div></form>`);
  }
  function showNew() {
    openDialog('Something worth keeping',`<form class="dialog-body" id="new-form"><p class="dialog-intro">Start with what it is. You can add the details and connections as the thought grows.</p><label class="dialog-field"><span>Object type</span><select name="type">${Object.keys(typeInfo).map(type=>`<option ${type===(collection||'Note')?'selected':''}>${type}</option>`).join('')}</select></label><label class="dialog-field"><span>Title</span><input name="title" placeholder="Give it a name…" maxlength="180" required autofocus></label><div class="dialog-actions"><button type="button" data-action="close">Cancel</button><button class="primary" type="submit">Create object</button></div></form>`,{focus:'input[name=title]'});
  }
  function showNavigation() {
    openDialog('Your personal library',`<div class="dialog-body navigation-dialog"><button class="nav-button" data-route="favorites">${icon('star')}<span>Favorites</span></button><button class="nav-button" data-route="object/today">${icon('calendar')}<span>Today</span></button><div class="eyebrow">Your objects</div>${Object.keys(typeInfo).map(navButton).join('')}<button class="primary" data-action="new">${icon('plus')}New object</button></div>`);
  }
  function searchResults(query) {
    const matched=objects.filter(o=>(searchMode!=='link'||o.id!==currentId)&&[o.title,o.type,o.subtitle,contentInfo(o).text,...refs(o).map(r=>r.title)].join(' ').toLowerCase().includes(query.toLowerCase()));
    return (matched.length>40?`<div class="search-summary">${matched.length} matches · Showing the first 40. Keep typing to narrow them.</div>`:'')+matched.slice(0,40).map((o,i)=>`<button class="search-result ${i===0?'selected':''}" data-result="${escape(o.id)}">${icon(typeInfo[o.type].icon)}<span class="result-copy">${escape(o.title)}<small>${escape(o.type)}${o.subtitle?' · '+escape(o.subtitle.slice(0,65)):''}</small></span>${icon('right')}</button>`).join('')||'<div class="empty-state">No matching objects. Try another word.</div>';
  }
  function showSearch(mode='navigate') {
    searchMode=mode;rememberRange();
    openDialog(mode==='link'?'Connect an object':'Find a thought',`<div class="dialog-search">${icon('search')}<input id="global-query" type="search" autocomplete="off" placeholder="${mode==='link'?'Find a book, person, project…':'Search your whole library…'}" aria-label="Search objects"></div><div class="search-results" id="search-results">${searchResults('')}</div><div class="dialog-footnote">↑ ↓ to explore · Enter to ${mode==='link'?'connect':'open'} · Escape to close</div>`,{focus:'#global-query'});
  }
  function insertHtml(html) {closeDialog();if(!restoreRange())return;document.execCommand('insertHTML',false,html);syncEditor();rememberRange();renderContext();}
  function showInsert() {
    rememberRange();openDialog('Give the thought a shape',`<div class="dialog-body insert-list"><button data-block="paragraph">${icon('note')}Paragraph<small>Just start writing</small></button><button data-block="heading">H₂ Heading<small>A little structure</small></button><button data-block="quote">${icon('quote')}Callout<small>A thought to hold onto</small></button><button data-block="bullet">${icon('list')}Bullet list<small>A few things together</small></button><button data-block="checklist">${icon('check')}Checklist<small>Something to try</small></button><button data-action="link">${icon('link')}Object link<small>A connection</small></button><button data-action="image">${icon('image')}Image<small>A figure with a caption</small></button><button data-action="table">${icon('grid')}Table<small>Compare a few things</small></button><button data-action="code">${icon('code')}Code<small>A readable example</small></button><button data-block="divider">— Divider<small>A pause between thoughts</small></button></div>`);
  }
  function showImage() {
    rememberRange();openDialog('Add a figure',`<form class="dialog-body" id="image-form"><label class="dialog-field"><span>Image · PNG, JPG, WebP, or GIF · up to 4 MB</span><input name="image" type="file" accept="image/png,image/jpeg,image/webp,image/gif" required></label><label class="dialog-field"><span>Describe the image for someone who cannot see it</span><input name="alt" required placeholder="What does the image show?"></label><label class="dialog-field"><span>Caption</span><input name="caption" placeholder="Why is this image here?"></label><p class="form-message" id="image-error" role="alert"></p><div class="dialog-actions"><button type="button" data-action="close">Cancel</button><button type="submit" class="primary">Add figure</button></div></form>`);
  }
  function showTable() {
    rememberRange();openDialog('A few things to compare',`<form class="dialog-body" id="table-form"><label class="dialog-field"><span>Table title</span><input name="caption" value="A comparison" required></label><label class="dialog-field"><span>Column names · separate with commas</span><input name="columns" value="Idea, Observation, Next step" required></label><label class="dialog-field"><span>Rows</span><input name="rows" type="number" min="1" max="12" value="3" required></label><div class="dialog-actions"><button type="button" data-action="close">Cancel</button><button type="submit" class="primary">Add table</button></div></form>`);
  }
  function showCode() {
    rememberRange();openDialog('Add a code example',`<form class="dialog-body" id="code-form"><label class="dialog-field"><span>Code</span><textarea name="code" rows="9" spellcheck="false" required placeholder="Paste or write an example…"></textarea></label><p class="dialog-intro">Inside a code block, Tab indents and Command/Ctrl Enter returns to the writing.</p><div class="dialog-actions"><button type="button" data-action="close">Cancel</button><button type="submit" class="primary">Add code</button></div></form>`,{focus:'textarea'});
  }
  async function exportObject() {
    const o=current();
    let content=sanitize(o.content);
    if(content.includes('src="assets/reading-desk.png"')){
      try {
        const response=await fetch(new URL('assets/reading-desk.png',location.href));if(!response.ok)throw new Error('Image unavailable');
        const blob=await response.blob();const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob);});
        content=content.replaceAll('src="assets/reading-desk.png"','src="'+data+'"');
      }catch{toast('The figure could not be included. Please try exporting again.');return;}
    }
    const html=`<!doctype html><html lang="en"><meta charset="utf-8"><title>${escape(o.title)}</title><style>body{font:18px/1.7 system-ui,sans-serif;max-width:700px;margin:60px auto;padding:24px;color:#111110}h1{line-height:1.2}h2{margin-top:32px}blockquote{border-left:3px solid #976e4d;padding:12px 20px;margin:24px 0;background:#f7f6f3}a{color:#6b4a32}small{color:#5c5a54}figure{margin:32px 0}img{max-width:100%;height:auto}figcaption,caption{font-size:14px;color:#5c5a54}table{border-collapse:collapse;min-width:520px;width:100%;font-size:15px}td,th{padding:12px;text-align:left;border-bottom:1px solid #d4d1ca}.table-wrap{overflow:auto}pre{overflow:auto;padding:20px;background:#f7f6f3;font-size:14px}code{font-family:monospace}</style><small>${escape(o.type)}</small><h1>${escape(o.title)}</h1><p>${escape(o.subtitle)}</p><dl>${schemas[o.type].map(([key,label,kind])=>`<dt>${escape(label)}</dt><dd>${escape(typeInfo[kind]?find(o.props[key])?.title||'':o.props[key]||'')}</dd>`).join('')}</dl>${content}</html>`;
    const url=URL.createObjectURL(new Blob([html],{type:'text/html'}));const a=document.createElement('a');a.href=url;a.download=(o.title.replace(/[^a-z0-9 -]/gi,'').trim()||'commonplace')+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Exported this object as a readable HTML page');
  }
  // Preview changes never replace the source editor or its selection.
  const previewDialog = $('#object-preview');
  const dockedPreview = window.matchMedia('(min-width:1360px)');
  const pagePositions = new Map();
  let previewTrail = null, previewSession = null, pendingPreviewFocus = null, pendingPreviewRange = null;
  function readerBookmark() {
    const scroller=$('#reading-scroll');if(!scroller)return null;
    const frame=scroller.getBoundingClientRect(),edge=frame.top+75;
    const blocks=$$('.document h1,.document h2,.document h3,.document p,.document li,.document figure,.document pre,.meta-row');
    const element=blocks.find(el=>{const rect=el.getBoundingClientRect();return rect.bottom>edge&&rect.top<frame.bottom;});
    if(!element)return {scroller,scrollTop:scroller.scrollTop};
    const rect=element.getBoundingClientRect();
    // A character anchor also preserves a place partway through a long paragraph.
    const range=document.caretRangeFromPoint?.(Math.max(rect.left+4,frame.left+4),Math.max(rect.top+3,edge));
    const usable=range&&element.contains(range.startContainer)&&range.getBoundingClientRect().height;
    return {scroller,scrollTop:scroller.scrollTop,element,offset:rect.top-frame.top,range:usable?range:null,rangeOffset:usable?range.getBoundingClientRect().top-frame.top:null};
  }
  function restoreReader(bookmark) {
    if(!bookmark?.scroller.isConnected)return;
    const {scroller,element,range}=bookmark;
    const top=scroller.getBoundingClientRect().top;
    let value=bookmark.scrollTop;
    if(range?.startContainer.isConnected&&range.getBoundingClientRect().height)value=scroller.scrollTop+range.getBoundingClientRect().top-top-bookmark.rangeOffset;
    else if(element?.isConnected)value=scroller.scrollTop+element.getBoundingClientRect().top-top-bookmark.offset;
    const behavior=scroller.style.scrollBehavior;scroller.style.scrollBehavior='auto';scroller.scrollTop=value;scroller.style.scrollBehavior=behavior;
  }
  function rememberPreviewScroll() {
    if(!previewTrail?.current)return;
    const entry=previewTrail.current;entry.scrollTop=$('.preview-scroll',previewDialog)?.scrollTop||0;
    entry.expandedNote=Boolean($('.preview-full-note',previewDialog)?.open);
    entry.expandedContext=Boolean($('.preview-context-text',previewDialog)?.classList.contains('expanded'));
    entry.expandedGroups=$$('.preview-more-connections',previewDialog).map((el,i)=>el.open?i:-1).filter(i=>i>=0);
  }
  function previewRelationship(source,target) {
    if(contentInfo(source).inline.includes(target.id))return mentionContext(source,target);
    const property=propertyRefs(source).find(r=>r.object.id===target.id);
    if(property)return {label:property.label,text:source.title+' → '+target.title};
    if(refs(target).some(o=>o.id===source.id)){
      const incoming=mentionContext(target,source);
      return {label:'Refers to '+source.title,text:incoming.text};
    }
    return {label:'Connected in your library',text:source.subtitle||excerpt(source,180)};
  }
  function highlightedPassage(text,title) {
    const at=text.toLocaleLowerCase().indexOf(title.toLocaleLowerCase());
    if(at<0)return escape(text);
    return escape(text.slice(0,at))+'<mark>'+escape(text.slice(at,at+title.length))+'</mark>'+escape(text.slice(at+title.length));
  }
  function previewJump(o,detail='') {
    const returning=o.id===currentId;
    return `<button class="preview-connection" data-preview-id="${escape(o.id)}"><span class="preview-connection-symbol">${o.type==='Person'?`<span class="tiny-avatar">${escape(initials(o))}</span>`:icon(typeInfo[o.type].icon)}</span><span><strong>${escape(o.title)}</strong><small>${escape(detail||o.subtitle||excerpt(o,90))}</small></span>${icon(returning?'left':'right')}</button>`;
  }
  function previewProperties(o) {
    return `<dl class="preview-properties">${schemas[o.type].map(([key,label,kind])=>{
      const reference=typeInfo[kind]?find(o.props[key]):null,value=reference?.title||o.props[key];if(!value||value==='Not rated')return '';
      return `<div><dt>${escape(label)}</dt><dd>${reference?`<button data-preview-id="${escape(reference.id)}">${escape(value)} ${icon('right')}</button>`:escape(value)}</dd></div>`;
    }).join('')}</dl>`;
  }
  function previewWriting(o) {
    const parsed=new DOMParser().parseFromString(sanitize(o.content),'text/html');
    $$('input',parsed).forEach(input=>{input.disabled=true;});
    const title={Book:'From your reading notes',Person:'Notes & conversations',Project:'Purpose & working notes',Note:'Inside the thought',Place:'From your field notes'}[o.type];
    const heading=$$('h2,h3',parsed).find(h=>/takeaway|what stayed|working principle/i.test(h.textContent));
    const takeaway=heading?.nextElementSibling?.textContent||excerpt(o,320);
    const quote=$('blockquote',parsed)?.textContent;
    return `<section class="preview-writing"><div class="preview-section-label">${title}</div><p class="preview-takeaway">${escape(takeaway)}</p>${quote&&quote!==takeaway?`<blockquote>${escape(quote)}</blockquote>`:''}<details class="preview-full-note"><summary>Read all ${o.type==='Book'?'reading notes':o.type==='Person'?'conversations':'notes'}<span>${plural(wordCount(o),'word')}</span></summary><div class="preview-prose">${parsed.body.innerHTML||'<p>An open page, waiting for a thought.</p>'}</div></details></section>`;
  }
  function previewConnections(o) {
    const related=connected(o),order=['Project','Person','Note','Book','Place'];
    return `<section class="preview-connections"><div class="preview-section-label">Keep following the thread <span>${related.length}</span></div>${order.map(type=>{
      const matches=related.filter(x=>x.type===type);if(!matches.length)return '';
      const row=x=>previewJump(x,x.id===currentId?'Return to your place in the '+current().type.toLowerCase():propertyRefs(o).find(r=>r.object.id===x.id)?.label||x.subtitle||excerpt(x,85));
      return `<div class="preview-group"><h3>${escape(typeInfo[type].plural)}</h3>${matches.slice(0,3).map(row).join('')}${matches.length>3?`<details class="preview-more-connections"><summary>${plural(matches.length-3,'more '+type.toLowerCase(), 'more '+typeInfo[type].plural.toLowerCase())}</summary>${matches.slice(3).map(row).join('')}</details>`:''}</div>`;
    }).join('')||'<p class="context-empty">Connections will appear as this object becomes part of your library.</p>'}</section>`;
  }
  function renderPreview() {
    const entry=previewTrail?.current,o=find(entry?.id);if(!o)return;
    const root=current(),source=find(entry.fromId)||root,rootKind=root.type.toLowerCase();
    const passage=entry.passage||previewRelationship(source,o);
    previewDialog.innerHTML=`<header class="preview-header"><div class="preview-topline"><span>${icon('leaf')}Along the thread</span><button class="icon-button" data-preview-action="close" aria-label="Close preview and return to ${rootKind}" title="Return to your note · Esc">${icon('close')}</button></div><div class="preview-navigation"><button class="icon-button" data-preview-action="back" aria-label="Previous preview" ${previewTrail.canBack?'':'disabled'}>${icon('left')}</button><button class="icon-button" data-preview-action="forward" aria-label="Next preview" ${previewTrail.canForward?'':'disabled'}>${icon('right')}</button><span><small>From ${escape(root.title)}</small><h2 id="preview-title" tabindex="-1">${escape(o.title)}</h2></span></div></header>
      <div class="preview-scroll"><nav class="preview-trail" aria-label="Exploration trail"><button data-preview-action="close">Your ${rootKind}</button>${previewTrail.entries.slice(0,previewTrail.index+1).map((item,i)=>`${icon('right')}<button data-preview-step="${i}" ${i===previewTrail.index?'aria-current="page"':''}>${escape(find(item.id)?.title||'Untitled')}</button>`).join('')}</nav>
      <article class="preview-object"><header class="preview-identity preview-${o.type.toLowerCase()}">${o.type==='Book'?`<div class="preview-jacket">${bookCover(o)}</div>`:o.type==='Person'?`<div class="preview-portrait">${escape(initials(o))}</div>`:''}<div><div class="type-badge">${icon(typeInfo[o.type].icon)}${escape(o.type)}</div><h2>${escape(o.title)}</h2><p>${escape(o.subtitle||'An open page in your library.')}</p></div></header>${previewProperties(o)}
      <section class="preview-passage"><div class="preview-section-label">${escape(passage.label)}</div><p class="preview-context-text">${highlightedPassage(passage.text,o.title)}</p>${passage.text.length>180?'<button class="preview-context-expand" data-preview-action="passage" aria-expanded="false">Read full context</button>':''}<button data-preview-id="${escape(source.id)}">${icon('left')}${source.id===root.id?'Return to your place':'Back to '+escape(source.title)}</button></section>${previewWriting(o)}${previewConnections(o)}</article></div>
      <footer class="preview-footer"><button data-preview-action="close">${icon('left')}Back to your ${rootKind}</button><button class="preview-open-page" data-preview-action="open">Open full page ${icon('expand')}</button></footer>`;
    $('.preview-full-note',previewDialog).open=Boolean(entry.expandedNote);
    if(entry.expandedContext){$('.preview-context-text',previewDialog).classList.add('expanded');const expand=$('.preview-context-expand',previewDialog);if(expand){expand.setAttribute('aria-expanded','true');expand.textContent='Less context';}}
    $$('.preview-more-connections',previewDialog).forEach((el,i)=>{el.open=Boolean(entry.expandedGroups?.includes(i));});
    $('.preview-scroll',previewDialog).scrollTop=entry.scrollTop;
    $('.preview-scroll',previewDialog).onscroll=rememberPreviewScroll;
    $$('.preview-prose a[data-object]',previewDialog).forEach(a=>{a.setAttribute('aria-haspopup','dialog');a.title='Preview '+(find(a.dataset.object)?.title||'connected object');});
  }
  function setPreviewMode() {
    if(!previewSession)return;
    const bookmark=readerBookmark(),focused=document.activeElement;
    if(previewDialog.open)previewDialog.close();
    document.body.classList.toggle('preview-docked',dockedPreview.matches);
    dockedPreview.matches?previewDialog.show():previewDialog.showModal();
    restoreReader(bookmark);
    if(previewDialog.contains(focused))focused.focus({preventScroll:true});
  }
  function openPreview(id,trigger) {
    if(!find(id)||collection)return;
    if(id===currentId){closePreview();return;}
    const insidePreview=Boolean(trigger?.closest('#object-preview'));
    const source=insidePreview?find(previewTrail?.current?.id):current();
    if(!source)return;
    if(!previewSession){
      previewSession={trigger,focus:pendingPreviewFocus||document.activeElement,range:pendingPreviewRange||activeRange?.cloneRange()};
      pendingPreviewFocus=null;pendingPreviewRange=null;
      previewTrail=new window.CommonplacePreviewTrail(currentId);
    }else if(!insidePreview){
      previewSession.trigger=trigger;
      if(pendingPreviewFocus)previewSession.focus=pendingPreviewFocus;
      if(pendingPreviewRange)previewSession.range=pendingPreviewRange;
      pendingPreviewFocus=null;pendingPreviewRange=null;previewTrail=new window.CommonplacePreviewTrail(currentId);
    }
    rememberPreviewScroll();
    const block=trigger?.closest('#editor p,#editor li,#editor blockquote,.preview-prose p,.preview-prose li,.preview-prose blockquote');
    const passage=block?{label:'Mentioned in the writing',text:block.textContent.trim()}:previewRelationship(source,find(id));
    previewTrail.visit(id,{fromId:source.id,passage});
    renderPreview();
    if(!previewDialog.open)setPreviewMode();
    $('#preview-title',previewDialog).focus({preventScroll:true});
    $$('[data-preview-active]').forEach(el=>el.removeAttribute('data-preview-active'));
    if(!insidePreview)trigger?.setAttribute('data-preview-active','true');
  }
  function closePreview(restoreFocus=true) {
    if(!previewSession)return;
    const bookmark=readerBookmark(),session=previewSession;
    previewSession=null;previewTrail=null;
    previewDialog.close();document.body.classList.remove('preview-docked');
    restoreReader(bookmark);
    $$('[data-preview-active]').forEach(el=>el.removeAttribute('data-preview-active'));
    if(session.range?.startContainer.isConnected)activeRange=session.range;
    if(restoreFocus){
      const target=session.focus===$('#editor')?$('#editor'):session.trigger?.isConnected?session.trigger:$('#editor');
      target?.focus({preventScroll:true});
      if(target===$('#editor')&&activeRange?.startContainer.isConnected){const selection=window.getSelection();selection.removeAllRanges();selection.addRange(activeRange);}
    }
    pendingPreviewFocus=null;pendingPreviewRange=null;
  }
  function previewAction(action) {
    if(!previewTrail)return;
    if(action==='close'){closePreview();return;}
    if(action==='passage'){const text=$('.preview-context-text',previewDialog),button=$('.preview-context-expand',previewDialog),expanded=text.classList.toggle('expanded');button.setAttribute('aria-expanded',String(expanded));button.textContent=expanded?'Less context':'Read full context';return;}
    if(action==='open'){const id=previewTrail.current.id;closePreview(false);navigate('object/'+id);return;}
    rememberPreviewScroll();
    const moved=action==='back'?previewTrail.move(-1):action==='forward'?previewTrail.move(1):previewTrail.go(Number(action));
    if(moved){renderPreview();$('#preview-title',previewDialog).focus({preventScroll:true});}
  }
  previewDialog.addEventListener('cancel',event=>{event.preventDefault();closePreview();});
  previewDialog.addEventListener('click',event=>{
    if(event.target!==previewDialog)return;
    const rect=previewDialog.getBoundingClientRect();
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)closePreview();
  });
  dockedPreview.addEventListener('change',setPreviewMode);

  document.addEventListener('pointerdown',event=>{
    if(event.target.closest('.document a[data-object],.document [data-route^="object/"]')){rememberRange();pendingPreviewFocus=document.activeElement;pendingPreviewRange=activeRange?.cloneRange();}
if(event.target.closest('.editor-toolbar button')){event.preventDefault();rememberRange();}});
  document.addEventListener('selectionchange',rememberRange);
  document.addEventListener('click',event=>{
    if(event.target.closest('.skip-link')){event.preventDefault();const target=$('#editor')||$('.collection');if(target){target.tabIndex=-1;target.focus();}return;}
    const link=event.target.closest('a[data-object]');if(link){if(event.metaKey||event.ctrlKey||event.shiftKey)return;event.preventDefault();openPreview(link.dataset.object,link);return;}
    const button=event.target.closest('button');if(!button)return;
    if(button.dataset.previewAction){previewAction(button.dataset.previewAction);return;}
    if(button.dataset.previewStep!==undefined){previewAction(button.dataset.previewStep);return;}
    if(button.dataset.previewId){openPreview(button.dataset.previewId,button);return;}
    if(button.dataset.favorite){
      const object=find(button.dataset.favorite);if(!object)return;
      const scroll=$('.reading-scroll')?.scrollTop||0;
      object.favorite=!object.favorite;persist();render();
      if($('.reading-scroll'))$('.reading-scroll').scrollTop=scroll;
      if(event.detail===0){const target=$$('[data-favorite]').find(b=>b.dataset.favorite===object.id)||$('#object-grid button')||$('#collection-query');target?.focus({preventScroll:true});}
      toast(object.favorite?'Kept in your favorites':'Removed from your favorites');return;
    }
    if(button.dataset.collectionType){collectionLimit=collectionPageSize;collectionType=button.dataset.collectionType;updateCollection();return;}
    if(button.dataset.collectionView){prefs.view=button.dataset.collectionView;persist();updateCollection();return;}
    if(button.dataset.route){if(button.closest('.document')&&button.dataset.route.startsWith('object/'))openPreview(button.dataset.route.slice(7),button);else navigate(button.dataset.route);return;}
    if(button.dataset.material!==undefined){jumpToMaterial($$('figure,table,pre',$('#editor'))[Number(button.dataset.material)]);return;}
    if(button.dataset.heading!==undefined){jumpToMaterial($$('h2,h3',$('#editor'))[Number(button.dataset.heading)]);return;}
    if(button.dataset.format){restoreRange();document.execCommand(button.dataset.format,false,button.dataset.value||null);syncEditor();rememberRange();renderContext();return;}
    if(button.dataset.size){prefs.size=Math.max(16,Math.min(22,prefs.size+Number(button.dataset.size)));applyPrefs();$('#size-value').textContent=prefs.size+'px';persist();return;}
    if(button.dataset.width){prefs.width=Number(button.dataset.width);applyPrefs();$$('[data-width]',dialog).forEach(b=>{b.classList.toggle('selected',Number(b.dataset.width)===prefs.width);b.setAttribute('aria-pressed',String(Number(b.dataset.width)===prefs.width));});persist();return;}
    if(button.dataset.theme){prefs.theme=button.dataset.theme;applyPrefs();$$('[data-theme]',dialog).forEach(b=>{b.classList.toggle('selected',b.dataset.theme===prefs.theme);b.setAttribute('aria-pressed',String(b.dataset.theme===prefs.theme));});persist();return;}
    if(button.dataset.result){const id=button.dataset.result;if(searchMode==='link'){const o=find(id);insertHtml(objectLink(o.id,o.title)+' ');toast('Connected to '+o.title);}else navigate('object/'+id);return;}
    if(button.dataset.block){
      const blocks={paragraph:'<p><br></p>',heading:'<h2>New heading</h2><p><br></p>',quote:'<blockquote>A thought worth keeping.</blockquote><p><br></p>',bullet:'<ul><li>A new thought</li></ul><p><br></p>',checklist:'<ul class="checklist"><li><input type="checkbox" aria-label="Complete new item" contenteditable="false"><span>Something to try</span></li></ul><p><br></p>',divider:'<hr><p><br></p>'};
      insertHtml(blocks[button.dataset.block]||'');return;
    }
    switch(button.dataset.action){
      case 'search':showSearch();break;
      case 'link':if(collection){toast('Open an object to add a connection');break;}showSearch('link');break;
      case 'new':showNew();break;
      case 'navigation':showNavigation();break;
      case 'write':restoreRange();break;
      case 'clear-collection':if(!baseCollection().length){navigate('type/Note');break;}collectionQuery='';collectionType='All';collectionStatus='All';if($('#collection-query'))$('#collection-query').value='';if($('#collection-status'))$('#collection-status').value='All';updateCollection();break;
      case 'close':closeDialog();break;
      case 'properties':showProperties();break;
      case 'appearance':showAppearance();break;
      case 'apply-appearance':closeDialog();render();break;
      case 'theme':prefs.theme=prefs.theme==='light'?'dark':'light';persist();render();break;
      case 'focus':focusMode=!focusMode;render();break;
      case 'browser':narrowContextOpen=false;if(collection){prefs.browser=true;navigate('object/'+currentId,true);}else{prefs.browser=!prefs.browser;persist();render();}break;
      case 'context':if(isNarrow()){narrowContextOpen=!narrowContextOpen;if(narrowContextOpen){prefs.context=true;prefs.browser=false;}}else{prefs.context=!prefs.context;if(prefs.context)prefs.browser=false;}persist();render();break;
      case 'more-objects':{const before=collectionLimit;collectionLimit+=collectionPageSize;updateCollection();if(event.detail===0)$$('#object-grid [data-route]')[before]?.focus();break;}
      case 'more-mentions':mentionLimit+=12;renderContext();break;
      case 'mentions':$('.document-end')?.scrollIntoView({behavior:'smooth',block:'start'});break;
      case 'leave-sample':location.href=location.pathname+'#favorites';break;
      case 'image':showImage();break;
      case 'table':showTable();break;
      case 'code':showCode();break;
      case 'insert':showInsert();break;
      case 'export':exportObject();break;
    }
  });
  document.addEventListener('input',event=>{
    if(event.target.id==='browser-query'){browserQuery=event.target.value;$('#browser-items').innerHTML=browserItems();}
    if(event.target.id==='collection-query'){collectionQuery=event.target.value;collectionLimit=collectionPageSize;updateCollection();}
    if(event.target.id==='global-query')$('#search-results').innerHTML=searchResults(event.target.value);
  });
  document.addEventListener('change',event=>{
    if(event.target.id==='collection-status'){collectionStatus=event.target.value;collectionLimit=collectionPageSize;updateCollection();}
    if(event.target.id==='collection-sort'){collectionSort=event.target.value;updateCollection();}
    if(event.target.id==='show-cover'){prefs.cover=event.target.checked;persist();render();}
    if(event.target.matches('#editor input[type=checkbox]')){event.target.toggleAttribute('checked',event.target.checked);syncEditor();}
  });
  document.addEventListener('submit',async event=>{
    if(event.target.id==='table-form'){event.preventDefault();const data=new FormData(event.target),columns=String(data.get('columns')).split(',').map(x=>x.trim()).filter(Boolean).slice(0,6),rows=Math.max(1,Math.min(12,Number(data.get('rows'))||3)),caption=String(data.get('caption'));if(!columns.length)return;insertHtml(`<div class="table-wrap" role="region" tabindex="0" aria-label="${escape(caption)}"><table><caption>${escape(caption)}</caption><thead><tr>${columns.map(c=>`<th scope="col">${escape(c)}</th>`).join('')}</tr></thead><tbody>${Array.from({length:rows},()=>`<tr>${columns.map(()=>'<td>…</td>').join('')}</tr>`).join('')}</tbody></table></div><p><br></p>`);return;}
    if(event.target.id==='code-form'){event.preventDefault();const data=new FormData(event.target);insertHtml(`<pre><code>${escape(data.get('code'))}</code></pre><p><br></p>`);return;}
    if(event.target.id==='image-form'){event.preventDefault();const data=new FormData(event.target),file=data.get('image');if(!file?.size)return;if(file.size>4*1024*1024||!['image/png','image/jpeg','image/webp','image/gif'].includes(file.type)){$('#image-error').textContent='Choose a PNG, JPG, WebP, or GIF smaller than 4 MB.';return;}const reader=new FileReader();reader.onload=()=>{insertHtml(`<figure><img src="${reader.result}" alt="${escape(data.get('alt'))}"><figcaption>${escape(data.get('caption')||'Add a caption…')}</figcaption></figure><p><br></p>`);};reader.onerror=()=>{$('#image-error').textContent='This image could not be opened. Try another file.';};reader.readAsDataURL(file);return;}
    if(event.target.id==='properties-form'){event.preventDefault();const data=new FormData(event.target);schemas[current().type].forEach(([key])=>current().props[key]=String(data.get(key)||''));current().favorite=data.has('favorite');persist();closeDialog();render();toast('Properties saved');}
    if(event.target.id==='new-form'){
      event.preventDefault();const data=new FormData(event.target);const type=String(data.get('type')),title=String(data.get('title')).trim();if(!title||!typeInfo[type])return;
      const id='object-'+crypto.randomUUID();const props={};schemas[type].forEach(([key,,kind])=>props[key]=Array.isArray(kind)?kind[0]:'');objects.unshift({id,type,title,subtitle:'',props,content:'',updated:Date.now()});persist();navigate('object/'+id);toast(type+' added to your library');
    }
  });
  document.addEventListener('keydown',event=>{
    if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();showSearch();return;}
    if(event.key==='Escape'&&!dialog.open&&previewSession){event.preventDefault();closePreview();return;}
    if(event.key==='Escape'&&!dialog.open&&focusMode){focusMode=false;render();}
    else if(event.key==='Escape'&&!dialog.open&&narrowContextOpen){narrowContextOpen=false;render();}
    else if(event.key==='Escape'&&!dialog.open&&prefs.browser){prefs.browser=false;render();}
    if(dialog.open&&$('#global-query',dialog)&&['ArrowDown','ArrowUp','Enter'].includes(event.key)){
      const matches=$$('.search-result',dialog);if(!matches.length)return;event.preventDefault();let index=matches.findIndex(el=>el.classList.contains('selected'));
      if(event.key==='Enter'){matches[Math.max(0,index)].click();return;}
      index=(index+(event.key==='ArrowDown'?1:-1)+matches.length)%matches.length;matches.forEach((el,i)=>el.classList.toggle('selected',i===index));matches[index].scrollIntoView({block:'nearest'});
    }
  });
  window.addEventListener('hashchange',route);
  window.matchMedia('(max-width:1000px)').addEventListener('change',()=>{
    applyPrefs();
    const button=$('.context-toggle'),visible=isNarrow()?narrowContextOpen:prefs.context;
    if(button){button.setAttribute('aria-pressed',String(visible));button.setAttribute('aria-label',(visible?'Hide':'Show')+' context panel');}
  });
  window.addEventListener('pagehide',persist);
  route();
})();
