import {readFileSync, readdirSync} from 'node:fs';
import {compile} from 'tailwindcss';
import {resolve} from 'node:path';

const contract = JSON.parse(readFileSync('dist/contract.json', 'utf8'));
const roles = new Set(contract.tokens.filter(t => !t.deprecated).map(t => t.css));
const breakpoints = ['workspace.drawer-breakpoint', 'workspace.folio-breakpoint']
  .map(path => contract.tokens.find(t => t.name === path).value);

export function check(text, file) {
  const source = text.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, role] of source.matchAll(/var\(\s*(--primer-[\w-]+)/g)) {
    if (!roles.has(role)) throw new Error(`${file}: unknown or deprecated role ${role}`);
  }
  const withoutQueries = source.replace(/@(media|container)(?:\s+[\w-]+)?\s*\(max-width:\s*([\d.]+\w+)\)/g, (rule, kind, value) => {
    if (!breakpoints.includes(value)) throw new Error(`${file}: unknown breakpoint ${value}`);
    return '';
  });
  if (/\b(?:bg|text|border|ring|stroke|fill)-(?:white|black)\b/.test(source)) throw new Error(file + ': use a color role');
  const literal = withoutQueries.match(/--primer-[\w-]+\s*:|#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\(|(?:^|[^\w-])\d*\.?\d+(?:px|rem|em)\b|\b(?:bg|text|border|ring|fill|stroke|p[trblxy]?|m[trblxy]?|gap|rounded)-(?:\[[^\]]+\]|[a-z]+-\d+|\d+)(?![\w-])/i);
  if (literal) throw new Error(`${file}: replace ${literal[0]} with a Primer role`);
}

export async function checkUtilities(text) {
  const names = new Set(text.match(/\b(?:bg|text|font|leading|tracking|border|ring|rounded|outline|stroke|fill|p[xytrbl]?|m[xytrbl]?|gap|(?:min-|max-)?[wh])-primer-[a-z0-9-]+/g));
  if (!names.size) return;
  const engine = await compile(readFileSync('dist/tailwind.css', 'utf8') + '\n@tailwind utilities;');
  const css = engine.build([...names]);
  for (const name of names) {
    if (!css.includes('.' + name + ' {')) throw new Error('Unknown Primer utility: ' + name);
  }
}

if (process.argv[1] === resolve('scripts/registry/check.mjs')) {
  const sources = [];
  for (const dir of ['registry/ui', 'registry/web', 'catalog/preview', 'catalog/preview/examples', 'catalog/web-preview', 'examples/web-react']) {
    for (const name of readdirSync(dir)) {
      if (name === 'foundation.css' || !/\.(tsx|js|css|html)$/.test(name)) continue;
      const file = dir + '/' + name;
      const text = readFileSync(file, 'utf8');
      check(text, file);
      sources.push(text);
    }
  }
  await checkUtilities(sources.join('\n'));
  console.log('Validated component and example token usage.');
}
