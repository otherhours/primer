import {mkdir, readFile, readdir, stat, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const templateRoot = fileURLToPath(new URL('../prototypes/_templates/', import.meta.url));
export const outputRoot = fileURLToPath(new URL('../prototypes/workshop/', import.meta.url));
export function pageOutputPath(name) {
  if (name === 'commitment-history.html') return fileURLToPath(new URL('../prototypes/commitments/index.html', import.meta.url));
  if (name === 'daily-workbench.html') return fileURLToPath(new URL('../prototypes/workbench/workbench-sunsama.html', import.meta.url));
  return name === 'slow-productivity.html'
    ? fileURLToPath(new URL('../prototypes/concept/index.html', import.meta.url))
    : path.join(outputRoot, name);
}

export async function templateSignature(directory = templateRoot) {
  const entries = (await readdir(directory, {withFileTypes: true})).sort((a, b) => a.name.localeCompare(b.name));
  const values = await Promise.all(entries.map(async entry => {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return templateSignature(file);
    const info = await stat(file);
    return `${file}:${info.mtimeMs}:${info.size}`;
  }));
  return values.join('|');
}

// Includes are relative to their source file. Asset URLs are relative to the
// generated page, which remains usable from file:// as well as a static server.
export async function renderTemplate(file, root = templateRoot, ancestors = []) {
  const absolute = path.resolve(root, file);
  const relative = path.relative(root, absolute);
  if (relative.startsWith(`..${path.sep}`) || relative === '..' || path.isAbsolute(relative)) {
    throw new Error(`Include escapes template directory: ${file}`);
  }
  if (ancestors.includes(absolute)) throw new Error(`Circular include: ${[...ancestors, absolute].join(' → ')}`);
  const source = await readFile(absolute, 'utf8');
  const directive = /<!--\s*include:\s*([^\s]+)\s*-->/g;
  let result = '';
  let position = 0;
  for (const match of source.matchAll(directive)) {
    result += source.slice(position, match.index);
    const included = path.relative(root, path.resolve(path.dirname(absolute), match[1]));
    result += await renderTemplate(included, root, [...ancestors, absolute]);
    position = match.index + match[0].length;
  }
  result += source.slice(position);
  if (/<!--\s*include:/.test(result)) throw new Error(`Malformed include in ${file}`);
  return result;
}

export async function buildPrototypePages() {
  const pages = (await readdir(path.join(templateRoot, 'pages'))).filter(name => name.endsWith('.html')).sort();
  // Render everything before writing, so a broken include does not partly update pages.
  const rendered = await Promise.all(pages.map(async name => ({name, html: await renderTemplate(`pages/${name}`)})));
  await mkdir(outputRoot, {recursive: true});
  for (const {name, html} of rendered) {
    await writeFile(pageOutputPath(name), `<!-- Generated from prototypes/_templates/pages/${name}; edit the template. -->\n${html}`);
  }
  return rendered.map(({name}) => pageOutputPath(name));
}
