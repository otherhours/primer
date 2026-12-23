import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

export interface FocusProbeProps {
  label?: string;
  children: ReactNode;
}

interface ProbeState {
  focused: string;
  roleName: string;
  lastKey: string;
  stateLive: string;
}

const INITIAL_STATE: ProbeState = {
  focused: '—',
  roleName: '—',
  lastKey: '—',
  stateLive: '—',
};

const IMPLICIT_ROLES: Record<string, string> = {
  a: 'link',
  article: 'article',
  aside: 'complementary',
  button: 'button',
  details: 'group',
  dialog: 'dialog',
  footer: 'contentinfo',
  form: 'form',
  h1: 'heading',
  h2: 'heading',
  h3: 'heading',
  h4: 'heading',
  h5: 'heading',
  h6: 'heading',
  header: 'banner',
  li: 'listitem',
  main: 'main',
  nav: 'navigation',
  ol: 'list',
  option: 'option',
  output: 'status',
  section: 'region',
  select: 'combobox',
  summary: 'button',
  table: 'table',
  tbody: 'rowgroup',
  td: 'cell',
  textarea: 'textbox',
  th: 'columnheader',
  thead: 'rowgroup',
  tr: 'row',
  ul: 'list',
};

const STATE_ATTRS = [
  'aria-pressed',
  'aria-expanded',
  'aria-disabled',
  'aria-busy',
  'aria-invalid',
  'aria-selected',
  'aria-checked',
  'aria-sort',
  'aria-activedescendant',
  'disabled',
  'readonly',
] as const;

const PORTAL_SELECTOR = '[data-radix-portal], [role="dialog"], [role="alertdialog"], [role="listbox"], [role="menu"], [popover]';

let activeProbeId: string | null = null;

function cleanText(raw: string | null | undefined, max = 48): string {
  const normalized = (raw ?? '').replace(/\s+/g, ' ').trim();
  if (!normalized) return '';
  return normalized.length > max ? `${normalized.slice(0, max - 1)}…` : normalized;
}

function getImplicitRole(el: HTMLElement): string {
  const tag = el.tagName.toLowerCase();
  if (tag === 'input') {
    const type = (el as HTMLInputElement).type.toLowerCase();
    if (type === 'checkbox') return 'checkbox';
    if (type === 'radio') return 'radio';
    if (type === 'search') return 'searchbox';
    if (type === 'range') return 'slider';
    if (type === 'number') return 'spinbutton';
    if (type === 'button' || type === 'submit' || type === 'reset') return 'button';
    return 'textbox';
  }
  if (tag === 'a' && !el.hasAttribute('href')) return 'generic';
  if (tag === 'select' && (el as HTMLSelectElement).multiple) return 'listbox';
  return IMPLICIT_ROLES[tag] ?? tag;
}

function getAccessibleName(el: HTMLElement): string {
  const ariaLabel = el.getAttribute('aria-label');
  if (ariaLabel?.trim()) return cleanText(ariaLabel);

  const labelledBy = el.getAttribute('aria-labelledby');
  if (labelledBy) {
    const parts = labelledBy
      .trim()
      .split(/\s+/)
      .map(refId => document.getElementById(refId)?.textContent ?? '')
      .filter(Boolean);
    if (parts.length) return cleanText(parts.join(' '));
  }

  if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement) {
    if (el.labels && el.labels.length > 0) {
      const labelText = Array.from(el.labels)
        .map(node => node.textContent ?? '')
        .join(' ');
      if (labelText.trim()) return cleanText(labelText);
    }
    if (el instanceof HTMLInputElement && (el.type === 'button' || el.type === 'submit' || el.type === 'reset') && el.value) {
      return cleanText(el.value);
    }
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      if (el.placeholder) return cleanText(el.placeholder);
    }
  }

  const title = el.getAttribute('title');
  if (el instanceof HTMLSelectElement) {
    return title?.trim() ? cleanText(title) : '';
  }
  const inner = cleanText(el.textContent);
  if (inner) return inner;
  if (title?.trim()) return cleanText(title);
  return '';
}

function describeFocused(el: HTMLElement): string {
  const tag = el.tagName.toLowerCase();
  if (el.id) return `${tag}#${cleanText(el.id, 30)}`;
  const name = getAccessibleName(el);
  return name ? `${tag} "${cleanText(name, 28)}"` : tag;
}

function describeRoleName(el: HTMLElement): string {
  const role = el.getAttribute('role') || getImplicitRole(el);
  const name = getAccessibleName(el);
  return name ? `${role} · "${name}"` : role;
}

function describeStates(el: HTMLElement): string {
  const items: string[] = [];
  for (const attr of STATE_ATTRS) {
    if (!el.hasAttribute(attr)) continue;
    const val = el.getAttribute(attr);
    if (attr === 'disabled' || attr === 'readonly') {
      items.push(attr);
    } else if (val !== null && val !== '') {
      items.push(`${attr}=${val}`);
    }
  }
  return items.join(' ');
}

function formatKey(event: KeyboardEvent): string | null {
  const key = event.key;
  if (key === 'Shift' || key === 'Control' || key === 'Alt' || key === 'Meta') {
    return null;
  }
  const mods: string[] = [];
  if (event.ctrlKey) mods.push('Ctrl');
  if (event.metaKey) mods.push('Meta');
  if (event.altKey) mods.push('Alt');
  if (event.shiftKey && key.length !== 1) mods.push('Shift');
  const name = key === ' ' ? 'Space' : key;
  return mods.length ? `${mods.join('+')}+${name}` : name;
}

