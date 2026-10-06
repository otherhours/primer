import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root = fileURLToPath(new URL('../',import.meta.url));
const apiKey = process.env.SUPERNOVA_API_KEY;
const designSystemId = process.env.SUPERNOVA_DESIGN_SYSTEM_ID;
if (!apiKey || !designSystemId) {console.error('Set SUPERNOVA_API_KEY and SUPERNOVA_DESIGN_SYSTEM_ID. See docs/supernova.md.');process.exit(1);}
const settings = JSON.parse(await readFile(root+'integration/supernova.settings.json','utf8'));
console.log(settings.settings.dryRun ? 'Supernova dry-run: no remote changes.' : 'Syncing Inkline tokens to Supernova.');
const child = spawn('supernova',['sync-tokens',`--apiKey=${apiKey}`,`--designSystemId=${designSystemId}`,'--tokenFilePath',root+'dist/tokens-studio.json','--configFilePath',root+'integration/supernova.settings.json'],{stdio:'inherit',shell:false});
child.on('error',()=>{console.error('Could not launch Supernova CLI. Install @supernovaio/cli following docs/supernova.md.');process.exitCode=1;});
child.on('exit',code=>{process.exitCode=code ?? 1;});
