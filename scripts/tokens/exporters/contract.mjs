import {readdirSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {parse} from 'yaml';
import {cssName} from '../css-name.mjs';

const classReplacements = {'primer-muted': 'primer-subdued', 'primer-error': 'primer-critical'};
const terminalRoles = {
  text: 'color.text.base', muted: 'color.text.subdued', subtle: 'color.text.subtle', accent: 'color.accent.base',
  success: 'color.success.base', warning: 'color.warning.base', error: 'color.critical.base', info: 'color.info.base',
};

function classes(directory) {
  let text = '';
  for (const file of ['type.css', 'desktop.css', 'controls.css']) {
    try { text += readFileSync(path.join(directory, '..', 'styles', file), 'utf8'); }
    catch { /* A copied token fixture does not include the optional styles. */ }
  }
  const names = [...text.matchAll(/\.primer(?:-[a-z0-9-]+)?/g)].map(match => match[0].slice(1));
  return [...new Set(names)].sort().map(name => ({
    name,
    ...(classReplacements[name] ? {deprecated: `Use ${classReplacements[name]}.`, replacedBy: classReplacements[name]} : {}),
  }));
}

function specs(directory) {
  const specsDir = path.join(directory, '..', 'specs');
  let names = [];
  try { names = readdirSync(specsDir).filter(name => name.endsWith('.yaml')).sort(); }
  catch { return []; }
  return names.map(name => {
    const spec = parse(readFileSync(path.join(specsDir, name), 'utf8'));
    if (!spec?.name || !spec.variants) throw new Error(`Spec ${name} needs a name and variants`);
    return spec;
  });
}

function assertRoles(spec, model) {
  const walk = value => {
    if (typeof value === 'string' && /^(color|space|radius|font|motion|layout|desktop|workspace|drawer|shell-radius|focus-ring|opacity|control)\./.test(value) && !model.byPath.has(value)) {
      throw new Error(`Spec ${spec.name} uses an unknown token: ${value}`);
    }
    if (value && typeof value === 'object') for (const child of Object.values(value)) walk(child);
  };
  walk(spec);
}

function publishedValue(token, themes) {
  const values = themes.map(theme => token.json[theme]);
  if (values.every(value => JSON.stringify(value) === JSON.stringify(values[0]))) return values[0];
  return Object.fromEntries(themes.map(theme => [theme, token.json[theme]]));
}

export function contract(model) {
  const tokens = model.tokens.filter(token => token.visibility !== 'internal').map(token => {
    const entry = {
      name: token.path,
      css: cssName(token.path, model.prefix),
      json: token.path,
      type: token.type,
      themed: token.themed,
      value: publishedValue(token, model.themes),
    };
    if (token.use?.shared) entry.use = token.use.shared;
    if (token.deprecated) entry.deprecated = token.deprecated;
    if (token.replacedBy) entry.replacedBy = token.replacedBy;
    return entry;
  });
  for (const [alias, target] of model.symbolAliases ?? []) {
    tokens.push({name: alias, css: null, json: alias, type: 'string', themed: false, deprecated: `Use ${target}.`, replacedBy: target});
  }
  const document = {
    themes: model.themes,
    defaultTheme: model.defaultTheme,
    prefix: model.prefix,
    tokens,
    classes: classes(model.directory),
    terminalRoles,
    defaultAccent: model.defaultAccent,
    accents: [model.defaultAccent, ...(model.accents ?? []).map(accent => accent.name)],
    guarantees: model.guarantees,
    specs: specs(model.directory),
  };
  for (const spec of document.specs) assertRoles(spec, model);
  const body = [
    '{',
    `  "themes": ${JSON.stringify(document.themes)},`,
    `  "defaultTheme": ${JSON.stringify(document.defaultTheme)},`,
    `  "defaultAccent": ${JSON.stringify(document.defaultAccent)},`,
    `  "accents": ${JSON.stringify(document.accents)},`,
    `  "prefix": ${JSON.stringify(document.prefix)},`,
    '  "tokens": [',
    document.tokens.map(token => `    ${JSON.stringify(token)}`).join(',\n'),
    '  ],',
    '  "classes": [',
    document.classes.map(entry => `    ${JSON.stringify(entry)}`).join(',\n'),
    '  ],',
    `  "terminalRoles": ${JSON.stringify(document.terminalRoles)},`,
    `  "guarantees": ${JSON.stringify(document.guarantees)},`,
    '  "specs": [',
    document.specs.map(spec => `    ${JSON.stringify(spec)}`).join(',\n'),
    '  ]',
    '}',
  ];
  return body.join('\n') + '\n';
}
