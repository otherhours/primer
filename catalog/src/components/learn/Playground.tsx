import React, {
  Component,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { transform } from 'sucrase';
import { CopyButton } from './CopyButton';
import { LIVE_SCOPE } from './live-scope';
import './learn.css';

export interface PlaygroundTokenRef {
  name: string;
  css?: string;
}

export interface PlaygroundProps {
  mode?: 'live' | 'lab';
  title?: string;
  task?: string;
  base?: string;
  tall?: boolean;
  // Live mode props
  code?: string;
  language?: 'tsx' | 'html';
  // Lab mode props
  componentName?: string;
  hasWeb?: boolean;
  variants?: string[];
  sizes?: string[];
  states?: string[];
  usageReact?: string;
  sourceReact?: string;
  usageWeb?: string;
  sourceWeb?: string;
  tokens?: PlaygroundTokenRef[];
  keyboardNote?: string;
  behaviorNote?: string;
  responsiveNote?: string;
  // Shared install bar
  installReact?: string;
  installWeb?: string;
}

type LabTabId = 'preview' | 'usage' | 'source' | 'tokens' | 'a11y';
type LabTheme = 'system' | 'light' | 'dark';
type LabWidth = 'auto' | 'mobile' | 'desktop';
type Implementation = 'react' | 'web';

const LAB_TABS: ReadonlyArray<{ id: LabTabId; label: string }> = [
  { id: 'preview', label: 'Preview' },
  { id: 'usage', label: 'Usage' },
  { id: 'source', label: 'Source' },
  { id: 'tokens', label: 'Tokens' },
  { id: 'a11y', label: 'A11y' },
];

function normalizeBase(raw?: string): string {
  const value = raw || '/';
  return value.endsWith('/') ? value : `${value}/`;
}

function titleCase(value: string): string {
  return value ? value[0].toUpperCase() + value.slice(1) : value;
}

function syncDocumentTheme(targetDoc: Document | null | undefined, overrideTheme?: LabTheme) {
  if (!targetDoc?.documentElement) return;
  const hostRoot = document.documentElement;
  const theme =
    overrideTheme && overrideTheme !== 'system'
      ? overrideTheme
      : hostRoot.dataset.primerTheme || 'system';
  targetDoc.documentElement.dataset.primerTheme = theme;
  const accent = hostRoot.dataset.primerAccent;
  if (accent) {
    targetDoc.documentElement.dataset.primerAccent = accent;
  } else {
    delete targetDoc.documentElement.dataset.primerAccent;
  }
}

function buildHtmlSrcDoc(rawSource: string, base: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const tokensHref = `${origin}${base}dist/tokens.css`;
  const typeHref = `${origin}${base}styles/type.css`;
  const controlsHref = `${origin}${base}styles/controls.css`;
  const hostTheme =
    typeof document !== 'undefined' ? document.documentElement.dataset.primerTheme || 'system' : 'system';
  const hostAccent =
    typeof document !== 'undefined' ? document.documentElement.dataset.primerAccent || '' : '';
  const accentAttr = hostAccent ? ` data-primer-accent="${hostAccent}"` : '';
  const styles = `<link rel="stylesheet" href="${tokensHref}">\n<link rel="stylesheet" href="${typeHref}">\n<link rel="stylesheet" href="${controlsHref}">`;

  const trimmed = rawSource.trim();
  if (/^<!doctype\s+html/i.test(trimmed) || /^<html[\s>]/i.test(trimmed)) {
    if (/<head[^>]*>/i.test(rawSource)) {
      return rawSource.replace(/<head([^>]*)>/i, `<head$1>\n${styles}\n`);
    }
    return `${styles}\n${rawSource}`;
  }

  return `<!doctype html>
<html lang="en" data-primer-theme="${hostTheme}"${accentAttr}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${styles}
  <style>
    body.primer {
      margin: 0;
      min-height: 100dvh;
      padding: var(--primer-space-large-100);
      background: var(--primer-color-background-base);
      color: var(--primer-color-text-base);
      font-family: var(--primer-font-body);
    }
  </style>
</head>
<body class="primer">
${rawSource}
</body>
</html>`;
}

function stripStaticImports(source: string): string {
  return source.replace(
    /^[ \t]*import\s+(?:type\s+)?(?:(?:\*\s+as\s+[A-Za-z_$][\w$]*|[A-Za-z_$][\w$]*(?:\s*,\s*\{[^}]*\})?|\{[^}]*\})\s+from\s+)?['"][^'"]+['"];?[ \t]*$/gm,
    '',
  );
}

