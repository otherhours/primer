import { useState } from 'react';
import sampleRegistry from '../../../../examples/registry/registry.json';
import { cliVersion } from '../../lib/install.js';
import { CopyButton } from '../learn/CopyButton';
import { AlertIcon, CheckIcon } from './icons';
import './learn-pages.css';

export function RegistrySim({ base: _base }: { base: string }) {
  const [includeLabels, setIncludeLabels] = useState(true);
  const [channel, setChannel] = useState<'frozen' | 'snapshot'>('frozen');

  const statusItem = sampleRegistry.items.find(item => item.name === 'expense-status')!;
  const labelsItem = sampleRegistry.items.find(item => item.name === 'expense-labels')!;
  const dependency = statusItem.registryDependencies?.[0] ?? '@acme/expense-labels';

  const manifest = {
    $schema: sampleRegistry.$schema,
    name: sampleRegistry.name,
    homepage: sampleRegistry.homepage,
    items: includeLabels ? [labelsItem, statusItem] : [statusItem],
  };

  const registryUrl =
    channel === 'frozen'
      ? 'https://ui.example.com/releases/1.4.0/r/{name}.json'
      : 'https://ui.example.com/r/{name}.json';

  const componentsConfig = {
    $schema: 'https://ui.shadcn.com/schema.json',
    style: 'new-york',
    tsx: true,
    registries: {
      '@acme': registryUrl,
    },
  };

  const manifestText = JSON.stringify(manifest, null, 2);
  const configText = JSON.stringify(componentsConfig, null, 2);
  const command = `npx shadcn@${cliVersion} add @acme/expense-status`;

  return (
    <section className="lp-lab" aria-label="Organization registry manifest simulator">
      <div className="lp-lab-bar">
        <div className="lp-seg" role="group" aria-label="Release channel">
          <button type="button" aria-pressed={channel === 'frozen'} onClick={() => setChannel('frozen')}>
            Frozen release (1.4.0)
          </button>
          <button type="button" aria-pressed={channel === 'snapshot'} onClick={() => setChannel('snapshot')}>
            Development snapshot
          </button>
        </div>

        <button
          type="button"
          className="primer-button primer-button-outline primer-button-small"
          aria-pressed={includeLabels}
          onClick={() => setIncludeLabels(prev => !prev)}
        >
          {includeLabels ? `Remove ${dependency}` : `Restore ${dependency}`}
        </button>
      </div>

      <div className="lp-lab-body">
        <div className={`rs-status${includeLabels ? '' : ' is-error'}`} role="status" aria-live="polite">
          {includeLabels ? <CheckIcon size={16} /> : <AlertIcon size={16} />}
          <span>
            {includeLabels
              ? `Install graph valid · @acme/expense-status resolves ${dependency} (${channel === 'frozen' ? 'pinned to 1.4.0' : 'unpinned mutable snapshot'}).`
              : `Install blocked · ${dependency} is missing from registry.json. Publish it alongside expense-status.`}
          </span>
        </div>

        <div className="qs-cmd">
          <code>{command}</code>
          <CopyButton text={command} label="Copy" ariaLabel="Copy install command" />
        </div>

        <div className="rs-grid">
          <div className="rs-pane">
            <div className="rs-pane-head">
              <span>registry.json</span>
              <CopyButton text={manifestText} label="Copy" ariaLabel="Copy registry.json" />
            </div>
            <pre tabIndex={0} role="region" aria-label="registry.json"><code>{manifestText}</code></pre>
          </div>

          <div className="rs-pane">
            <div className="rs-pane-head">
              <span>components.json</span>
              <CopyButton text={configText} label="Copy" ariaLabel="Copy components.json" />
            </div>
            <pre tabIndex={0} role="region" aria-label="components.json"><code>{configText}</code></pre>
          </div>
        </div>
      </div>
    </section>
  );
}
