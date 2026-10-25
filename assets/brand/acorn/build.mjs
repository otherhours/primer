import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const sharpModule = process.env.BRAND_SHARP_MODULE;
const { default: sharp } = await import(sharpModule ? pathToFileURL(sharpModule).href : 'sharp');
const master = await fs.readFile(path.join(root, 'mark.svg'), 'utf8');
const colors = { evergreen: '#193F37', apricot: '#F1BC75', paper: '#F6F3E9', dark: '#131B1D' };
const sizes = [16, 24, 32, 48, 64, 128, 256, 512, 1024];
const mono = master.replaceAll(colors.evergreen, 'currentColor').replaceAll(colors.apricot, 'currentColor');
const reversed = master.replaceAll(colors.evergreen, colors.paper).replaceAll(colors.apricot, colors.paper);
const small = master.replace('M607 758H647V1150H607Z', 'M593 758H661V1150H593Z');

// The master remains the full-size artwork. Only the tiny icon's slit is widened.
function icon(source, title = 'Acorn app icon') {
  const inside = source.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s*<title[^>]*>.*?<\/title>/, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1254 1254" role="img" aria-label="${title}"><rect width="1254" height="1254" rx="256" fill="${colors.paper}"/><g transform="translate(-50.16 -50.16) scale(1.08)">${inside}</g></svg>\n`;
}
const iconArt = icon(master);
const smallIcon = icon(small);
await fs.writeFile(path.join(root, 'mark-mono.svg'), mono);
await fs.writeFile(path.join(root, 'mark-reversed.svg'), reversed);
await fs.writeFile(path.join(root, 'icon.svg'), iconArt);
await fs.writeFile(path.join(root, 'favicon.svg'), smallIcon);

for (const size of [128, 256, 512, 1024]) {
  await sharp(Buffer.from(master)).resize(size, size).png().toFile(path.join(root, `mark-${size}.png`));
}
await sharp(Buffer.from(reversed)).resize(512, 512).png().toFile(path.join(root, 'mark-reversed-512.png'));
for (const size of sizes) {
  await sharp(Buffer.from(size <= 24 ? smallIcon : iconArt)).resize(size, size).png().toFile(path.join(root, `icon-${size}.png`));
}

const icoImages = await Promise.all([16, 32, 48].map(size => fs.readFile(path.join(root, `icon-${size}.png`))));
const icoHeader = Buffer.alloc(6 + icoImages.length * 16);
icoHeader.writeUInt16LE(1, 2);
icoHeader.writeUInt16LE(icoImages.length, 4);
let offset = icoHeader.length;
icoImages.forEach((data, i) => {
  const size = [16, 32, 48][i];
  const entry = 6 + i * 16;
  icoHeader[entry] = size;
  icoHeader[entry + 1] = size;
  icoHeader.writeUInt16LE(1, entry + 4);
  icoHeader.writeUInt16LE(32, entry + 6);
  icoHeader.writeUInt32LE(data.length, entry + 8);
  icoHeader.writeUInt32LE(offset, entry + 12);
  offset += data.length;
});
await fs.writeFile(path.join(root, 'favicon.ico'), Buffer.concat([icoHeader, ...icoImages]));

