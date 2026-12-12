// The editor offers only known options. Query strings are applied to selects
// before they can affect the preview URL or the generated example.
function updateExample(lab: HTMLElement, name: string, source: string, options: URLSearchParams) {
  const output = lab.querySelector<HTMLElement>('[data-configurable]');
  if (!output) return;
  const variant = options.get('variant');
  const size = options.get('size');
  const state = options.get('state');
  const attrs: string[] = [];
  if (name === 'button') {
    if (variant && variant !== 'default') attrs.push(`variant="${variant}"`);
    if (size && size !== 'base') attrs.push(`size="${size}"`);
    if (state === 'disabled' || state === 'loading') attrs.push(state);
    const label = variant === 'destructive' ? 'Delete view' : 'Save view';
    lab.querySelector('[data-usage] code')!.textContent = `<${['Button', ...attrs].join(' ')}>${label}</Button>`;
  } else if (name === 'input' && state !== 'editable') attrs.push(`state="${state}"`);
  else if (name === 'select' && state === 'disabled') attrs.push('disabled');
  else if (name === 'data-table' && state === 'empty') attrs.push('empty');

  // Reuse the actual preview's typed component. The exported wrapper is ready
  // to render with no consumer configuration, even for non-default states.
  const demo = source.replace('export function Example(', 'function Demo(');
  output.textContent = attrs.length
    ? `${demo.trimEnd()}\n\nexport function Example() {\n  return <Demo ${attrs.join(' ')} />;\n}\n`
    : source;
}