function hasTopLevelReturn(source: string): boolean {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    const next = source[i + 1];

    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i += 1;
      }
      continue;
    }
    if (inSingle) {
      if (ch === '\\') i += 1;
      else if (ch === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      if (ch === '\\') i += 1;
      else if (ch === '"') inDouble = false;
      continue;
    }
    if (inTemplate) {
      if (ch === '\\') i += 1;
      else if (ch === '`') inTemplate = false;
      continue;
    }

    if (ch === '/' && next === '/') {
      inLineComment = true;
      i += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      i += 1;
      continue;
    }
    if (ch === "'") {
      inSingle = true;
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      continue;
    }
    if (ch === '`') {
      inTemplate = true;
      continue;
    }

    if (ch === '{' || ch === '(' || ch === '[') {
      depth += 1;
    } else if (ch === '}' || ch === ')' || ch === ']') {
      depth = Math.max(0, depth - 1);
    } else if (
      depth === 0 &&
      source.startsWith('return', i) &&
      (i === 0 || !/[\w$.]/.test(source[i - 1])) &&
      !/[\w$]/.test(source[i + 6] ?? '')
    ) {
      return true;
    }
  }
  return false;
}

function normalizeTsxSnippet(raw: string): string {
  const withoutImports = stripStaticImports(raw).trim();
  if (!withoutImports) return 'return null;';

  const defaultFnMatch = withoutImports.match(
    /^[ \t]*export\s+default\s+(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/m,
  );
  if (defaultFnMatch) {
    const fnName = defaultFnMatch[1];
    const body = withoutImports
      .replace(/^[ \t]*export\s+default\s+/m, '')
      .replace(/^[ \t]*export\s+(?=(?:async\s+)?function|const|let|var|class|type|interface)/gm, '');
    return `${body}\nreturn typeof ${fnName} !== 'undefined' ? ${fnName} : undefined;`;
  }

  const defaultClassMatch = withoutImports.match(/^[ \t]*export\s+default\s+class\s+([A-Za-z_$][\w$]*)/m);
  if (defaultClassMatch) {
    const clsName = defaultClassMatch[1];
    const body = withoutImports
      .replace(/^[ \t]*export\s+default\s+/m, '')
      .replace(/^[ \t]*export\s+(?=(?:async\s+)?function|const|let|var|class|type|interface)/gm, '');
    return `${body}\nreturn typeof ${clsName} !== 'undefined' ? ${clsName} : undefined;`;
  }

  if (/^[ \t]*export\s+default\s+/m.test(withoutImports)) {
    const body = withoutImports
      .replace(/^[ \t]*export\s+default\s+/m, 'const __primer_default__ = ')
      .replace(/^[ \t]*export\s+(?=(?:async\s+)?function|const|let|var|class|type|interface)/gm, '');
    return `${body}\nreturn __primer_default__;`;
  }

  const body = withoutImports.replace(
    /^[ \t]*export\s+(?=(?:async\s+)?function|const|let|var|class|type|interface)/gm,
    '',
  );

  if (body.startsWith('<')) {
    return `return function __PrimerPreview() {\n  return (\n${body}\n  );\n};`;
  }

  if (hasTopLevelReturn(body)) {
    return `return function __PrimerPreview() {\n${body}\n};`;
  }

  const declared =
    body.match(/^[ \t]*(?:function|const|let|class)\s+(App|Example|Demo)\b/m)?.[1] ??
    body.match(/^[ \t]*(?:function|const|let|class)\s+([A-Z][\w$]*)\b/m)?.[1];
  if (declared) {
    return `${body}\nreturn typeof ${declared} !== 'undefined' ? ${declared} : undefined;`;
  }

  return `return (\n${body}\n);`;
}

function compileTsxToComponent(
  rawSource: string,
): { component: React.ComponentType | null; error: string | null } {
  const trimmed = rawSource.trim();
  if (!trimmed) return { component: null, error: null };

  try {
    const normalized = normalizeTsxSnippet(rawSource);
    const transformed = transform(normalized, {
      transforms: ['jsx', 'typescript'],
      jsxRuntime: 'classic',
      production: false,
    }).code;

    const scopeKeys = Object.keys(LIVE_SCOPE);
    const scopeValues = scopeKeys.map(key => LIVE_SCOPE[key as keyof typeof LIVE_SCOPE]);
    const factory = new Function(...scopeKeys, `"use strict";\n${transformed}`);
    const result = factory(...scopeValues);

    if (typeof result === 'function') {
      return { component: result as React.ComponentType, error: null };
    }
    if (React.isValidElement(result) || result === null || typeof result === 'string' || typeof result === 'number') {
      const ElementWrapper: React.ComponentType = () => <>{result}</>;
      return { component: ElementWrapper, error: null };
    }

    return {
      component: null,
      error: 'Export a default component (export default function App() { ... }) or return JSX.',
    };
  } catch (err) {
    return {
      component: null,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

interface ErrorBoundaryProps {
  resetKey: number;
  onError: (message: string | null) => void;
  children: ReactNode;
}

interface ErrorBoundaryState {
  message: string | null;
}

class PlaygroundErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { message: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { message: error.message || String(error) };
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    this.props.onError(error.message || String(error));
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.message !== null) {
      this.setState({ message: null });
      this.props.onError(null);
    }
  }

  render() {
    if (this.state.message !== null) return null;
    return this.props.children;
  }
}

function LivePlayground({
  title,
  task,
  base,
  code = '',
  language = 'tsx',
  installReact,
  installWeb,
}: Pick<PlaygroundProps, 'title' | 'task' | 'base' | 'code' | 'language' | 'installReact' | 'installWeb'>) {
  const normalizedBase = normalizeBase(base);
  const [source, setSource] = useState(code);
  const [debouncedHtml, setDebouncedHtml] = useState(code);
  const [hostThemeKey, setHostThemeKey] = useState('');
  const [compiled, setCompiled] = useState<{
    component: React.ComponentType | null;
    version: number;
  }>({ component: null, version: 0 });
  const [compileError, setCompileError] = useState<string | null>(null);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const didMountRef = useRef(false);
  const resetBtnRef = useRef<HTMLButtonElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    setSource(code);
    setDebouncedHtml(code);
  }, [code]);

  // Compile TSX (immediate on first client render, 120ms debounce on edits).
  useEffect(() => {
    if (language !== 'tsx') return;

    const run = () => {
      const next = compileTsxToComponent(source);
      setCompileError(next.error);
      setRuntimeError(null);
      if (!next.error) {
        setCompiled(prev => ({ component: next.component, version: prev.version + 1 }));
      }
    };

    if (!didMountRef.current) {
      didMountRef.current = true;
      run();
      return;
    }

    const handle = window.setTimeout(run, 120);
    return () => window.clearTimeout(handle);
  }, [source, language]);

  // Debounce HTML srcdoc updates to avoid flickering on every keystroke.
  useEffect(() => {
    if (language !== 'html') return;
    const handle = window.setTimeout(() => setDebouncedHtml(source), 160);
    return () => window.clearTimeout(handle);
  }, [source, language]);

  // Keep HTML srcdoc iframe synced with host theme & accent (run immediately on mount!).
  useEffect(() => {
    if (language !== 'html') return;
    const sync = () => {
      syncDocumentTheme(iframeRef.current?.contentDocument);
      const root = document.documentElement;
      setHostThemeKey(`${root.dataset.primerTheme || 'system'}:${root.dataset.primerAccent || ''}`);
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-primer-theme', 'data-primer-accent'],
    });
    window.addEventListener('primer:themechange', sync);
    window.addEventListener('primer:accentchange', sync);
    return () => {
      observer.disconnect();
      window.removeEventListener('primer:themechange', sync);
      window.removeEventListener('primer:accentchange', sync);
    };
  }, [language]);

  const srcDoc = useMemo(() => {
    if (language !== 'html') return '';
    return buildHtmlSrcDoc(debouncedHtml, normalizedBase);
  }, [language, debouncedHtml, normalizedBase, hostThemeKey]);

  const handleReset = useCallback(() => {
    setSource(code);
    setDebouncedHtml(code);
    setCompileError(null);
    setRuntimeError(null);
    setStatusMessage('Playground reset to starter code.');
  }, [code]);

  const handleEditorKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      resetBtnRef.current?.focus();
      setStatusMessage('Exited editor to Reset button.');
    }
  };

  const activeError = compileError || runtimeError;
  const heading = title || (language === 'html' ? 'HTML playground' : 'Live playground');
  const PreviewComp = compiled.component;
  const editorRows = Math.max(8, Math.min(24, source.split('\n').length + 1));

  return (
    <section className="pg" aria-label={heading}>
      <div className="pg-bar">
        <div className="pg-bar-left">
          <span className="pg-title">{heading}</span>
        </div>
        <div className="pg-bar-right">
          <span className="pg-editor-hint">Esc exits editor</span>
          <button
            ref={resetBtnRef}
            type="button"
            className="pg-action-btn"
            onClick={handleReset}
          >
            Reset
          </button>
          <CopyButton text={source} ariaLabel={`Copy ${heading} code`} />
        </div>
      </div>

      {task && <p className="pg-task">{task}</p>}

      <div className="pg-split">
        <div className="pg-editor-pane">
          <textarea
            className="pg-editor"
            rows={editorRows}
            aria-label={`${heading} ${language.toUpperCase()} editor`}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            value={source}
            onChange={event => setSource(event.target.value)}
            onKeyDown={handleEditorKeyDown}
          />
        </div>
        <div className={`pg-preview-pane${language === 'html' ? ' is-flush' : ''}`}>
          {language === 'html' ? (
            <iframe
              ref={iframeRef}
              title={`${heading} preview`}
              srcDoc={srcDoc}
              onLoad={() => syncDocumentTheme(iframeRef.current?.contentDocument)}
            />
          ) : (
            <PlaygroundErrorBoundary
              resetKey={compiled.version}
              onError={message => setRuntimeError(message)}
            >
              {PreviewComp ? <PreviewComp /> : null}
            </PlaygroundErrorBoundary>
          )}
        </div>
      </div>

      {activeError && (
        <pre className="pg-error" role="alert">
          {activeError}
        </pre>
      )}

      {installReact && (
        <div className="pg-install">
          {installWeb && <span className="pg-install-label">React</span>}
          <code>{installReact}</code>
          <CopyButton text={installReact} ariaLabel="Copy React install command" />
        </div>
      )}

      {installWeb && (
        <div className="pg-install">
          <span className="pg-install-label">Web</span>
          <code>{installWeb}</code>
          <CopyButton text={installWeb} ariaLabel="Copy Web Component install command" />
        </div>
      )}

      <span className="pg-status-sr" role="status" aria-live="polite">
        {statusMessage}
      </span>
    </section>
  );
}

