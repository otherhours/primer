/* Plain-script model helpers keep the prototype usable from file://. */
globalThis.NotamiModel = (() => {
  const types = ['Note', 'Book', 'Person', 'Project'];
  function validate(data) {
    if (!data || data.version !== 1 || !Array.isArray(data.objects) || !Array.isArray(data.starred)) throw Error('Unsupported saved workspace');
    const ids = new Set();
    for (const o of data.objects) {
      if (!o || typeof o.id !== 'string' || !/^[A-Za-z0-9_-]+$/.test(o.id) || ids.has(o.id) || !types.includes(o.type) || typeof o.title !== 'string' || !o.title.trim() || typeof o.body !== 'string' || !o.properties || typeof o.properties !== 'object' || Array.isArray(o.properties) || !Object.values(o.properties).every(v => typeof v === 'string') || !Array.isArray(o.links)) throw Error('Invalid saved object');
      if (o.visited !== undefined && typeof o.visited !== 'string') throw Error('Invalid visit');
      ids.add(o.id);
    }
    for (const o of data.objects) for (const l of o.links) if (!l || !ids.has(l.to) || l.to === o.id || typeof l.label !== 'string' || !l.label.trim()) throw Error('Invalid saved connection');
    if (!data.starred.every(id => ids.has(id))) throw Error('Invalid shortcut');
    return data;
  }
  function incoming(objects, id) {
    return objects.flatMap(source => source.links.filter(link => link.to === id).map(link => ({source, label: link.label})));
  }
  function connect(objects, from, to, label) {
    const source = objects.find(o => o.id === from);
    const name = label.trim();
    if (!source || from === to || !objects.some(o => o.id === to) || !name) throw Error('Choose an object and name the connection.');
    if (source.links.some(l => l.to === to && l.label.toLowerCase() === name.toLowerCase())) throw Error('That connection already exists.');
    source.links.push({to, label: name});
  }
  function results(objects, {query = '', type = 'All', view = 'All', starred = [], sort = 'updated'} = {}) {
    const needle = query.trim().toLowerCase();
    const found = objects.filter(o => needle
      ? `${o.title} ${o.type} ${o.body} ${Object.values(o.properties).join(' ')}`.toLowerCase().includes(needle)
      : (type === 'All' || type === o.type) && (view !== 'Starred' || starred.includes(o.id)) && (view !== 'Recent' || Boolean(o.visited)));
    return found.sort((a,b) => sort === 'title' && !(view === 'Recent' && !needle) ? a.title.localeCompare(b.title) : String(view === 'Recent' && !needle ? b.visited : b.updated || b.date || '').localeCompare(String(view === 'Recent' && !needle ? a.visited : a.updated || a.date || '')));
  }
  return {validate, incoming, connect, results};
})();
