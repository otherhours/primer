import {spawnSync} from 'node:child_process';
import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const result = spawnSync('npm', ['run','docs:build'], {cwd:root,stdio:'inherit',env:{...process.env,PRIMER_SITE_BASE:process.env.PRIMER_SITE_BASE || '/primer/'}});
if (result.status !== 0) process.exit(result.status || 1);
await writeFile(new URL('../site/.nojekyll',import.meta.url),'');
