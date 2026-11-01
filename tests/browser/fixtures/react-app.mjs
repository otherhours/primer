import React, {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {loadPrimer} from './load-primer.mjs';

const h = React.createElement;
function App() {
  const [state, setState] = useState('loading');
  const [tone, setTone] = useState('neutral');
  const [actions, setActions] = useState(0);
  const [version, setVersion] = useState('');
  useEffect(() => {
    let mounted = true;
    const query = new URLSearchParams(location.search);
    loadPrimer(query.get('loader') || '/development/current/primer.js', Number(query.get('timeout')) || 1200)
      .then(result => { if (mounted) { setState('ready'); setVersion(result.version); } })
      .catch(() => { if (mounted) setState('failed'); });
    return () => { mounted = false; };
  }, []);
  return h('main', {style: {padding: '32px', fontFamily: 'system-ui'}, 'data-primer-state': state},
    h('h1', null, 'A React app with hosted Primer'),
    h('label', null, 'Badge tone ', h('select', {value: tone, onChange: event => setTone(event.target.value)},
      ...['neutral', 'accent', 'critical'].map(value => h('option', {key: value, value}, value)))),
    h('div', {className: 'primer-components', 'data-primer-theme': 'light', style: {margin: '20px 0'}},
      state === 'ready' ? h('primer-badge', {tone, 'data-testid': 'react-badge'}, 'Working') : h('span', {'data-testid': 'native-fallback'}, 'Working')),
    h('button', {onClick: () => setActions(value => value + 1)}, 'Keep using app'),
    h('p', {'data-testid': 'app-actions'}, `App actions: ${actions}`),
    h('p', {'data-testid': 'load-state'}, state === 'ready' ? `Primer ready ${version}` : state === 'failed' ? 'Using native text' : 'Loading Primer; app is ready'));
}
createRoot(document.getElementById('root')).render(h(App));
