import {spawn, spawnSync} from 'node:child_process';
import {readdir, stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
function sync() {
  for (const script of ['build.mjs','site-assets.mjs']) {
    const result = spawnSync(process.execPath, [`scripts/${script}`], {cwd:root, stdio:'inherit'});
    if (result.status !== 0) return false;
  }
  return true;
}
if (!sync()) process.exit(1);
// Poll canonical inputs: avoids consuming OS watcher limits and works on mounted repos.
async function signature() {
  const files = ['package.json'];
  async function collect(dir) {
    for (const entry of await readdir(new URL(`../${dir}/`,import.meta.url), {withFileTypes:true})) {
      const name = `${dir}/${entry.name}`;
      if (name === 'registry/ui/foundation.css' || ['node_modules', 'dist'].includes(entry.name)) continue;
      if (entry.isDirectory()) await collect(name);
      else if (/\.(md|mjs|html|css|js|tsx?|json|svg|png|jpe?g|webp|woff2|yaml|yml)$/.test(entry.name)) files.push(name);
    }
  }
  for (const dir of ['tokens','docs','examples','assets/brand','styles','registry','specs','catalog/preview','catalog/web-preview']) await collect(dir);
  return Promise.all(files.map(async file => `${file}:${(await stat(new URL(`../${file}`,import.meta.url))).mtimeMs}`)).then(values=>values.join('|'));
}
let previous = await signature();
let checking = false;
const timer = setInterval(async()=>{
  if (checking) return;
  checking=true;
  try {const next=await signature(); if(next!==previous){sync();previous=await signature();}}
  catch(error){console.error(error.message);}
  finally{checking=false;}
},1000);
const child = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs','dev','--ignore-lock','--root','catalog','--host','127.0.0.1','--port',process.env.PORT || '4321'],{cwd:root,stdio:'inherit'});
for (const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>child.kill(signal));
child.on('exit',code=>{clearInterval(timer); process.exit(code || 0);});
