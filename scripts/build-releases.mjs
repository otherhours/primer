import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {assembleDevelopment, assembleRelease, defaultRoot, deliverOfflineRelease} from './releases.mjs';

export async function main(args = process.argv.slice(2)) {
  const known = new Set(['--development', '--release', '--deliver-wick', '--output']);
  const values = {};
  for (let index = 0; index < args.length; index++) {
    const argument = args[index];
    if (!known.has(argument)) throw new Error(`Unknown argument: ${argument}`);
    if (['--deliver-wick', '--output'].includes(argument)) {
      const value = args[++index];
      if (!value || value.startsWith('--')) throw new Error(`${argument} requires a path.`);
      values[argument] = path.resolve(value);
    } else values[argument] = true;
  }
  if (values['--release'] && values['--development']) throw new Error('Choose --release or --development, not both.');
  if (values['--release'] && values['--output']) throw new Error('Immutable releases use the retained releases/ archive.');
  if (values['--deliver-wick'] && !values['--release'] && !values['--development']) throw new Error('Development delivery requires explicit --development.');
  const result = values['--release']
    ? await assembleRelease({root: defaultRoot})
    : await assembleDevelopment({root: defaultRoot, ...(values['--output'] ? {outputDirectory: values['--output']} : {})});
  console.log(`Assembled ${result.manifest.kind} ${result.manifest.version}: ${result.directory}`);
  if (values['--deliver-wick']) {
    await deliverOfflineRelease({releaseDirectory: result.directory, destination: values['--deliver-wick'], allowDevelopment: values['--development'] === true});
    console.log(`Copied offline ${result.manifest.kind} ${result.manifest.version}: ${values['--deliver-wick']}`);
  }
  return result;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
