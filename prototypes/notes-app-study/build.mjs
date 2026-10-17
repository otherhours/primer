import {readFile, writeFile} from 'node:fs/promises';

const root = new URL('./', import.meta.url);
const fragment = await readFile(new URL('source.fragment', root), 'utf8');
const template = await readFile(new URL('_templates/browser-shell.html', root), 'utf8');
const marker = '__NOTES_APP_FRAGMENT__';
if (template.split(marker).length !== 2) throw new Error('Expected one fragment placeholder');
const encoded = fragment.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#x27;');
const output = template.replace(marker, () => encoded);
const destination = new URL('index.html', root);
if (process.argv.includes('--check')) {
  if (await readFile(destination, 'utf8') !== output) throw new Error('Run node prototypes/notes-app-study/build.mjs');
  console.log('Notes app browser export matches its source.');
} else {
  await writeFile(destination, output);
  console.log('Built prototypes/notes-app-study/index.html');
}
