import { componentTerms, normalize } from './component-search';
import type { Identifiers } from '../pages/identifiers.json';

type Hit = { url: string; meta: { title?: string }; excerpt: string;
  sub_results?: { url: string; title: string; excerpt: string }[] };
type Match = { href: string; group: string; title: string; excerpt?: string };
type Pagefind = { search: (query: string) => Promise<{ results: { data: () => Promise<Hit> }[] }> };

const base = import.meta.env.BASE_URL;
const initialLimit = 8;

// Fetch this small index once, and only for identifier-shaped searches. Pagefind
// splits punctuation, so a CSS variable can otherwise match dozens of pages.
let identifierIndex: Promise<Identifiers> | undefined;
async function identifierMatch(query: string): Promise<Match | undefined> {
  const key = query.toLowerCase().replace(/^var\((--[\w-]+)\)$/, '$1');
  if (!key.startsWith('@primer') && !key.includes('.') && !key.includes('-primer-')) return;
  identifierIndex ??= fetch(base + 'identifiers.json').then(response => {
    if (!response.ok) throw new Error('Missing identifier index');
    return response.json();
  });
  const { tokens, items } = await identifierIndex;
  const item = items.find(entry => entry.id === key);
  if (item) {
    const slug = item.id.split('/')[1];
    const web = item.id.startsWith('@primer-web/');
    const url = new URL(base + (item.component ? 'components/' + encodeURIComponent(slug) + '/' : 'registry/'), location.href);
    if (web || item.component) url.searchParams.set('implementation', web ? 'web' : 'react');
    if (!item.component) url.searchParams.set('item', slug);
    return { href: url.href, title: item.title + ' · ' + item.id, group: item.component ? 'Components' : 'Registry' };
  }
  // Some retired names share a CSS variable with the current role.
  const token = tokens.find(t => t.name.toLowerCase() === key) ??
    tokens.find(t => t.migration === undefined && (t.css === key || t.utility === key)) ??
    tokens.find(t => t.css === key);
  if (!token) return;
  const url = new URL(base + 'tokens/explorer/', location.href);
  url.searchParams.set('token', token.name);
  const retired = token.migration !== undefined;
  return {
    href: url.href, group: 'Design tokens', title: token.name + (retired ? ' · Deprecated' : ''),
    excerpt: retired ? (token.migration ? 'Use ' + token.migration : 'Choose a semantic role')
      : [token.css, token.utility].filter(Boolean).join(' · '),
  };
}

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
  const components = new Map<string, Match>();
  for (const [path, page] of pages) {
    const slug = path.slice(base.length).match(/^components\/([\w-]+)\/$/)?.[1];
    if (slug) for (const term of componentTerms(slug, page.title)) components.set(term, page);
  }
  const recent = recentPages(pages);
  let generation = 0;
  let openOnLoad = -1;
  let loading = false;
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
    loading = false;
    if (openOnLoad === generation && document.activeElement === input) links[0]?.click();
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
    loading = true;
    try {
      const exact = await identifierMatch(query).catch(() => {
        identifierIndex = undefined; // Allow a later retry. Full-text search still works.
        return undefined;
      });
      if (current !== generation) return;
      if (exact) return display('1 result', [exact]);
      const component = components.get(normalize(query));
      const url = base + 'pagefind/pagefind.js';
      const pagefind: Pagefind = await import(/* @vite-ignore */ url);
      const { results: hits } = await pagefind.search(query);
      if (current !== generation) return;
      const batch = all ? hits : hits.slice(0, initialLimit);
      const data = await Promise.all(batch.map(hit => hit.data()));
      if (current !== generation) return;
      let options = data.flatMap(hit => match(hit, query, pages));
      let remaining = hits.length - batch.length;
      if (component) {
        const path = new URL(component.href).pathname;
        const isComponent = (option: Match) => new URL(option.href).pathname === path;
        // An alias can match the component below the first page of prose.
        // Resolve only that ambiguous case before reporting a deduplicated total.
        if (remaining && !options.some(isComponent)) {
          const tail = await Promise.all(hits.slice(initialLimit).map(hit => hit.data()));
          if (current !== generation) return;
          options.push(...tail.flatMap(hit => match(hit, query, pages)));
          remaining = 0;
        }
        options = [component, ...options.filter(option => !isComponent(option))];
      }
      const total = options.length + remaining;
      if (!all) options = options.slice(0, initialLimit);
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
    } else if (loading && event.key === 'Enter') {
      event.preventDefault();
      openOnLoad = generation;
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
