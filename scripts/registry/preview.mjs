import {gzipSync} from 'node:zlib';
import {build} from 'vite';
import {resolve} from 'node:path';

export async function preview(outDir) {
  const result = await build({
    root: resolve('catalog/preview'), configFile: false, publicDir: false, base: './',
    build: {
      outDir, emptyOutDir: true,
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
}
