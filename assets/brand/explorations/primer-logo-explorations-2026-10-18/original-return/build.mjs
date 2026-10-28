import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { printingBlockArt } from '../original-source.mjs';

const original = printingBlockArt();
const root = new URL('./', import.meta.url);
const originalColors = { body: '#193f37', seam: '#276154', face: '#f2bf79', carving: '#193f37' };
const studies = [
  { id: 'a-original', label: 'A / ORIGINAL', note: 'Original colors and original depth', ...originalColors, depth: 1 },
  { id: 'b-paper-face', label: 'B / PAPER FACE', note: 'Evergreen retained; apricot becomes warm paper', ...originalColors, face: '#e5ddcd', depth: 1 },
  { id: 'c-charcoal-ink', label: 'C / CHARCOAL INK', note: 'Apricot retained; evergreen becomes charcoal', ...originalColors, body: '#292724', seam: '#49443b', carving: '#292724', depth: 1 },
  { id: 'd-sand-charcoal', label: 'D / SAND + CHARCOAL', note: 'Original drawing in a neutral palette', body: '#292724', seam: '#49443b', face: '#e5ddcd', carving: '#292724', depth: 1 },
  { id: 'e-thinner-body', label: 'E / THINNER BODY', note: 'Original face, carving, and colors; reduced side depth', ...originalColors, depth: 0.55 },
  { id: 'f-dark-face', label: 'F / DARK FACE', note: 'Charcoal face, warm brown body, paper carving', body: '#7c654f', seam: '#a1896c', face: '#292724', carving: '#f2ebdd', depth: 1 },
];

function project(point, a, b) {
  const extrusion = [-60, 65];
  const edge = [b[0] - a[0], b[1] - a[1]];
  const cross = (u, v) => u[0] * v[1] - u[1] * v[0];
  const t = cross([point[0] - a[0], point[1] - a[1]], edge) / cross(extrusion, edge);
  const q = [point[0] - t * extrusion[0], point[1] - t * extrusion[1]];
  const position = Math.max(0, Math.min(1, ((q[0] - a[0]) * edge[0] + (q[1] - a[1]) * edge[1]) / (edge[0] ** 2 + edge[1] ** 2)));
  return [a[0] + position * edge[0], a[1] + position * edge[1]];
}

function thinPath(markup, depth, isSeam = false) {
  if (depth === 1) return markup;
  return markup.replace(/d="([^"]+)"/g, (_, path) => {
    let segment = 0;
    const next = path.replace(/([MLQCZ])([^MLQCZ]*)/g, (_, command, argumentsText) => {
      const index = segment++;
      const numbers = argumentsText.match(/-?\d*\.?\d+/g)?.map(Number) ?? [];
      const mapped = [];
      for (let i = 0; i < numbers.length; i += 2) {
        const point = [numbers[i], numbers[i + 1]];
        let target = point;
        if (isSeam) {
          if (point[1] > 380) target = [229, 355];
        } else if (index >= 4 && index <= 6) {
          target = project(point, [228, 355], [504, 325]);
        } else if (index === 7) {
          target = i === 0 ? [219, 357] : [216, 348];
        } else if (index >= 8 && command !== 'Z') {
          target = project(point, [124, 103], [216, 348]);
        }
        mapped.push(...point.map((v, axis) => Number((target[axis] + depth * (v - target[axis])).toFixed(3))));
      }
      return command + mapped.join(' ');
    });
    return `d="${next}"`;
  });
}

function art(study) {
  const fills = [study.body, study.seam, study.face, study.carving];
  let index = 0;
  return original.replace(/<g fill="[^"]+">([\s\S]*?)<\/g>/g, (_, inner) => {
    const group = index++;
    if (group === 0) inner = thinPath(inner, study.depth);
    if (group === 1) inner = thinPath(inner, study.depth, true);
    return `<g fill="${fills[group]}">${inner}</g>`;
  });
}

if (art(studies[0]) !== original) throw new Error('Original control must preserve canonical artwork exactly.');

const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
for (const study of studies) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 128 128" role="img" aria-label="Primer ${study.label}">${art(study)}</svg>`;
  await writeFile(new URL(`${study.id}.svg`, root), svg + '\n');
  await sharp(Buffer.from(svg)).png().toFile(fileURLToPath(new URL(`${study.id}.png`, root)));
}

const cells = studies.map((study, index) => {
  const x = (index % 3) * 600;
  const y = 116 + Math.floor(index / 3) * 550;
  return `<g transform="translate(${x} ${y})"><g transform="translate(92 0) scale(3.25)">${art(study)}</g><text x="300" y="454" text-anchor="middle" fill="#292724" font-size="20" font-weight="700" letter-spacing="2">${escape(study.label)}</text><text x="300" y="488" text-anchor="middle" fill="#69665e" font-size="16">${escape(study.note)}</text></g>`;
}).join('');
const board = `<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="1230" viewBox="0 0 1800 1230"><rect width="1800" height="1230" fill="#f6f3e9"/><g font-family="Arial, sans-serif"><text x="72" y="61" fill="#292724" font-size="29" font-weight="700">Primer / Original block studies</text><text x="72" y="93" fill="#69665e" font-size="17">Original vector contours retained. Compare palette first, then the amount of depth.</text>${cells}</g></svg>`;
await writeFile(new URL('comparison.svg', root), board + '\n');
await sharp(Buffer.from(board)).png().toFile(fileURLToPath(new URL('comparison.png', root)));
await writeFile(new URL('studies.json', root), JSON.stringify({
  source: 'assets/brand/explorations/2026-10-18/original-source.mjs',
  originalSource: 'packages/brand/src/printing-block.mjs',
  method: 'Direct SVG derivatives of the original artwork; no image generation or raster tracing.',
  geometry: 'A–D and F preserve all path geometry. E modifies only backing silhouette and seam; original printing face and carving are unchanged.',
  productionAssetsChanged: false,
  studies,
}, null, 2) + '\n');
console.log(`Saved ${studies.length} SVG studies, PNG previews, and comparison sheet.`);
