const {studies, questions} = globalThis.primerPrototypeLibrary;
const element = id => document.getElementById(id);
const groups = [...new Set(studies.map(study => study.group))];
const projects = [...new Set(studies.map(study => study.project).filter(Boolean))].sort();
const filterIds = ['search', 'project', 'kind', 'collection', 'lifecycle'];
const kindNames = {prototype: 'Prototype', mockup: 'Mockup', reference: 'Reference'};
let selectedStudy;

for (const project of projects) element('project').add(new Option(project, project));
for (const group of groups) element('collection').add(new Option(group, group));

function matchesLifecycle(study, lifecycle) {
  if (!lifecycle) return true;
  if (lifecycle === 'current') return study.lifecycle !== 'archived';
  return study.lifecycle === lifecycle;
}

function matchesQuery(study, query) {
  const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const text = [study.name, study.note, study.group, study.project, study.kind, study.stage, study.source, ...(study.tags || [])].join(' ').toLocaleLowerCase();
  return words.every(word => text.includes(word));
}

function matchingStudies() {
  const query = element('search').value;
  const project = element('project').value;
  const kind = element('kind').value;
  const collection = element('collection').value;
  const lifecycle = element('lifecycle').value;
  return studies.filter(study =>
    (!project || study.project === project) && (!kind || study.kind === kind) &&
      (!collection || study.group === collection) && matchesLifecycle(study, lifecycle) &&
      matchesQuery(study, query)
  );
}

function renderCatalog() {
  const matches = matchingStudies();
  element('catalog').replaceChildren();
  for (const group of groups) {
    const groupStudies = matches.filter(study => study.group === group);
    if (!groupStudies.length) continue;

    const section = document.createElement('section');
    const heading = document.createElement('h2');
    heading.className = 'group-title';
    heading.textContent = group;
    section.append(heading);

    for (const study of groupStudies) {
      const link = document.createElement('a');
      link.className = 'study';
      link.href = study.url;
      link.dataset.study = study.id;
      if (study.id === selectedStudy?.id) link.setAttribute('aria-current', 'page');

      const title = document.createElement('strong');
      title.textContent = study.name;
      const note = document.createElement('small');
      note.className = 'study-note';
      note.textContent = study.note;
      const stage = document.createElement('small');
      stage.className = 'study-stage';
      stage.textContent = [kindNames[study.kind] || study.stage, study.lifecycle === 'archived' ? 'Archived' : study.project].filter(Boolean).join(' · ');
      link.append(title, note, stage);
      section.append(link);
    }
    element('catalog').append(section);
  }

  if (!matches.length) {
    const empty = document.createElement('p');
    empty.className = 'empty primer-small';
    empty.textContent = 'No studies match. Try a project name or clear the filters.';
    element('catalog').append(empty);
  }
  element('result-count').textContent = `${matches.length} of ${studies.length} studies`;
  element('clear-filters').hidden = !filterIds.some(id => element(id).value !== (id === 'lifecycle' ? 'current' : ''));
}

const mobile = window.matchMedia('(max-width: 49.999rem)');
let desktopOpen = true;
try { desktopOpen = localStorage.getItem('primer-sidebar') !== 'closed'; } catch {}
let sidebarOpen = false;
function setBrowseOpen(open, returnFocus = false) {
  sidebarOpen = open;
  const library = element('library');
  element('shell').classList.toggle('library-collapsed', !open);
  library.inert = !open;
  element('skip-preview').inert = mobile.matches && open;
  document.querySelector('.viewer').inert = mobile.matches && open;
  element('sidebar-backdrop').hidden = !mobile.matches || !open;
  if (mobile.matches && open) { library.setAttribute('role', 'dialog'); library.setAttribute('aria-modal', 'true'); }
  else { library.removeAttribute('role'); library.removeAttribute('aria-modal'); }
  element('browse').setAttribute('aria-expanded', String(open));
  element('browse').setAttribute('aria-label', open ? 'Hide sidebar' : 'Show sidebar');
  if (returnFocus) element('browse').focus();
}
function syncSidebar() { setBrowseOpen(mobile.matches ? false : desktopOpen); }
mobile.addEventListener('change', syncSidebar);
document.addEventListener('keydown', event => {
  if (!mobile.matches || !sidebarOpen) return;
  if (event.key === 'Escape') { event.preventDefault(); setBrowseOpen(false, true); return; }
  if (event.key !== 'Tab') return;
  const items = [...element('library').querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), summary')].filter(item => item.getClientRects().length);
  if (!items.length) return;
  event.preventDefault();
  const current = items.indexOf(document.activeElement);
  const next = current < 0 ? (event.shiftKey ? items.length - 1 : 0) : (current + (event.shiftKey ? -1 : 1) + items.length) % items.length;
  items[next].focus();
});
element('sidebar-close').addEventListener('click', () => {
  if (!mobile.matches) { desktopOpen = false; try { localStorage.setItem('primer-sidebar', 'closed'); } catch {} }
  setBrowseOpen(false, true);
});
element('sidebar-backdrop').addEventListener('click', () => setBrowseOpen(false, true));

