import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {flatten, resolve, tokenReference, colorHex, fontWeights} from './dtcg.mjs';
export {flatten, resolve} from './dtcg.mjs';
export const root = fileURLToPath(new URL('../', import.meta.url));
export const cssName = name => '--primer-' + name.replace(/(?:^|\.)\$root$/, match => match.startsWith('.') ? '' : 'root').replaceAll('.', '-').replace(/[A-Z]/g, c => '-'+c.toLowerCase()).replace(/[^a-z0-9_-]/giu, c => `-u${c.codePointAt(0).toString(16)}-`);
const sets = ['global','dark','light'];
const genericFonts = new Set(['serif','sans-serif','monospace','cursive','fantasy','system-ui','ui-serif','ui-sans-serif','ui-monospace','ui-rounded','emoji','math','fangsong']);
function fontStack(value) {return (Array.isArray(value) ? value : [value]).map(family => genericFonts.has(family) || /^[a-zA-Z_][\w]*$/.test(family) ? family : JSON.stringify(family)).join(', ');}
function runtime(token) {
  const value = token.$value;
  switch (token.$type) {
    case 'color': return colorHex(value);
    case 'dimension': case 'duration': return `${value.value}${value.unit}`;
    case 'fontFamily': return fontStack(value);
    case 'fontWeight': return typeof value === 'number' ? value : fontWeights[value];
    default: return value;
  }
}
function put(object, name, token) {
  const keys = name.split('.');let group = object;
  for (const key of keys.slice(0,-1)) {
    if (!Object.hasOwn(group,key)) Object.defineProperty(group,key,{value:Object.create(null),enumerable:true,writable:true,configurable:true});
    group = group[key];
  }
  Object.defineProperty(group,keys.at(-1),{value:token,enumerable:true,writable:true,configurable:true});
}
function studioType(name, type) {
  if (type === 'dimension') return name.startsWith('radius.') ? 'borderRadius' : name.startsWith('font.size.') ? 'fontSizes' : 'dimension';
  return {fontFamily:'fontFamilies',fontWeight:'fontWeights'}[type] ?? type;
}
export function compile(source) {
  for (const name of sets) if (!source[name]) throw new Error(`Missing token set: ${name}`);
  if (Object.keys(source).some(key => !key.startsWith('$') && !sets.includes(key))) throw new Error('Primer currently supports global, dark and light token groups only.');
  const tokens = flatten(source);
  const resolved = resolve(source);
<<<<<<< Updated upstream
  const symbols = source.$extensions?.['io.primer.terminalSymbols'] ?? source.$extensions?.['io.inkline.terminalSymbols'];
=======
  const symbols = source.$extensions?.['io.primer.terminalSymbols'];
>>>>>>> Stashed changes
  if (!symbols || typeof symbols !== 'object' || Array.isArray(symbols)) throw new Error('Missing terminal symbol extension.');
  for (const key of ['success','warning','error','info','progress','empty']) {
    const value = symbols[`terminal.symbols.${key}`];
    if (typeof value !== 'string' || !value || /[\x00-\x1f\x7f]/.test(value)) throw new Error(`Invalid terminal symbol: ${key}`);
  }
  if (Object.keys(symbols).some(key=>!/^terminal\.symbols\.(success|warning|error|info|progress|empty)$/.test(key))) throw new Error('Unknown terminal symbol extension key.');
  const grouped = Object.fromEntries(sets.map(set => [set,Object.fromEntries(Object.entries(tokens).filter(([name])=>name.startsWith(set+'.')).map(([name,t])=>[name.slice(set.length+1),t]))]));
  for (const set of sets) {
    const names = Object.keys(grouped[set]).map(cssName);
    if (new Set(names).size !== names.length) throw new Error(`CSS variable name collision in ${set}`);
  }
  const themes = {};
  for (const name of ['dark','light']) {
    themes[name] = Object.fromEntries(Object.keys(grouped.global).map(key=>[key,runtime(resolved[`global.${key}`])]));
    // Retain existing consumer key order, including extension-owned symbol keys.
    Object.assign(themes[name],symbols);
    for (const key of Object.keys(grouped[name])) themes[name][key] = runtime(resolved[`${name}.${key}`]);
    for (const key of ['terminal.space.small','terminal.space.medium','terminal.space.large','terminal.width.compact','terminal.width.normal']) {
      if (!Number.isInteger(themes[name][key]) || themes[name][key] <= 0) throw new Error(`Terminal cell token must be a positive integer: ${key}`);
    }
  }
  if (JSON.stringify(Object.keys(themes.dark).sort()) !== JSON.stringify(Object.keys(themes.light).sort())) throw new Error('Light and dark must expose the same token contract.');
  function declarations(set) {
    return Object.entries(grouped[set]).map(([name,t])=> {
      const ref = tokenReference(t.$value);
      let value;
      if (ref && (ref.startsWith('global.') || ref.startsWith(set+'.'))) value = `var(${cssName(ref.slice(ref.indexOf('.')+1))})`;
      else {const token=resolved[`${set}.${name}`];value = token.$type === 'cubicBezier' ? `cubic-bezier(${token.$value.join(', ')})` : runtime(token);}
      return `  ${cssName(name)}: ${value};`;
    }).join('\n');
  }
  let css = '/* Generated from DTCG tokens/source.json. Run npm run build. */\n:root {\n'+declarations('global')+'\n}\n';
  css += ':root, [data-primer-theme="dark"] {\n  color-scheme: dark;\n'+declarations('dark')+'\n}\n';
  css += '[data-primer-theme="light"] {\n  color-scheme: light;\n'+declarations('light')+'\n}\n';
  const studio = Object.fromEntries(sets.map(set=>[set,{}]));
  for (const set of sets) for (const [name,t] of Object.entries(grouped[set])) {
    const ref = tokenReference(t.$value);
    const type = resolved[`${set}.${name}`].$type;
    const value = ref && (ref.startsWith('global.') || ref.startsWith(set+'.')) ? `{${ref.slice(ref.indexOf('.')+1)}}` : runtime(resolved[`${set}.${name}`]);
    put(studio[set],name,{type:studioType(name,type),value,...(t.$description ? {description:t.$description} : {})});
  }
  for (const [name,value] of Object.entries(symbols)) put(studio.global,name,{type:'string',value});
  studio.$themes = ['dark','light'].map(name=>({id:name,name:name[0].toUpperCase()+name.slice(1),selectedTokenSets:{global:'source',[name]:'enabled'}}));
  studio.$metadata = {tokenSetOrder:sets};
  const serialize = value => JSON.stringify(value,null,2)+'\n';
  return {'dist/tokens.css':css,'dist/themes.json':serialize(themes),'dist/tokens-studio.json':serialize(studio),'dist/tokens.dtcg.json':serialize(source)};
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const output = compile(JSON.parse(await readFile(path.join(root,'tokens/source.json'),'utf8')));
  for (const [file,content] of Object.entries(output)) {
    if (process.argv.includes('--check')) {
      if (await readFile(path.join(root,file),'utf8').catch(()=>null) !== content) throw new Error(`Stale generated file: ${file}. Run npm run build.`);
    } else {await mkdir(path.dirname(path.join(root,file)),{recursive:true});await writeFile(path.join(root,file),content);}
  }
  console.log(process.argv.includes('--check') ? 'Generated tokens are current.' : 'Built web, terminal, and Tokens Studio outputs from canonical DTCG tokens.');
}
