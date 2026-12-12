type Hit = { url: string; meta: { title?: string }; excerpt: string;
  sub_results?: { url: string; title: string; excerpt: string }[] };
type Match = { href: string; group: string; title: string; excerpt?: string };
type Pagefind = { search: (query: string) => Promise<{ results: { data: () => Promise<Hit> }[] }> };

const base = import.meta.env.BASE_URL;
const initialLimit = 8;

// Only offer same-site pages. Resolve previously visited URLs through the actual
// sidebar so stale or edited storage cannot create links or labels.
function recentPages(pages: Map<string, Match>) {
  const key = 'primer:recent:' + base;
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) || '[]');
    const paths = Array.isArray(stored)
      ? stored.filter(path => pages.has(path) && path !== location.pathname).slice(0, 5)
      : [];
    if (pages.has(location.pathname)) {
      localStorage.setItem(key, JSON.stringify([location.pathname, ...paths]));
    }
    return paths.map(path => pages.get(path)!);
  } catch { return []; }
}

function match(hit: Hit, query: string, pages: Map<string, Match>): Match[] {
  const url = new URL(hit.url, location.href);
  if (url.origin !== location.origin || !url.pathname.startsWith(base)) return [];
  const page = pages.get(url.pathname);
  let title = hit.meta.title || page?.title;
  if (!title) return [];
  let excerpt = hit.excerpt;
  // Keep title matches at the page top. For body matches target the closest
  // indexed heading, retaining the validated page path and only adding its hash.
  if (!title.toLowerCase().includes(query.toLowerCase())) {
    const sections = hit.sub_results?.filter(s => s.url.includes('#') && !s.url.endsWith('#_top'));
    const section = sections?.find(s => s.title.toLowerCase().includes(query.toLowerCase())) ?? sections?.[0];
    if (section) {
      url.hash = new URL(section.url, url).hash;
      title += ' › ' + section.title;
      excerpt = section.excerpt;
    }
  }
  return [{ href: url.href, title, group: page?.group ?? 'More documentation', excerpt }];
}

function option(item: Match, index: number) {
  const link = document.createElement('a');
  link.href = item.href;
  link.id = 'docs-result-' + index;
  link.tabIndex = -1;
  link.setAttribute('role', 'option');
  link.setAttribute('aria-selected', 'false');
  link.setAttribute('aria-label', item.title);
  const title = document.createElement('strong');
  title.textContent = item.title;
  link.append(title);
  if (item.excerpt) {
    const excerpt = document.createElement('span');
    // Keep Pagefind's highlights without interpreting the indexed text as HTML.
    item.excerpt.split(/<\/?mark>/g).forEach((part, i) => {
      const text = part.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
      if (i % 2) {
        const mark = document.createElement('mark');
        mark.textContent = text;
        excerpt.append(mark);
      } else excerpt.append(text);
    });
    link.append(excerpt);
  }
  return link;
}

