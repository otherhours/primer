import {readFileSync, readdirSync} from 'node:fs';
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
  const literal = withoutQueries.match(/--primer-[\w-]+\s*:|#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\(|(?:^|[^\w-])\d*\.?\d+(?:px|rem|em)\b|\b(?:bg|text|border|ring|fill|stroke|p[trblxy]?|m[trblxy]?|gap|rounded)-(?:\[[^\]]+\]|[a-z]+-\d+|\d+)(?![\w-])/i);
  if (literal) throw new Error(`${file}: replace ${literal[0]} with a Primer role`);
}

if (process.argv[1] === resolve('scripts/registry/check.mjs')) {
  for (const dir of ['registry/ui', 'catalog/preview', 'catalog/preview/examples']) {
    for (const name of readdirSync(dir)) {
      if (name === 'foundation.css' || !/\.(tsx|css)$/.test(name)) continue;
      const file = dir + '/' + name;
      check(readFileSync(file, 'utf8'), file);
    }
  }
  console.log('Validated component and example token usage.');
}