function LabPlayground({
  title,
  task,
  base,
  tall = false,
  componentName = 'workspace',
  hasWeb = false,
  variants,
  sizes,
  states,
  usageReact,
  sourceReact,
  usageWeb,
  sourceWeb,
  tokens = [],
  keyboardNote,
  behaviorNote,
  responsiveNote,
  installReact,
  installWeb,
}: Omit<PlaygroundProps, 'mode' | 'code' | 'language'>) {
  const normalizedBase = normalizeBase(base);
  const [tab, setTab] = useState<LabTabId>('preview');
  const [impl, setImpl] = useState<Implementation>('react');
  const [theme, setTheme] = useState<LabTheme>('system');
  const [variant, setVariant] = useState(variants?.[0] ?? '');
  const [size, setSize] = useState(sizes?.[0] ?? '');
  const [state, setState] = useState(states?.[0] ?? '');
  const [width, setWidth] = useState<LabWidth>('auto');
  const tabRefs = useRef<Partial<Record<LabTabId, HTMLButtonElement | null>>>({});
  const idPrefix = `pg-lab-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const initialThemeRef = useRef<LabTheme>(theme);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const effectiveImpl: Implementation = hasWeb ? impl : 'react';

  useEffect(() => {
    if (!hasWeb) return;
    const requested = new URLSearchParams(window.location.search).get('implementation');
    if (requested === 'web' || requested === 'react') {
      setImpl(requested);
    }
  }, [hasWeb]);

  const buildPreviewUrl = useCallback(
    (targetTheme: LabTheme) => {
      if (effectiveImpl === 'web') {
        const params = new URLSearchParams({ component: componentName, theme: targetTheme });
        return `${normalizedBase}web-preview/?${params.toString()}`;
      }
      const params = new URLSearchParams({ component: componentName, theme: targetTheme });
      if (variants?.length && variant) params.set('variant', variant);
      if (sizes?.length && size) params.set('size', size);
      if (states?.length && state) params.set('state', state);
      return `${normalizedBase}preview/?${params.toString()}`;
    },
    [normalizedBase, effectiveImpl, componentName, variants, variant, sizes, size, states, state],
  );

  // Keep iframe src independent of Theme changes so open dialogs/state survive theme switches.
  const iframeSrc = useMemo(() => buildPreviewUrl(initialThemeRef.current), [buildPreviewUrl]);
  const previewUrl = useMemo(() => buildPreviewUrl(theme), [buildPreviewUrl, theme]);

  useEffect(() => {
    const sync = () => syncDocumentTheme(iframeRef.current?.contentDocument, theme);
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-primer-theme', 'data-primer-accent'],
    });
    window.addEventListener('primer:themechange', sync);
    window.addEventListener('primer:accentchange', sync);
    return () => {
      observer.disconnect();
      window.removeEventListener('primer:themechange', sync);
      window.removeEventListener('primer:accentchange', sync);
    };
  }, [theme, iframeSrc]);

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const idx = LAB_TABS.findIndex(item => item.id === tab);
    let nextIdx = -1;
    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % LAB_TABS.length;
    else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + LAB_TABS.length) % LAB_TABS.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = LAB_TABS.length - 1;
    if (nextIdx < 0) return;

    event.preventDefault();
    const nextTab = LAB_TABS[nextIdx].id;
    setTab(nextTab);
    tabRefs.current[nextTab]?.focus();
  };

  const activeUsage = effectiveImpl === 'web' ? usageWeb : usageReact;
  const activeSource = effectiveImpl === 'web' ? sourceWeb : sourceReact;
  const activeInstall = effectiveImpl === 'web' ? installWeb : installReact;
  const frameIsTall = tall || ['workspace', 'dialog', 'command-palette'].includes(componentName);

  return (
    <section className="pg" data-lab={componentName} aria-label={title || `${componentName} playground`}>
      <div className="pg-bar">
        <div className="pg-bar-left">
          <div
            className="pg-tabs"
            role="tablist"
            aria-label={`${componentName} views`}
            onKeyDown={handleTabKeyDown}
          >
            {LAB_TABS.map(item => (
              <button
                key={item.id}
                ref={node => {
                  tabRefs.current[item.id] = node;
                }}
                id={`${idPrefix}-tab-${item.id}`}
                type="button"
                role="tab"
                className="pg-tab"
                aria-selected={tab === item.id}
                aria-controls={`${idPrefix}-panel-${item.id}`}
                tabIndex={tab === item.id ? 0 : -1}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="pg-bar-right">
          <a
            className="pg-action-btn"
            href={previewUrl}
            target="_blank"
            rel="noopener"
          >
            Open preview
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17 17 7" />
              <path d="M9 7h8v8" />
            </svg>
          </a>
        </div>
      </div>

      {task && <p className="pg-task">{task}</p>}

      <div className="pg-controls" role="group" aria-label="Preview controls">
        {hasWeb && (
          <label>
            Implementation
            <select
              value={effectiveImpl}
              onChange={event => setImpl(event.target.value as Implementation)}
            >
              <option value="react">React</option>
              <option value="web">Web Component</option>
            </select>
          </label>
        )}

        <label>
          Theme
          <select
            value={theme}
            onChange={event => setTheme(event.target.value as LabTheme)}
          >
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>

        {effectiveImpl === 'react' && variants && variants.length > 0 && (
          <label>
            Variant
            <select value={variant} onChange={event => setVariant(event.target.value)}>
              {variants.map(item => (
                <option key={item} value={item}>
                  {titleCase(item)}
                </option>
              ))}
            </select>
          </label>
        )}

        {effectiveImpl === 'react' && sizes && sizes.length > 0 && (
          <label>
            Size
            <select value={size} onChange={event => setSize(event.target.value)}>
              {sizes.map(item => (
                <option key={item} value={item}>
                  {titleCase(item)}
                </option>
              ))}
            </select>
          </label>
        )}

        {effectiveImpl === 'react' && states && states.length > 0 && (
          <label>
            State
            <select value={state} onChange={event => setState(event.target.value)}>
              {states.map(item => (
                <option key={item} value={item}>
                  {titleCase(item)}
                </option>
              ))}
            </select>
          </label>
        )}

        <label>
          Width
          <select value={width} onChange={event => setWidth(event.target.value as LabWidth)}>
            <option value="auto">Auto</option>
            <option value="mobile">Mobile (390px)</option>
            <option value="desktop">Desktop (1080px)</option>
          </select>
        </label>
      </div>

      <div
        id={`${idPrefix}-panel-preview`}
        role="tabpanel"
        aria-labelledby={`${idPrefix}-tab-preview`}
        hidden={tab !== 'preview'}
      >
        <div className="pg-stage">
          <div
            className={`pg-stage-frame${frameIsTall ? ' tall' : ''}`}
            data-width={width}
          >
            <iframe
              ref={iframeRef}
              title={`Interactive ${componentName.replaceAll('-', ' ')} ${effectiveImpl === 'web' ? 'Web Component' : 'React'} preview`}
              src={iframeSrc}
              onLoad={() => syncDocumentTheme(iframeRef.current?.contentDocument, theme)}
            />
          </div>
        </div>
      </div>

      <div
        id={`${idPrefix}-panel-usage`}
        role="tabpanel"
        aria-labelledby={`${idPrefix}-tab-usage`}
        hidden={tab !== 'usage'}
      >
        {activeUsage ? (
          <div className="pg-code-wrap">
            <div className="pg-code-head">
              <span>{effectiveImpl === 'web' ? 'HTML usage' : 'React usage'}</span>
              <CopyButton text={activeUsage} ariaLabel={`Copy ${componentName} usage snippet`} />
            </div>
            <pre className="pg-code-pre">
              <code>{activeUsage}</code>
            </pre>
          </div>
        ) : (
          <p className="pg-empty-note">No usage snippet supplied for this implementation.</p>
        )}
      </div>

      <div
        id={`${idPrefix}-panel-source`}
        role="tabpanel"
        aria-labelledby={`${idPrefix}-tab-source`}
        hidden={tab !== 'source'}
      >
        {activeSource ? (
          <div className="pg-code-wrap">
            <div className="pg-code-head">
              <span>{effectiveImpl === 'web' ? `${componentName}.js` : `${componentName}.tsx`}</span>
              <CopyButton text={activeSource} ariaLabel={`Copy ${componentName} source`} />
            </div>
            <pre className="pg-code-pre">
              <code>{activeSource}</code>
            </pre>
          </div>
        ) : (
          <p className="pg-empty-note">No source file supplied for this implementation.</p>
        )}
      </div>

      <div
        id={`${idPrefix}-panel-tokens`}
        role="tabpanel"
        aria-labelledby={`${idPrefix}-tab-tokens`}
        hidden={tab !== 'tokens'}
      >
        {tokens.length > 0 ? (
          <div className="pg-notes">
            <div className="pg-token-list">
              {tokens.map(token => (
                <a
                  key={token.name}
                  className="pg-token-pill"
                  href={`${normalizedBase}foundations/tokens/?token=${encodeURIComponent(token.name)}`}
                  title={token.css ?? token.name}
                >
                  {token.name}
                </a>
              ))}
            </div>
          </div>
        ) : (
          <p className="pg-empty-note">No semantic tokens linked to this specimen.</p>
        )}
      </div>

      <div
        id={`${idPrefix}-panel-a11y`}
        role="tabpanel"
        aria-labelledby={`${idPrefix}-tab-a11y`}
        hidden={tab !== 'a11y'}
      >
        {keyboardNote || behaviorNote || responsiveNote ? (
          <div className="pg-notes">
            {keyboardNote && (
              <div className="pg-notes-item">
                <p className="pg-notes-title">Keyboard</p>
                <p className="pg-notes-text">{keyboardNote}</p>
              </div>
            )}
            {behaviorNote && (
              <div className="pg-notes-item">
                <p className="pg-notes-title">Behavior and focus</p>
                <p className="pg-notes-text">{behaviorNote}</p>
              </div>
            )}
            {responsiveNote && (
              <div className="pg-notes-item">
                <p className="pg-notes-title">Small screens</p>
                <p className="pg-notes-text">{responsiveNote}</p>
              </div>
            )}
          </div>
        ) : (
          <p className="pg-empty-note">No accessibility notes supplied for this component.</p>
        )}
      </div>

      {activeInstall && (
        <div className="pg-install">
          <span className="pg-install-label">{effectiveImpl === 'web' ? 'Web' : 'React'}</span>
          <code>{activeInstall}</code>
          <CopyButton
            text={activeInstall}
            ariaLabel={`Copy ${effectiveImpl === 'web' ? 'Web Component' : 'React'} install command`}
          />
        </div>
      )}
    </section>
  );
}

export function Playground(props: PlaygroundProps) {
  const mode = props.mode ?? (props.code !== undefined ? 'live' : 'lab');
  if (mode === 'lab') {
    return <LabPlayground {...props} />;
  }
  return <LivePlayground {...props} />;
}