export function initSearch(root: HTMLElement) {
  const input = root.querySelector('input')!;
  const results = root.querySelector<HTMLElement>('#docs-search-results')!;
  const panel = root.querySelector<HTMLElement>('.search-results')!;
  const count = root.querySelector<HTMLElement>('.search-count')!;
  const status = root.querySelector<HTMLElement>('.search-message')!;
  const more = root.querySelector<HTMLButtonElement>('.search-more')!;
  if (/Mac|iPhone|iPad/.test(navigator.platform)) root.querySelector('kbd')!.textContent = '⌘ K';

  const pages = new Map<string, Match>();
  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-doc-group] a[href]')) {
    if (link.origin !== location.origin || !link.pathname.startsWith(base)) continue;
    const group = link.closest<HTMLElement>('[data-doc-group]')!.dataset.docGroup!;
    pages.set(link.pathname, { href: link.href, title: link.textContent!.trim(), group });
  }
  const recent = recentPages(pages);
  let generation = 0;
  let links: HTMLAnchorElement[] = [];
  let selected = -1;
  function display(message: string, matches: Match[] = [], total = matches.length) {
    const groups = new Map<string, HTMLElement>();
    results.replaceChildren();
    for (const [index, item] of matches.entries()) {
      let group = groups.get(item.group);
      if (!group) {
        group = document.createElement('div');
        group.setAttribute('role', 'group');
        group.setAttribute('aria-label', item.group);
        const heading = document.createElement('small');
        heading.textContent = item.group;
        heading.setAttribute('aria-hidden', 'true');
        group.append(heading);
        results.append(group);
        groups.set(item.group, group);
      }
      group.append(option(item, index));
    }
    links = [...results.querySelectorAll('a')];
    selected = -1;
    results.hidden = !links.length;
    more.hidden = total <= matches.length;
    more.textContent = 'Show all ' + total + ' results';
    input.removeAttribute('aria-activedescendant');
    input.setAttribute('aria-expanded', String(links.length > 0));
    count.textContent = status.textContent = message;
    panel.hidden = !message;
    panel.scrollTop = 0;
  }

  function hide() {
    generation++;
    display('');
  }
  async function search(all = false) {
    const current = ++generation;
    const query = input.value.trim();
    if (!query) return display(recent.length ? 'Recently visited' : '', recent);
    display('Searching…');
    try {
      const url = base + 'pagefind/pagefind.js';
      const pagefind: Pagefind = await import(/* @vite-ignore */ url);
      const { results: hits } = await pagefind.search(query);
      if (current !== generation) return;
      const batch = all ? hits : hits.slice(0, initialLimit);
      const data = await Promise.all(batch.map(hit => hit.data()));
      if (current !== generation) return;
      const options = data.flatMap(hit => match(hit, query, pages));
      const total = options.length + hits.length - batch.length;
      if (!total) display('No results. Try a different term.');
      else if (options.length < total) display('Showing ' + options.length + ' of ' + total + ' results', options, total);
      else display(total === 1 ? '1 result' : total + ' results', options);
    } catch {
      if (current === generation) display('Search is temporarily unavailable. Try again.');
    }
  }

  input.addEventListener('input', () => search());
  input.addEventListener('focus', () => { if (panel.hidden) search(); });
  input.addEventListener('click', () => { if (panel.hidden) search(); });
  more.addEventListener('click', () => {
    input.focus({preventScroll: true});
    search(true);
  });
  root.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      input.focus({preventScroll: true});
      hide();
    } else if (event.target !== input) return;
    else if (panel.hidden && (event.key === 'ArrowDown' || event.key === 'Enter')) {
      event.preventDefault();
      search();
    } else if (links.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      const next = event.key === 'ArrowDown' ? selected + 1 : (selected < 0 ? -1 : selected - 1);
      selected = (next + links.length) % links.length;
      links.forEach((link, i) => link.setAttribute('aria-selected', String(i === selected)));
      input.setAttribute('aria-activedescendant', links[selected].id);
      links[selected].scrollIntoView({ block: 'nearest', behavior: 'instant' });
    } else if (links.length && event.key === 'Enter') {
      event.preventDefault();
      links[Math.max(0, selected)].click();
    }
  });
  // Allow pointer activation to finish before the search field loses focus.
  panel.addEventListener('mousedown', event => {
    if (event.button === 0 && event.target instanceof Element && event.target.closest('a, button')) {
      event.preventDefault();
    }
  });
  results.addEventListener('click', event => {
    if (!(event.target instanceof Element) || !event.target.closest('a')) return;
    // Let native link activation run before clearing the list. Also close the
    // narrow drawer when the destination is a heading on this page.
    requestAnimationFrame(() => {
      const drawer = root.closest('.workspace-sidebar.is-open');
      drawer?.querySelector<HTMLButtonElement>('.workspace-close')?.click();
      hide();
    });
  });
  root.addEventListener('focusout', event => {
    if (!(event.relatedTarget instanceof Node && root.contains(event.relatedTarget))) hide();
  });
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.shiftKey ||
        !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
    if (document.fullscreenElement || document.querySelector('dialog:modal')) return;
    event.preventDefault();
    if (input.closest('[inert]')) document.querySelector<HTMLButtonElement>('.workspace-toggle')?.click();
    if (document.activeElement === input && panel.hidden) search();
    input.focus();
    input.select();
  });
}
