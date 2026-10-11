import {buildLibrary, createLibrary, prepareLibrary} from './fractal-library.mjs';

if (process.argv.includes('--build')) {
  console.log(`Built Fractal library: ${await buildLibrary()}`);
} else {
  await prepareLibrary();
  const server = createLibrary({live: true}).web.server({port: Number(process.env.PROTOTYPES_PORT || 3000), host: '127.0.0.1', sync: false});
  await server.start();
  console.log('Fractal prototype library: http://127.0.0.1:' + server.port);
}
