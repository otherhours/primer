// The upstream fix for CVE-2026-147505 is source-only. Build jsdiff's two
// Node entry points with Primer's TypeScript until the next patched release.
import {execFileSync} from 'node:child_process';
import {existsSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const root = new URL('../node_modules/diff/', import.meta.url);
if (existsSync(new URL('src/index.ts', root))) {
  const tsc = fileURLToPath(import.meta.resolve('typescript/bin/tsc'));
  for (const [format, module, outDir] of [['module', 'nodenext', 'libesm'], ['commonjs', 'commonjs', 'libcjs']]) {
    execFileSync(process.execPath, [tsc, '--project', 'tsconfig.json', '--module', module, '--outDir', outDir],
      {cwd: root, stdio: 'inherit'});
    writeFileSync(new URL(outDir + '/package.json', root), JSON.stringify({type: format, sideEffects: false}));
  }
}