export function FocusProbe({ label = 'Interactive focus probe', children }: FocusProbeProps) {
  const probeId = useId();
  const stageRef = useRef<HTMLDivElement>(null);
  const focusedRef = useRef<HTMLElement | null>(null);
  const liveRef = useRef<string>('');
  const [readout, setReadout] = useState<ProbeState>(INITIAL_STATE);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    function composeStateLive(el: HTMLElement | null, liveText: string): string {
      const stateText = el ? describeStates(el) : '';
      if (stateText && liveText) return `${stateText} · live: "${liveText}"`;
      if (stateText) return stateText;
      if (liveText) return `live: "${liveText}"`;
      return '—';
    }

    function updateFromElement(el: HTMLElement) {
      focusedRef.current = el;
      setReadout(prev => ({
        focused: describeFocused(el),
        roleName: describeRoleName(el),
        lastKey: prev.lastKey,
        stateLive: composeStateLive(el, liveRef.current),
      }));
    }

    function isOwned(target: EventTarget | null): target is HTMLElement {
      if (!(target instanceof HTMLElement)) return false;
      if (stage!.contains(target)) {
        activeProbeId = probeId;
        return true;
      }
      if (activeProbeId === probeId && target.closest(PORTAL_SELECTOR)) {
        return true;
      }
      return false;
    }

    function onFocusIn(event: FocusEvent) {
      if (isOwned(event.target)) {
        updateFromElement(event.target);
      } else if (event.target instanceof HTMLElement && !event.target.closest(PORTAL_SELECTOR)) {
        if (activeProbeId === probeId) activeProbeId = null;
      }
    }

    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof HTMLElement && stage!.contains(event.target)) {
        activeProbeId = probeId;
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (!isOwned(event.target)) return;
      const keyLabel = formatKey(event);
      if (!keyLabel) return;
      setReadout(prev => ({
        ...prev,
        lastKey: keyLabel,
        stateLive: composeStateLive(event.target as HTMLElement, liveRef.current),
      }));
    }

    function onStateRefresh() {
      const el = focusedRef.current;
      if (!el || !el.isConnected) return;
      setReadout(prev => ({
        ...prev,
        focused: describeFocused(el),
        roleName: describeRoleName(el),
        stateLive: composeStateLive(el, liveRef.current),
      }));
    }

    function readLiveRegion(node: Node | null) {
      if (!node) return;
      const el = node instanceof HTMLElement ? node : node.parentElement;
      const region = el?.closest<HTMLElement>('[role="status"], [role="alert"], [aria-live]');
      if (!region) return;
      const belongs = stage!.contains(region) || (activeProbeId === probeId && Boolean(region.closest(PORTAL_SELECTOR)));
      if (!belongs) return;
      const text = cleanText(region.textContent, 48);
      if (text && text !== liveRef.current) {
        liveRef.current = text;
        setReadout(prev => ({
          ...prev,
          stateLive: composeStateLive(focusedRef.current, text),
        }));
      }
    }

    const observer = new MutationObserver(records => {
      let stateChanged = false;
      for (const record of records) {
        if (record.type === 'attributes') {
          if (record.target === focusedRef.current) stateChanged = true;
        } else {
          readLiveRegion(record.target);
        }
      }
      if (stateChanged) onStateRefresh();
    });

    observer.observe(stage, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...STATE_ATTRS, 'aria-label', 'role'],
    });

    // Observe portaled overlays (Radix Dialog/Menu/CommandPalette) while this probe is active.
    const portalObserver = new MutationObserver(records => {
      if (activeProbeId !== probeId) return;
      let stateChanged = false;
      for (const record of records) {
        const node = record.target;
        const el = node instanceof HTMLElement ? node : node.parentElement;
        if (!el || !el.closest(PORTAL_SELECTOR)) continue;
        if (record.type === 'attributes') {
          if (record.target === focusedRef.current) stateChanged = true;
        } else {
          readLiveRegion(node);
        }
      }
      if (stateChanged) onStateRefresh();
    });

    portalObserver.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...STATE_ATTRS, 'aria-label', 'role'],
    });

    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('click', onStateRefresh);
    document.addEventListener('input', onStateRefresh);
    document.addEventListener('change', onStateRefresh);

    return () => {
      observer.disconnect();
      portalObserver.disconnect();
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('click', onStateRefresh);
      document.removeEventListener('input', onStateRefresh);
      document.removeEventListener('change', onStateRefresh);
      if (activeProbeId === probeId) activeProbeId = null;
    };
  }, [probeId]);

  return (
    <div className="focus-probe" role="region" aria-label={label}>
      <div className="focus-probe-stage" ref={stageRef}>
        {children}
      </div>
      <div className="focus-probe-bar" aria-label="Focus and accessibility readout">
        <div className="focus-probe-cell">
          <span className="focus-probe-label">Focused</span>
          <span className="focus-probe-value" title={readout.focused}>{readout.focused}</span>
        </div>
        <div className="focus-probe-cell">
          <span className="focus-probe-label">Role / Name</span>
          <span className="focus-probe-value" title={readout.roleName}>{readout.roleName}</span>
        </div>
        <div className="focus-probe-cell">
          <span className="focus-probe-label">Last key</span>
          <span className="focus-probe-value" title={readout.lastKey}>{readout.lastKey}</span>
        </div>
        <div className="focus-probe-cell">
          <span className="focus-probe-label">State / Live</span>
          <span className="focus-probe-value" title={readout.stateLive}>{readout.stateLive}</span>
        </div>
      </div>
    </div>
  );
}
