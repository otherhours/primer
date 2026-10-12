import {writeFile} from 'node:fs/promises';
import {fileURLToPath, pathToFileURL} from 'node:url';
import path from 'node:path';
import {buildPrototypePages, templateSignature} from './prototype-templates.mjs';
import {studies, questions} from '../prototypes/studies.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
export const catalogPath = path.join(root, 'prototypes/catalog.js');

export function catalogSource() {
  return `globalThis.primerPrototypeLibrary = ${JSON.stringify({studies, questions}, null, 2)};\n`;
}

export async function buildPrototypeCatalog() {
  await writeFile(catalogPath, catalogSource());
  return catalogPath;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await buildPrototypePages();
  await buildPrototypeCatalog();
  console.log(`Updated prototype catalog: ${catalogPath}`);
  console.log(`Open: ${path.join(root, 'index.html')}`);
  if (process.argv.includes('--watch')) {
    console.log('Watching HTML templates. Refresh the open page after a rebuild.');
    // Match the docs dev server's polling approach: no OS watcher limits.
    let previous = await templateSignature();
    let checking = false;
    setInterval(async () => {
      if (checking) return;
      checking = true;
      try {
        const next = await templateSignature();
        if (next !== previous) {
          previous = next;
          await buildPrototypePages();
          console.log('Rebuilt prototype pages.');
        }
      } catch (error) {
        console.error(error.message);
      } finally {
        checking = false;
      }
    }, 500);
  }
}