const asData = (content, mime = 'image/svg+xml') => `data:${mime};base64,${Buffer.from(content).toString('base64')}`;
const reference = await fs.readFile(path.join(root, 'reference.png'));
const thumbnails = await Promise.all([16, 24, 32, 48, 64, 128].map(async size => ({ size, data: await fs.readFile(path.join(root, `icon-${size}.png`)) })));
let cursor = 84;
const sizeRow = thumbnails.map(({ size, data }) => {
  const width = Math.max(size, 56);
  const x = cursor + (width - size) / 2;
  cursor += width + 28;
  return `<image href="${asData(data, 'image/png')}" x="${x}" y="${1028 - size}" width="${size}" height="${size}"/><text x="${x + size / 2}" y="1062" text-anchor="middle" font-size="15" fill="#596565">${size}px</text>`;
}).join('');
const preview = `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1152" viewBox="0 0 1440 1152">
<rect width="1440" height="1152" fill="${colors.dark}"/>
<g font-family="Outfit, Arial, sans-serif">
<text x="48" y="62" font-size="38" font-weight="700" fill="${colors.paper}">Acorn · vector cleanup</text>
<text x="48" y="99" font-size="18" fill="#AAB5B3">Original silhouette. Smooth curves, flat colors, and a clean cut.</text>
<rect x="32" y="132" width="672" height="652" rx="20" fill="${colors.paper}"/>
<rect x="736" y="132" width="672" height="652" rx="20" fill="${colors.paper}"/>
<text x="64" y="178" font-size="24" font-weight="600" fill="#202A2C">Selected original</text>
<text x="768" y="178" font-size="24" font-weight="600" fill="#202A2C">Clean vector</text>
<image href="${asData(reference, 'image/png')}" x="88" y="196" width="560" height="560"/>
<image href="${asData(master)}" x="792" y="196" width="560" height="560"/>
<rect x="32" y="816" width="872" height="288" rx="20" fill="${colors.paper}"/>
<text x="64" y="862" font-size="24" font-weight="600" fill="#202A2C">App icons · actual sizes</text>
${sizeRow}
<rect x="936" y="816" width="472" height="288" rx="20" fill="#202A2C"/>
<text x="968" y="862" font-size="24" font-weight="600" fill="${colors.paper}">One color</text>
<image href="${asData(reversed)}" x="1088" y="870" width="210" height="210"/>
</g></svg>\n`;
await fs.writeFile(path.join(root, 'preview.svg'), preview);
await sharp(Buffer.from(preview)).png().toFile(path.join(root, 'preview.png'));

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Acorn · Clean vector</title><style>*{box-sizing:border-box}body{background:${colors.dark};color:${colors.paper};font:16px/1.5 system-ui;margin:0 auto;padding:24px;max-width:1488px}img{display:block;width:100%;height:auto}nav{display:flex;gap:24px;flex-wrap:wrap;margin:24px 8px}a{color:${colors.paper}}a:focus-visible{outline:3px solid ${colors.apricot};outline-offset:4px}</style><main><img src="preview.png" alt="Selected original acorn beside its clean vector version, app icon sizes and a one-color version"><nav aria-label="Downloads"><a href="../acorn-assets-2026-10-18.zip">Download asset pack</a><a href="mark.svg">Color SVG</a><a href="mark-mono.svg">One-color SVG</a><a href="mark-1024.png">Transparent PNG</a><a href="manifest.json">Asset details</a></nav></main></html>\n`;
await fs.writeFile(path.join(root, 'index.html'), html);
const manifest = {
  status: 'Selected original, cleaned as editable vector artwork',
  date: '2026-10-18',
  master: 'mark.svg',
  reference: 'reference.png',
  colors,
  geometry: 'Original cap, sweeping leaf-shaped stalk and full kernel preserved as smooth cubic paths; the lower split is regularized. Circular opening and constant-width slit are real cutouts.',
  monochrome: 'mark-mono.svg uses currentColor; mark-reversed.svg uses warm paper for dark surfaces.',
  smallIcons: '16px and 24px icons widen the slit optically; the main SVG and larger icons retain the master cut.',
  regeneration: 'Edit mark.svg, then run node build.mjs with sharp installed or BRAND_SHARP_MODULE set to its entry point.',
  exportedIconSizes: sizes,
  files: ['mark.svg', 'mark-mono.svg', 'mark-reversed.svg', 'icon.svg', 'favicon.svg', 'favicon.ico', ...[128, 256, 512, 1024].map(s => `mark-${s}.png`), 'mark-reversed-512.png', ...sizes.map(s => `icon-${s}.png`), 'preview.svg', 'preview.png', 'index.html', 'manifest.json', 'reference.png', 'build.mjs']
};
await fs.writeFile(path.join(root, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Exported SVG masters, transparent PNGs, ${sizes.length} app icon sizes, favicon and visual comparison.`);