export function setupPlayground(lab: HTMLElement) {
  const name = lab.dataset.lab!;
  const frame = lab.querySelector('iframe')!;
  const canvas = frame.parentElement!;
  const viewport = canvas.parentElement!;
  const stage = lab.querySelector<HTMLElement>('[data-stage]')!;
  const expand = lab.querySelector<HTMLButtonElement>('[data-expand]')!;
  const open = lab.querySelector<HTMLAnchorElement>('[data-open]')!;
  const initialPreview = open.href;
  const controls = [...lab.querySelectorAll<HTMLSelectElement>('.options select')];
  const select = (key: string) => lab.querySelector<HTMLSelectElement>(`select[name="${key}"]`);
  const theme = select('theme')!;
  const width = select('width')!;
  const implementation = select('implementation');
  const zoom = select('zoom')!;
  const scope = select('install');
  const settings = [...controls, width, zoom, scope];
  const source = lab.querySelector('[data-configurable]')?.textContent || '';
  const html = lab.querySelector('[data-html]');
  const markup = html?.textContent || '';
  const tabs = [...lab.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const status = lab.querySelector<HTMLElement>(':scope > [role="status"]')!;

  function applyTheme() {
    const root = frame.contentDocument?.documentElement;
    if (root) root.dataset.primerTheme = theme.value;
  }
  frame.addEventListener('load', applyTheme);

  // Individual specimens sit in the middle of their document. The workspace
  // and table start with navigation and row labels at the leading edge.
  const origin = viewport.dataset.align === 'center' ? 0.5 : 0;
  const pan = lab.querySelector<HTMLElement>('[data-pan]')!;
  const left = pan.querySelector<HTMLButtonElement>('[data-left]')!;
  const right = pan.querySelector<HTMLButtonElement>('[data-right]')!;
  let position = origin;
  function panRange() {
    return viewport.scrollWidth - viewport.clientWidth;
  }
  function updatePan() {
    const range = panRange();
    if (!viewport.clientWidth || !range) return;
    position = Math.min(1, Math.max(0, viewport.scrollLeft / range));
    left.disabled = position === 0;
    right.disabled = position === 1;
  }
  function panTo(offset: number) {
    viewport.scrollLeft = offset;
    // A settings change can precede the browser's next scroll event.
    updatePan();
  }
  viewport.addEventListener('scroll', updatePan);
  left.addEventListener('click', () => panTo(viewport.scrollLeft - viewport.clientWidth / 2));
  right.addEventListener('click', () => panTo(viewport.scrollLeft + viewport.clientWidth / 2));
  pan.querySelector('[data-origin]')!.addEventListener('click', () => panTo(origin * panRange()));

  function sizePreview() {
    if (viewport.dataset.width !== width.value) position = origin;
    viewport.dataset.width = width.value;
    const auto = width.value === 'auto';
    lab.querySelector<HTMLElement>('[data-zoom]')!.hidden = auto;
    if (auto) canvas.style.width = '';
    if (!viewport.clientWidth || !frame.offsetWidth) return;
    const scale = auto ? 1 : zoom.value === 'fit'
      ? Math.min(1, viewport.clientWidth / frame.offsetWidth)
      : Number(zoom.value) / 100;
    if (!auto) canvas.style.width = frame.offsetWidth * scale + 'px';
    frame.style.transform = `scale(${scale})`;
    frame.style.height = 100 / scale + '%';
    const range = panRange();
    pan.hidden = range === 0;
    viewport.tabIndex = range > 0 ? 0 : -1;
    // Keep a deliberate pan through changes of theme, tab, scale and size.
    panTo(position * range);
  }
  new ResizeObserver(sizePreview).observe(viewport);
  expand.hidden = !document.fullscreenEnabled;
  expand.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === stage) await document.exitFullscreen();
      else await stage.requestFullscreen();
    } catch {
      status.textContent = 'Full screen is unavailable. Use Open preview instead.';
      open.focus();
    }
  });
  stage.addEventListener('fullscreenchange', () => {
    expand.textContent = document.fullscreenElement === stage ? 'Exit full screen' : 'Full screen';
    expand.focus();
  });

  const base = new URL(lab.dataset.base!, location.origin);
  const related = new Set(['dialog', 'popover', 'dropdown-menu'].map(slug => new URL(`components/${slug}/`, base).href));
  const destinations = implementation ? [...document.links].filter(link => related.has(link.href)) : [];
  function showImplementation(id: string) {
    if (!implementation) return;
    for (const panel of lab.querySelectorAll<HTMLElement>('[data-implementation]')) {
      panel.hidden = panel.dataset.implementation !== id;
    }
    for (const section of document.querySelectorAll<HTMLElement>('[data-api]')) {
      section.hidden = section.dataset.api !== id;
      const heading = section.querySelector('h2')!;
      for (const link of document.querySelectorAll<HTMLAnchorElement>(`a[href="#${heading.id}"]`)) {
        if (!section.contains(link)) link.hidden = section.hidden;
      }
    }
    for (const link of destinations) {
      link.setAttribute('href', link.pathname + (id === 'web' ? '?implementation=web' : ''));
    }
  }

  function syncUrl() {
    const url = new URL(location.href);
    for (const control of settings) {
      if (!control) continue;
      const inactive = (control === zoom && width.value === 'auto') || (control === scope && implementation?.value === 'web');
      if (inactive || control.selectedIndex === 0) url.searchParams.delete(control.name);
      else url.searchParams.set(control.name, control.value);
    }
    history.replaceState(history.state, '', url);
  }

  function render(refreshFrame: boolean) {
    const id = implementation?.value || 'react';
    showImplementation(id);
    const url = new URL(initialPreview);
    if (implementation) url.pathname = implementation.selectedOptions[0].dataset.path!;
    for (const control of controls) {
      if (control !== implementation) url.searchParams.set(control.name, control.value);
    }
    open.href = url.href;
    if (refreshFrame) frame.contentWindow!.location.replace(url.href);
    else applyTheme();
    sizePreview();
    if (scope) {
      const panel = scope.closest('.install')!;
      panel.querySelector('code')!.textContent = scope.selectedOptions[0].dataset.command!;
      panel.querySelector<HTMLElement>('[data-helpers]')!.hidden = scope.value !== 'component';
    }
    if (html) html.textContent = markup.replace('data-primer-theme="system"', `data-primer-theme="${theme.value}"`);
    updateExample(lab, name, source, url.searchParams);
  }

  function activate(tab: HTMLButtonElement) {
    for (const item of tabs) {
      const active = tab === item;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')!)!.hidden = !active;
    }
    if (tab.id === 'preview') sizePreview();
  }
  // Let the destination declare its implementation. Public API headings can
  // change without keeping a parallel list of fragment names in this script.
  const linkedElement = () => document.getElementById(location.hash.slice(1));
  function restore() {
    const target = linkedElement();
    const api = target?.closest<HTMLElement>('[data-api]')?.dataset.api;
    const params = new URLSearchParams(location.search);
    if (implementation && api) params.set(implementation.name, api);
    let refresh = false;
    for (const control of settings) {
      if (!control) continue;
      const previous = control.value;
      control.value = params.get(control.name) ?? '';
      if (control.selectedIndex < 0) control.selectedIndex = 0;
      if (previous !== control.value && control !== theme && control !== width && control !== zoom && control !== scope) refresh = true;
    }
    activate(tabs.find(tab => tab === target) || tabs[0]);
    render(refresh);
    // Links into an API section can start without an implementation query.
    // Keep that choice when the reader visits a second heading on the page.
    if (implementation && api) syncUrl();
  }
  restore();
  window.addEventListener('hashchange', restore);

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => {
      activate(tab);
      const url = new URL(location.href);
      url.hash = index === 0 ? '' : tab.id;
      history.replaceState(history.state, '', url);
      syncUrl();
    });
    tab.addEventListener('keydown', event => {
      const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const target = tabs[(next + tabs.length) % tabs.length];
      target.focus();
      target.click();
    });
  }
  for (const control of settings) {
    control?.addEventListener('change', () => {
      if (control === implementation && linkedElement()?.closest('[data-api]')) {
        history.replaceState(history.state, '', location.pathname + location.search);
      }
      if (control === width && width.value === 'auto') zoom.selectedIndex = 0;
      render(control !== theme && control !== width && control !== zoom && control !== scope);
      syncUrl();
    });
  }
  lab.querySelector('[data-reset]')!.addEventListener('click', () => {
    for (const control of settings) if (control) control.selectedIndex = 0;
    tabs[0].click();
    render(true);
    status.textContent = 'Preview reset.';
  });
  for (const button of lab.querySelectorAll<HTMLButtonElement>('[data-copy], [data-share]')) {
    const label = button.textContent;
    let timeout: number;
    button.addEventListener('click', async () => {
      const code = button.closest('.snippet')?.querySelector('code');
      try {
        await navigator.clipboard.writeText(code?.textContent ?? location.href);
        status.textContent = code ? 'Code copied.' : 'Playground link copied.';
        button.textContent = 'Copied';
      } catch {
        if (code) {
          const range = document.createRange();
          range.selectNodeContents(code);
          getSelection()?.removeAllRanges();
          getSelection()?.addRange(range);
          button.textContent = 'Selected';
          status.textContent = 'Use Copy to copy the selected code.';
        } else {
          window.prompt('Copy the playground link', location.href);
        }
      }
      clearTimeout(timeout);
      timeout = window.setTimeout(() => { button.textContent = label; status.textContent = ''; }, 2200);
    });
  }
}
