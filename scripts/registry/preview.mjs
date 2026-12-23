import {readFile, writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {build} from 'vite';
import {resolve} from 'node:path';

export async function webReactPreview(outDir) {
  await build({
    root: resolve('examples/web-react'), configFile: false, publicDir: false, base: './',
    build: {outDir, emptyOutDir: true, license: {fileName: 'third-party.md'}},
  });
}

export async function preview(outDir) {
  const result = await build({
    root: resolve('catalog/preview'), configFile: false, publicDir: false, base: './',
    build: {
      outDir, emptyOutDir: true, license: {fileName: 'third-party.md'},
      rolldownOptions: {
        onLog(level, log, handler) {
          // This target is browser-only. Client directives remain in registry source.
          if (log.code === 'MODULE_LEVEL_DIRECTIVE' && log.message.includes('use client')) return;
          handler(level, log);
        },
      },
    },
  });
  const sizes = {js: 0, css: 0};
  for (const {type, fileName, code, source} of result.output) {
    const ext = fileName.split('.').at(-1);
    if (Object.hasOwn(sizes, ext)) sizes[ext] += gzipSync(type === 'chunk' ? code : source).length;
  }
  console.log('Compressed preview bytes including React and Geist', sizes);
  if (!sizes.js || !sizes.css || sizes.js > 125000 || sizes.css > 60000) {
    throw new Error('Unexpected preview bundle size. Review imports before changing budgets.');
  }

  // An offline review copy must keep the font and all notices, with no
  // reference to a running dev server or an authenticated registry.
  const chunks = result.output.filter(file => file.type === 'chunk');
  const styles = result.output.filter(file => file.fileName.endsWith('.css'));
  if (chunks.length !== 1 || styles.length !== 1) throw new Error('Expected a single-file preview bundle');
  const notices = await Promise.all([
    'LICENSE', 'assets/fonts/GEIST-LICENSE.txt', resolve(outDir, 'third-party.md'),
  ].map(file => readFile(file, 'utf8')));
  const template = (await readFile(resolve(outDir, 'index.html'), 'utf8'))
    .replace('<title>Primer preview</title>', '<title>Primer · Records workspace</title>');
  const scriptTag = `<script type="module" crossorigin src="./${chunks[0].fileName}"></script>`;
  const styleTag = `<link rel="stylesheet" crossorigin href="./${styles[0].fileName}">`;
  if (!template.includes(scriptTag) || !template.includes(styleTag)) {
    throw new Error('Expected Vite script and stylesheet tags in preview HTML');
  }
  const html = template
    .replace(scriptTag, () =>
      `<script type="module" src="data:text/javascript;base64,${Buffer.from(chunks[0].code).toString('base64')}"></script>`)
    .replace(styleTag, () => `<style>${styles[0].source}</style>`)
    .replace('</body>', () => `<template id="licenses">${notices.join('\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</template></body>`);
  await writeFile(resolve(outDir, '../examples/Primer-Workspace.html'), html);
}
