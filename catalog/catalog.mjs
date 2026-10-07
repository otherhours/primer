<<<<<<< Updated upstream
const themes = await fetch('/dist/themes.json').then(res => res.json());
const $ = selector => document.querySelector(selector);
let theme = 'dark';
try { theme = localStorage.getItem('primer-theme') === 'light' ? 'light' : 'dark'; } catch {}

=======
import {createButton,createField,createBadge,createAlert,createTabs,createDialog} from '/src/web.mjs';
const themes = await fetch('/dist/themes.json').then(res=>res.json());
const $ = selector=>document.querySelector(selector);
let theme = 'dark';try {theme = localStorage.getItem('primer-theme') === 'light' ? 'light' : 'dark';} catch {}
>>>>>>> Stashed changes
function applyTheme() {
  document.documentElement.dataset.primerTheme = theme;
  $('#theme-toggle').textContent = `Switch to ${theme === 'dark' ? 'light' : 'dark'}`;
  $('#swatches').replaceChildren();
  for (const role of ['canvas', 'text', 'muted', 'subtle', 'accent', 'accentFill', 'border', 'success', 'warning', 'error', 'info']) {
    const swatch = document.createElement('div');
    const color = document.createElement('div');
    color.className = 'swatch-color';
    color.style.background = themes[theme][`color.${role}`];
    const name = document.createElement('span');
    name.className = 'swatch-name';
    name.textContent = role;
    const value = document.createElement('span');
    value.className = 'swatch-value';
    value.textContent = themes[theme][`color.${role}`];
    swatch.append(color, name, value);
    $('#swatches').append(swatch);
  }
}

$('#token-count').textContent = Object.keys(themes.dark).length;
<<<<<<< Updated upstream
$('#theme-toggle').addEventListener('click', () => {
  theme = theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('primer-theme', theme); } catch {}
  applyTheme();
});

for (const [token, value] of Object.entries(themes.dark).filter(([name]) => /^space\.[1-6]$/.test(name))) {
  const node = document.createElement('div');
  node.className = 'spacing-item';
  const bar = document.createElement('div');
  bar.className = 'spacing-bar';
  bar.style.width = value;
  const label = document.createElement('span');
  label.textContent = value.replace('px', '');
  node.append(bar, label);
  $('#spacing').append(node);
}

applyTheme();
=======
$('#theme-toggle').addEventListener('click',()=>{theme = theme === 'dark' ? 'light' : 'dark';try {localStorage.setItem('primer-theme',theme);} catch {}applyTheme();});
for (const [token,value] of Object.entries(themes.dark).filter(([name])=>/^space\.[1-6]$/.test(name))) {
  const node = document.createElement('div');node.className = 'spacing-item';const bar = document.createElement('div');bar.className = 'spacing-bar';bar.style.width = value;const label = document.createElement('span');label.textContent = value.replace('px','');node.append(bar,label);$('#spacing').append(node);
}
for (const [variant,label] of [['primary','Create project'],['secondary','Preview'],['ghost','Details →'],['danger','Delete']]) $('#buttons').append(createButton({label,variant,onClick:()=>{dialog.open();}}));
const field = createField({label:'Workspace name',name:'workspace',placeholder:'e.g. Raven tools',help:'Use at least three characters.',required:true});$('#workspace-field').append(field.element);
field.input.addEventListener('input',()=>{field.setError('');$('#form-feedback').replaceChildren();});
$('#workspace-form').addEventListener('submit',event=>{event.preventDefault();const value=field.input.value.trim();if (value.length<3) {field.setError('Enter a name with at least three characters.');field.input.focus();return;}field.setError('');$('#form-feedback').replaceChildren(createAlert({tone:'success',message:`“${value}” is ready. This is a local component demo.`}));});
for (const tone of ['success','warning','error','info']) $('#badges').append(createBadge({label:tone[0].toUpperCase()+tone.slice(1),tone}));
$('#alerts').append(createAlert({tone:'success',title:'Everything is in sync',message:'Web and terminal share the same foundations.'}),createAlert({tone:'warning',title:'Connection needed',message:'Add Supernova credentials before syncing.'}));
$('#tabs').append(createTabs([{label:'Web',content:'Native components with visible focus, clear labels, and predictable states.'},{label:'Terminal',content:'Semantic colors, cell-based layouts, ASCII alternatives, and plain output.'},{label:'Shared',content:'Edit a token once. Rebuild every surface from the same source.'}],{label:'Supported surfaces'}));
const dialog = createDialog({title:'Create your workspace?',content:'This is a component preview. Confirm to test the interaction and focus return.',confirmLabel:'Create workspace',onConfirm:()=>{$('#dialog-feedback').textContent='Workspace created in the demo.';}});document.body.append(dialog.element);$('#open-dialog').addEventListener('click',()=>dialog.open());
function renderTerminal() {
  const unicode=$('#terminal-mode').value === 'unicode';const lines=unicode ? ['┌─────────────────────────────────────┐','│ PRIMER / Workspace                 │','│ One language. Every surface.        │','└─────────────────────────────────────┘','','TASK                  STATE','Build tokens          Ready','Validate contrast     Passed','Sync Supernova        Not connected','','✓ SUCCESS  Tokens generated.','! WARNING  Supernova not connected.','','Build [━━━━━━━━━━━━────] 75%'] : ['+-------------------------------------+','| PRIMER / Workspace                 |','| One language. Every surface.        |','+-------------------------------------+','','TASK                  STATE','Build tokens          Ready','Validate contrast     Passed','Sync Supernova        Not connected','','+ SUCCESS  Tokens generated.','! WARNING  Supernova not connected.','','Build [############----] 75%'];
  $('#terminal-output').replaceChildren();for (const line of lines) {const node=document.createElement('span');node.textContent=line+'\n';const role=line.includes('SUCCESS')?'success':line.includes('WARNING')?'warning':line.startsWith('Build [')?'accent':'text';if (unicode) node.style.color=themes[theme][`color.${role}`];$('#terminal-output').append(node);}
}
$('#terminal-mode').addEventListener('change',renderTerminal);applyTheme();
const observer=new IntersectionObserver(entries=>{for (const entry of entries) if (entry.isIntersecting) {for (const link of document.querySelectorAll('nav a')) {const active=link.hash === '#'+entry.target.id;link.classList.toggle('active',active);if (active) link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}}},{rootMargin:'-15% 0px -60% 0px'});document.querySelectorAll('main section').forEach(section=>observer.observe(section));
>>>>>>> Stashed changes
