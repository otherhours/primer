import {writeFile} from 'node:fs/promises';
import {fileURLToPath, pathToFileURL} from 'node:url';
import path from 'node:path';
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
  await buildPrototypeCatalog();
  console.log(`Updated prototype catalog: ${catalogPath}`);
  console.log(`Open: ${path.join(root, 'index.html')}`);
}
