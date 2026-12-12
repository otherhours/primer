import assert from 'node:assert/strict';
import test from 'node:test';
import {compile as compileTailwind} from 'tailwindcss';
import {compile} from '../scripts/tokens/index.mjs';
import {tailwind} from '../scripts/tokens/exporters/tailwind.mjs';

test('Tailwind v4 resolves utilities through the public runtime contract', async () => {
  const {files} = compile();
  const theme = files['dist/tailwind.css'];
  const tokens = JSON.parse(files['dist/contract.json']).tokens;
  const known = new Set(tokens.filter(t => !t.deprecated).map(t => t.css));
  for (const [, name] of theme.matchAll(/var\((--[\w-]+)\)/g)) assert.ok(known.has(name), name);
  const engine = await compileTailwind(theme + '\n@tailwind utilities;');
  const classes = {
    'bg-primer-primary': 'color-accent-fill',
    'text-primer-primary-foreground': 'color-accent-on-fill',
    'ring-primer-ring': 'color-focus',
    'rounded-primer-control-radius': 'control-radius',
    'gap-primer-control-gap': 'control-gap',
    'min-h-primer-control-min-height': 'control-min-height',
    'font-primer-body': 'font-body',
    'text-primer-size-base': 'font-size-base',
  };
  const css = engine.build(Object.keys(classes));
  for (const [name, role] of Object.entries(classes)) {
    const rule = css.split('.' + name + ' {')[1]?.split('}')[0];
    assert.ok(rule?.includes('var(--primer-' + role + ')'), name);
  }
  assert.match(css, /\.primer-shadcn \{[^}]*--primary: var\(--primer-color-accent-fill\)/);
  assert.doesNotMatch(theme, /:root|@import|#[a-f0-9]{3}|\d(px|rem)/i);
});

test('a missing semantic role fails generation before publishing a broken adapter', () => {
  const {model} = compile();
  model.byPath.delete('color.focus');
  assert.throws(() => tailwind(model), /color.focus/);
});
