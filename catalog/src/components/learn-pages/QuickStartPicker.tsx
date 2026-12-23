import { useState } from 'react';
import { installCommand } from '../../lib/install.js';
import { CopyButton } from '../learn/CopyButton';
import { DownloadIcon } from './icons';
import './learn-pages.css';

type Stack = 'css' | 'react' | 'web';

const CSS_SNIPPET = `<html lang="en" data-primer-theme="dark">
  <head>
    <link rel="stylesheet" href="./dist/tokens.css" />
    <link rel="stylesheet" href="./styles/type.css" />
    <link rel="stylesheet" href="./styles/controls.css" />
  </head>
  <body class="primer">
    <button type="button" class="primer-button">Save draft</button>
  </body>
</html>`;

const REACT_SNIPPET = `import { Button } from "@/components/ui/button";

export function Toolbar() {
  return (
    <div className="primer-toolbar">
      <Button>Save draft</Button>
      <Button variant="outline">Preview</Button>
    </div>
  );
}`;

const WEB_SNIPPET = `<primer-popover>
  <button type="button" class="primer-button primer-button-outline">
    View details
  </button>
  <div popover="auto" class="primer-popover" aria-label="Details">
    <p>12 expenses · Past 30 days</p>
    <button type="button" class="primer-button primer-button-secondary" data-primer-close="">
      Done
    </button>
  </div>
</primer-popover>`;

export function QuickStartPicker({ base }: { base: string }) {
  const [stack, setStack] = useState<Stack>('react');

  const reactCmd = installCommand('button', 'react');
  const reactDialogCmd = installCommand('dialog', 'react', true);
  const webCmd = installCommand('dialog', 'web');

  const snippet = stack === 'css' ? CSS_SNIPPET : stack === 'react' ? REACT_SNIPPET : WEB_SNIPPET;
  const filename = stack === 'css' ? 'index.html' : stack === 'react' ? 'src/Toolbar.tsx' : 'index.html';

  return (
    <section className="lp-lab" aria-label="Quick start stack picker">
      <div className="lp-lab-bar">
        <div className="lp-seg" role="group" aria-label="Integration path">
          <button type="button" aria-pressed={stack === 'css'} onClick={() => setStack('css')}>
            Plain CSS
          </button>
          <button type="button" aria-pressed={stack === 'react'} onClick={() => setStack('react')}>
            React 19
          </button>
          <button type="button" aria-pressed={stack === 'web'} onClick={() => setStack('web')}>
            Web Components
          </button>
        </div>
        <span className="lp-pill">{filename}</span>
      </div>

      <div className="lp-lab-body">
        {stack === 'css' && (
          <p className="pat-output" style={{ margin: 0, color: 'var(--primer-color-text-base)' }}>
            No bundler or npm install required. Drop three stylesheets into any HTML document and set <code>data-primer-theme</code>.
          </p>
        )}

        {stack === 'react' && (
          <div className="primer-group">
            <div className="qs-cmd">
              <code>{reactCmd}</code>
              <CopyButton text={reactCmd} label="Copy" ariaLabel="Copy Button install command" />
            </div>
            <div className="qs-cmd">
              <code>{reactDialogCmd}</code>
              <CopyButton text={reactDialogCmd} label="Copy" ariaLabel="Copy Dialog example install command" />
            </div>
          </div>
        )}

        {stack === 'web' && (
          <div className="primer-group">
            <div className="qs-cmd">
              <code>{webCmd}</code>
              <CopyButton text={webCmd} label="Copy" ariaLabel="Copy Web Component install command" />
            </div>
            <p className="pat-output" style={{ margin: 0 }}>
              Dependency-free browser ES modules. Keep native form markup, labels, and submit handlers in the host.
            </p>
          </div>
        )}

        <pre className="qs-pre"><code>{snippet}</code></pre>

        <div className="qs-links">
          {stack === 'css' && (
            <a className="qs-zip" href={`${base}design/primer-design.zip`}>
              <DownloadIcon />
              <span>Design kit (.zip)</span>
            </a>
          )}
          {stack === 'react' && (
            <>
              <a className="qs-zip" href={`${base}examples/primer-react-vite.zip`}>
                <DownloadIcon />
                <span>primer-react-vite.zip</span>
              </a>
              <a className="qs-zip" href={`${base}examples/primer-dialog-vite.zip`}>
                <DownloadIcon />
                <span>primer-dialog-vite.zip</span>
              </a>
            </>
          )}
          {stack === 'web' && (
            <a className="qs-zip" href={`${base}examples/primer-web.zip`}>
              <DownloadIcon />
              <span>primer-web.zip</span>
            </a>
          )}
          <a className="qs-zip" href={`${base}design/primer-design.zip`}>
            <DownloadIcon />
            <span>Tokens &amp; specs (.zip)</span>
          </a>
        </div>
      </div>

      <div className="lp-lab-foot">
        <span className="lp-muted" style={{ fontSize: 'var(--primer-font-size-small-100)' }}>
          Copy starter snippet for {stack === 'css' ? 'Plain CSS' : stack === 'react' ? 'React 19' : 'Web Components'}.
        </span>
        <CopyButton text={snippet} label="Copy snippet" />
      </div>
    </section>
  );
}
