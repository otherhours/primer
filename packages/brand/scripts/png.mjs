import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const {default:sharp}=await import(process.env.BRAND_SHARP_MODULE || 'sharp');
const manifest = JSON.parse(await fs.readFile(path.join(root,'manifest.json'),'utf8'));
for(const product of Object.keys(manifest.products)){
 const dir=path.join(root,'assets',product);
 for(const size of [16,32,48,64,128,256,512,1024]){
  await sharp(path.join(dir,size<48?'favicon.svg':'icon-light.svg')).resize(size,size).png().toFile(path.join(dir,`icon-${size}.png`));
 }
 await sharp(path.join(dir,'mark.svg')).resize(512,512).png().toFile(path.join(dir,'mark-512.png'));
 for(const theme of ['light','dark'])await sharp(path.join(dir,`lockup-${theme}.svg`)).resize(1200,384).png().toFile(path.join(dir,`lockup-${theme}.png`));
}
await sharp(path.join(root,'preview.svg')).resize(1860,1200).png().toFile(path.join(root,'preview.png'));
console.log('Rendered icons (16–1024px), transparent marks, lockups and preview.');
