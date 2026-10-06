import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
export const root = fileURLToPath(new URL('../', import.meta.url));
export function flatten(object, prefix = '', result = {}) {
  for (const [key, value] of Object.entries(object)) {
    if (key.startsWith('$')) continue;
    const name = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && 'value' in value && 'type' in value) result[name] = value;
    else if (value && typeof value === 'object') flatten(value, name, result);
    else throw new Error(`Invalid token: ${name}`);
  }
  return result;
}
const types = new Set(['color','dimension','borderRadius','fontFamilies','fontSizes','fontWeights','number','duration','cubicBezier','string']);
export function resolve(tokens) {
  const resolved = {};
  function visit(name, stack = []) {
    if (name in resolved) return resolved[name];
    if (!tokens[name]) throw new Error(`Missing reference: ${name}`);
    if (stack.includes(name)) throw new Error(`Circular reference: ${[...stack,name].join(' → ')}`);
    const token = tokens[name];
    if (!types.has(token.type)) throw new Error(`Unsupported type ${token.type}: ${name}`);
    let value = token.value;
    const alias = typeof value === 'string' && value.match(/^\{([^}]+)\}$/);
    if (alias) {
      if (tokens[alias[1]]?.type !== token.type) throw new Error(`Type mismatch: ${name}`);
      value = visit(alias[1], [...stack,name]);
    } else if (typeof value === 'string' && /[{}]/.test(value)) throw new Error(`Invalid reference: ${name}`);
    if (token.type === 'color' && !/^#[\da-f]{6}$/i.test(value)) throw new Error(`Expected six-digit hex: ${name}`);
    if (['dimension','borderRadius','fontSizes'].includes(token.type) && !/^\d+(\.\d+)?px$/.test(value)) throw new Error(`Expected px: ${name}`);
    if (['number','fontWeights'].includes(token.type) && (typeof value !== 'number' || !Number.isFinite(value))) throw new Error(`Expected number: ${name}`);
    if (token.type === 'duration' && !/^\d+ms$/.test(value)) throw new Error(`Expected ms: ${name}`);
    if (token.type === 'cubicBezier' && (!Array.isArray(value) || value.length !== 4 || value.some(v => typeof v !== 'number' || !Number.isFinite(v)) || value[0] < 0 || value[0] > 1 || value[2] < 0 || value[2] > 1)) throw new Error(`Invalid easing: ${name}`);
    resolved[name] = value;
    return value;
  }
  for (const name of Object.keys(tokens)) visit(name);
  return resolved;
}
export const cssName = name => '--il-' + name.replaceAll('.', '-').replace(/[A-Z]/g, c => '-'+c.toLowerCase());
function cssValue(token) {
  const alias = typeof token.value === 'string' && token.value.match(/^\{([^}]+)\}$/);
  return alias ? `var(${cssName(alias[1])})` : token.type === 'cubicBezier' ? `cubic-bezier(${token.value.join(', ')})` : token.value;
}
function declarations(tokens) {return Object.entries(tokens).filter(([,t]) => t.type !== 'string').map(([name,t]) => `  ${cssName(name)}: ${cssValue(t)};`).join('\n');}
export function compile(source) {
  const global = flatten(source.global);
  const themes = {};
  for (const name of ['dark','light']) {
    if (!source[name]) throw new Error(`Missing theme ${name}`);
    themes[name] = resolve({...global,...flatten(source[name])});
  }
  let css = '/* Generated from tokens/source.json. Run npm run build. */\n:root {\n'+declarations(global)+'\n}\n';
  css += ':root, [data-inkline-theme="dark"] {\n  color-scheme: dark;\n'+declarations(flatten(source.dark))+'\n}\n';
  css += '[data-inkline-theme="light"] {\n  color-scheme: light;\n'+declarations(flatten(source.light))+'\n}\n';
  const dtcg = {$extensions: {'io.inkline.terminalSymbols': Object.fromEntries(Object.entries(global).filter(([,t])=>t.type === 'string').map(([name,t])=>[name,t.value]))}};
  for (const set of ['global','dark','light']) {
    dtcg[set] = {};
    for (const [name,t] of Object.entries(flatten(source[set]))) {
      if (t.type === 'string') continue; // Nonstandard string tokens live in a vendor extension.
      const typeMap = {borderRadius:'dimension',fontFamilies:'fontFamily',fontSizes:'dimension',fontWeights:'fontWeight'};
      let value = t.value;
      if (['dimension','borderRadius','fontSizes'].includes(t.type)) value = {value:parseFloat(value),unit:'px'};
      if (t.type === 'duration') value = {value:parseFloat(value),unit:'ms'};
      if (t.type === 'fontFamilies') value = value.split(',').map(family=>family.trim().replace(/^["']|["']$/g,''));
      if (typeof value === 'string' && /^\{/.test(value)) value = value.replace('{','{global.');
      const keys = name.split('.');let branch = dtcg[set];
      for (const key of keys.slice(0,-1)) branch = branch[key] ??= {};
      branch[keys.at(-1)] = {$type:typeMap[t.type] ?? t.type,$value:value,...(t.description ? {$description:t.description} : {})};
    }
  }
  return {'dist/tokens.css':css,'dist/themes.json':JSON.stringify(themes,null,2)+'\n','dist/tokens-studio.json':JSON.stringify(source,null,2)+'\n','dist/tokens.dtcg.json':JSON.stringify(dtcg,null,2)+'\n'};
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const output = compile(JSON.parse(await readFile(path.join(root,'tokens/source.json'),'utf8')));
  for (const [file,content] of Object.entries(output)) {
    if (process.argv.includes('--check')) {
      if (await readFile(path.join(root,file),'utf8').catch(()=>null) !== content) throw new Error(`Stale generated file: ${file}. Run npm run build.`);
    } else {await mkdir(path.dirname(path.join(root,file)),{recursive:true});await writeFile(path.join(root,file),content);}
  }
  console.log(process.argv.includes('--check') ? 'Generated tokens are current.' : 'Built CSS, terminal themes, Tokens Studio, and DTCG exports.');
}
