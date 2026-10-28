import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { printingBlockArt } from '../original-source.mjs';

const root = new URL('./', import.meta.url);
const original = printingBlockArt();
const groups = [...original.matchAll(/<g fill="[^"]+">([\s\S]*?)<\/g>/g)].map(match => match[1]);
const face = groups[2];
const carving = groups[3];
const palette = { face: '#f2bf79', ink: '#193f37', paper: '#f6f3e9' };
const determinant = 273 * 252 + 17 * 104;
const a = 100 * 252 / determinant;
const b = 100 * 17 / determinant;
const c = -100 * 104 / determinant;
const d = 100 * 273 / determinant;
const e = 14 - a * 124 - c * 103;
const f = 14 - b * 124 - d * 103;

const studies = [
  {
    id: 'a-face-only',
    label: 'A / FACE ONLY',
    note: 'Original angle and carving; side walls removed',
    art: () => `<g transform="translate(64 64) scale(${108 / 380}) translate(-314 -220.5)"><g fill="${palette.face}">${face}</g><g fill="${palette.ink}">${carving}</g></g>`,
  },
  {
    id: 'b-front-facing',
    label: 'B / FRONT FACING',
    note: 'Original carving straightened into a flat plate',
    art: () => `<rect x="14" y="14" width="100" height="100" rx="4" fill="${palette.face}"/><g fill="${palette.ink}" transform="matrix(${a} ${b} ${c} ${d} ${e} ${f})">${carving}</g>`,
  },
  {
    id: 'c-flat-silhouette',
    label: 'C / ONE SOLID PIECE',
    note: 'Original contour and grip notch; one-color impression',
    art: key => `<g color="${palette.ink}">${printingBlockArt('mono').replaceAll('id="cut"', `id="cut-${key}"`).replaceAll('url(#cut)', `url(#cut-${key})`).replace('<g fill="black">', '<g fill="black" transform="translate(-24 26)">')}</g>`,
  },
];

for (const study of studies) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 128 128" role="img" aria-label="Primer ${study.label}">${study.art(study.id)}</svg>`;
  await writeFile(new URL(`${study.id}.svg`, root), svg + '\n');
  await sharp(Buffer.from(svg)).png().toFile(fileURLToPath(new URL(`${study.id}.png`, root)));
}

const cells = studies.map((study, index) => {
  const x = index * 540;
  const small = [24, 32, 48].map((size, i) => {
    const center = [198, 270, 350][i];
    return `<g transform="translate(${center - size / 2} ${618 - size / 2}) scale(${size / 128})">${study.art(`${index}-${size}`)}</g><text x="${center}" y="665" text-anchor="middle" font-size="12" fill="#69665e">${size}px</text>`;
  }).join('');
  return `<g transform="translate(${x} 0)"><g transform="translate(86 130) scale(2.875)">${study.art(`large-${index}`)}</g><text x="270" y="535" text-anchor="middle" fill="#292724" font-size="20" font-weight="700" letter-spacing="2">${study.label}</text><text x="270" y="569" text-anchor="middle" fill="#69665e" font-size="15">${study.note}</text>${small}</g>`;
}).join('');
const board = `<svg xmlns="http://www.w3.org/2000/svg" width="1620" height="730" viewBox="0 0 1620 730"><rect width="1620" height="730" fill="${palette.paper}"/><g font-family="Arial, sans-serif"><text x="64" y="55" fill="#292724" font-size="29" font-weight="700">Primer / The original, flattened</text><text x="64" y="88" fill="#69665e" font-size="17">Three ways to keep the original carved motif without a three-dimensional body.</text>${cells}</g></svg>`;
await writeFile(new URL('comparison.svg', root), board + '\n');
await sharp(Buffer.from(board)).png().toFile(fileURLToPath(new URL('comparison.png', root)));
await writeFile(new URL('studies.json', root), JSON.stringify({
  source: 'assets/brand/explorations/2026-10-18/original-source.mjs',
  originalSource: 'packages/brand/src/printing-block.mjs',
  method: 'Direct SVG derivatives of the canonical printing-block artwork.',
  productionAssetsChanged: false,
  palette,
  studies: studies.map(({ id, label, note }) => ({ id, label, note })),
  geometry: {
    a: 'Original front-face path and all carving paths unchanged; rear silhouette and facet seam omitted.',
    b: 'Original carving transformed with the inverse affine basis of the front face; square plate replaces perspective face.',
    c: 'Canonical monochrome silhouette with original carved shapes as transparent cutouts, shifted 24 source units left and 26 down to center them within the flattened silhouette.',
  },
}, null, 2) + '\n');
console.log('Saved three flat SVG studies, previews, and comparison sheet.');
