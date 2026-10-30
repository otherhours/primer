import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {TokenError} from './error.mjs';
import {loadTokens} from './load.mjs';
import {resolveModel} from './model.mjs';
import {css} from './exporters/css.mjs';
import {themes} from './exporters/json.mjs';
import {dtcg} from './exporters/dtcg.mjs';
import {contract} from './exporters/contract.mjs';
import {dts} from './exporters/dts.mjs';
import {shadcn} from './exporters/shadcn.mjs';
import {affine} from './exporters/affine.mjs';
export {cssName} from './css-name.mjs';
export {contrast} from './model.mjs';
export {loadTokens} from './load.mjs';

const exporters = {css, json: themes, dtcg, contract, dts, shadcn, affine};
export const tokensDirectory = fileURLToPath(new URL('../../tokens/', import.meta.url));

export function compile(directory = tokensDirectory) {
  const model = resolveModel(loadTokens(directory));
  const files = {};
  for (const pipeline of model.pipelines) {
    const exporter = exporters[pipeline.exporter];
    if (!exporter) throw new TokenError(`Unknown exporter: ${pipeline.exporter}`, 'pipelines.yaml', 1);
    if (files[pipeline.output]) throw new TokenError(`Pipelines write the same file: ${pipeline.output}`, 'pipelines.yaml', 1);
    files[pipeline.output] = exporter(model, pipeline);
  }
  return {model, files};
}

export const repoRoot = path.resolve(tokensDirectory, '..');
