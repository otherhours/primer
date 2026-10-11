const {studies, questions} = globalThis.primerPrototypeLibrary;
const element = id => document.getElementById(id);
const groups = [...new Set(studies.map(study => study.group))];
let selectedStudy;

for (const group of groups) {
  element('collection').add(new Option(group, group));
}

function matchesLifecycle(study, lifecycle) {
  if (!lifecycle) return true;
  if (lifecycle === 'current') return study.lifecycle !== 'archived';
  return study.lifecycle === lifecycle;
}

function renderCatalog() {
  const query = element('search').value.trim().toLowerCase();
  const collection = element('collection').value;
  const lifecycle = element('lifecycle').value;
  const matches = studies.filter(study =>
    (!collection || study.group === collection) &&
    matchesLifecycle(study, lifecycle) &&
    [study.name, study.note, study.group, study.stage].join(' ').toLowerCase().includes(query)
  );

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
      note.textContent = study.note;
      const stage = document.createElement('small');
      stage.className = 'study-stage';
      stage.textContent = study.stage;
      link.append(title, note, stage);
      section.append(link);
    }
    element('catalog').append(section);
  }

  if (!matches.length) {
    const empty = document.createElement('p');
    empty.className = 'empty primer-small';
    empty.textContent = 'No studies match these filters.';
    element('catalog').append(empty);
  }
  element('result-count').textContent = `${matches.length} of ${studies.length} studies`;
}

function selectStudy(study) {
  selectedStudy = study;
  const review = questions[study.group];
  element('preview-title').textContent = study.name;
  element('preview-collection').textContent = `${study.group} · ${study.stage}`;
  element('preview-note').textContent = study.note;
  element('open').href = study.url;
  element('frame').title = `${study.name} · ${study.group}`;
  element('frame').src = study.url;
  element('review-question').textContent = review.question;
  element('review-try').textContent = review.try;
  element('review-limit').textContent = review.limit;
  document.title = `${study.name} · Primer studies`;
  renderCatalog();
}

function selectFromHash() {
  const id = decodeURIComponent(location.hash.slice(1).split('&')[0]);
  selectStudy(studies.find(study => study.id === id) || studies[0]);
}

element('catalog').addEventListener('click', event => {
  const link = event.target.closest('[data-study]');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  if (location.hash === `#${link.dataset.study}`) {
    selectStudy(studies.find(study => study.id === link.dataset.study));
  } else {
    location.hash = link.dataset.study;
  }
});

element('search').addEventListener('input', renderCatalog);
element('collection').addEventListener('change', renderCatalog);
element('lifecycle').addEventListener('change', renderCatalog);
element('reload').addEventListener('click', () => {
  element('frame').src = selectedStudy.url;
});
element('viewport').addEventListener('click', () => {
  const narrow = element('preview').classList.toggle('narrow');
  element('viewport').setAttribute('aria-pressed', String(narrow));
  element('viewport').textContent = narrow ? 'Wide view' : 'Narrow view';
});
window.addEventListener('hashchange', selectFromHash);

element('shell').hidden = false;
selectFromHash();
