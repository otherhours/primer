// The upstream fix for CVE-2026-147505 is source-only. Build jsdiff's two
// Node entry points with Primer's TypeScript until the next patched release.
import {execFileSync} from 'node:child_process';
import {existsSync, unlinkSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const root = new URL('../node_modules/diff/', import.meta.url);
if (existsSync(new URL('src/index.ts', root))) {
  const tsc = fileURLToPath(import.meta.resolve('typescript/bin/tsc'));
  function compile(format, module, outDir) {
    execFileSync(process.execPath, [tsc, '--project', 'tsconfig.json', '--module', module, '--outDir', outDir],
      {cwd: root, stdio: 'inherit'});
    writeFileSync(new URL(outDir + '/package.json', root), JSON.stringify({type: format, sideEffects: false}));
  }
  compile('module', 'nodenext', 'libesm');
  // TypeScript honors the nearest package format inside node_modules even
  // with --module commonjs. Scope that format to the second compilation.
  const marker = new URL('src/package.json', root);
  writeFileSync(marker, JSON.stringify({type: 'commonjs'}), {flag: 'wx'});
  try {
    compile('commonjs', 'commonjs', 'libcjs');
  } finally {
    unlinkSync(marker);
  }
}
