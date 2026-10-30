import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {compile, repoRoot} from './tokens/index.mjs';

export {cssName} from './tokens/css-name.mjs';
export {compile} from './tokens/index.mjs';
export const root = repoRoot;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const {files} = compile();
  for (const [file, content] of Object.entries(files)) {
    const target = path.join(root, file);
    if (process.argv.includes('--check')) {
      if (await readFile(target, 'utf8').catch(() => null) !== content) throw new Error(`Stale generated file: ${file}. Run npm run build.`);
    } else {
      await mkdir(path.dirname(target), {recursive: true});
      await writeFile(target, content);
    }
  }
  console.log(process.argv.includes('--check') ? 'Generated tokens are current.' : 'Built token outputs from tokens/*.yaml.');
}