function selectStudy(study) {
  if (!study) return;
  selectedStudy = study;
  const review = questions[study.group];
  const standalone = study.presentation === 'standalone';
  const image = /\.(?:png|jpe?g|webp|gif|svg)(?:[?#]|$)/i.test(study.url);
  element('preview-title').textContent = study.name;
  element('preview-collection').textContent = `${study.group} · ${study.stage}`;
  element('preview-note').textContent = study.note;
  element('source').value = study.source || study.url.split(/[?#]/)[0];
  element('copy-status').textContent = '';
  element('copy-source').textContent = 'Copy path';
  element('open').href = study.url;
  element('open').textContent = image ? 'Open image ↗' : 'Open full page ↗';
  element('frame').hidden = image || standalone;
  element('mockup').hidden = !image || standalone;
  element('launch-card').hidden = !standalone;
  element('viewport').hidden = standalone;
  element('reload').hidden = standalone;
  element('launch').href = study.url;
  if (standalone) {
    element('frame').removeAttribute('src');
    element('mockup').removeAttribute('src');
  } else if (image) {
    element('frame').removeAttribute('src');
    element('mockup').src = study.url;
    element('mockup').alt = study.name;
  } else {
    element('mockup').removeAttribute('src');
    element('frame').title = `${study.name} · ${study.group}`;
    element('frame').src = study.url;
  }
  element('review-question').textContent = review.question;
  element('review-try').textContent = review.try;
  element('review-limit').textContent = review.limit;
  document.title = `${study.name} · Primer studies`;
  renderCatalog();
}

function selectFromHash() {
  let id;
  try { id = decodeURIComponent(location.hash.slice(1).split('&')[0]); } catch { id = ''; }
  const replacement = studies.find(study => study.legacyIds?.includes(id));
  if (replacement) {
    location.replace(replacement.url);
    return;
  }
  const study = studies.find(study => study.id === id) || studies.find(study => study.lifecycle !== 'archived') || studies[0];
  if (!study) return;
  // Bookmarks and browser history reveal their study while retaining compatible filters.
  for (const [filter, value] of [['project', study.project], ['kind', study.kind], ['collection', study.group]]) {
    if (element(filter).value && element(filter).value !== value) element(filter).value = '';
  }
  if (!matchesLifecycle(study, element('lifecycle').value)) {
    element('lifecycle').value = study.lifecycle === 'archived' ? 'archived' : 'current';
  }
  if (!matchesQuery(study, element('search').value)) element('search').value = '';
  selectStudy(study);
}

element('skip-preview').addEventListener('click', event => {
  event.preventDefault();
  element('preview-title').focus();
  element('preview-title').scrollIntoView({block: 'start'});
});

element('catalog').addEventListener('click', event => {
  const link = event.target.closest('[data-study]');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  if (studies.find(study => study.id === link.dataset.study)?.presentation === 'standalone') return;
  event.preventDefault();
  if (location.hash === `#${link.dataset.study}`) {
    selectStudy(studies.find(study => study.id === link.dataset.study));
  } else {
    location.hash = link.dataset.study;
  }
  if (mobile.matches) {
    setBrowseOpen(false);
    element('preview-title').focus({preventScroll: true});
  }
});

for (const id of filterIds) element(id).addEventListener(id === 'search' ? 'input' : 'change', renderCatalog);
element('clear-filters').addEventListener('click', () => {
  for (const id of filterIds) element(id).value = id === 'lifecycle' ? 'current' : '';
  renderCatalog();
  element('search').focus();
});
element('browse').addEventListener('click', () => {
  const open = !sidebarOpen;
  if (!mobile.matches) {
    desktopOpen = open;
    try { localStorage.setItem('primer-sidebar', open ? 'open' : 'closed'); } catch {}
  }
  setBrowseOpen(open);
  if (open && mobile.matches) element('search').focus();
});
element('focus-search').addEventListener('click', () => element('search').focus());
element('reload').addEventListener('click', () => selectStudy(selectedStudy));
element('viewport').addEventListener('click', () => {
  const narrow = element('preview').classList.toggle('narrow');
  element('viewport').setAttribute('aria-pressed', String(narrow));
  element('viewport').textContent = narrow ? 'Wide view' : 'Narrow view';
});
element('copy-source').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(element('source').value);
    element('copy-status').textContent = 'Source path copied.';
    element('copy-source').textContent = 'Copied';
  } catch {
    element('source').focus();
    element('source').select();
    element('copy-status').textContent = 'Path selected. Press Command C or Control C to copy.';
  }
});

function setTheme(theme) {
  document.documentElement.dataset.primerTheme = theme;
  element('theme').textContent = theme === 'dark' ? 'Light theme' : 'Dark theme';
  element('theme').setAttribute('aria-label', `Switch library to ${theme === 'dark' ? 'light' : 'dark'} theme`);
}
let theme = 'dark';
try { theme = localStorage.getItem('primer-study-theme') === 'light' ? 'light' : 'dark'; } catch { /* Local-file storage is optional. */ }
setTheme(theme);
element('theme').addEventListener('click', () => {
  const next = document.documentElement.dataset.primerTheme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  try { localStorage.setItem('primer-study-theme', next); } catch { /* Keep the current session usable. */ }
});
if (location.protocol !== 'file:') {
  element('docs').href = '../';
  element('docs').hidden = false;
}
window.addEventListener('hashchange', selectFromHash);

element('shell').hidden = false;
syncSidebar();
selectFromHash();
