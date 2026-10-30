import {descriptionFor} from '../model.mjs';

function put(object, name, token) {
  const keys = name.split('.');
  let group = object;
  for (const key of keys.slice(0, -1)) {
    if (!Object.hasOwn(group, key)) Object.defineProperty(group, key, {value: Object.create(null), enumerable: true, writable: true, configurable: true});
    group = group[key];
  }
  const last = keys.at(-1);
  if (Object.hasOwn(group, last) && group[last] && !group[last].$type) {
    for (const [key, value] of Object.entries(token)) Object.defineProperty(group[last], key, {value, enumerable: true, writable: true, configurable: true});
    return;
  }
  Object.defineProperty(group, last, {value: token, enumerable: true, writable: true, configurable: true});
}

function leaf(model, token, theme) {
  const slot = token.themed ? theme : 'global';
  const ref = token.ref[token.themed ? theme : model.defaultTheme];
  const target = ref ? model.byPath.get(ref) : null;
  let value = target ? `{${target.themed ? theme : 'global'}.${ref}}` : token.resolved[token.themed ? theme : model.defaultTheme].value;
  if (!target && token.type === 'letterSpacing' && value?.unit === '%') {
    const sizeToken = model.byPath.get(token.tracks);
    const size = sizeToken?.resolved?.[theme]?.value;
    if (!size || (size.unit !== 'px' && size.unit !== 'rem')) throw new Error(`${token.path} needs a px or rem size token`);
    const px = size.unit === 'px' ? size.value : size.value * 16;
    value = {value: Math.round(px * (value.value / 100) * 1000) / 1000, unit: 'px'};
  }
  const node = {$type: token.resolved[theme].type, $value: value};
  const description = descriptionFor(token, slot);
  if (description) node.$description = description;
  if (token.deprecated) {
    node.$extensions = {'io.primer': {deprecated: token.deprecated, ...(token.replacedBy ? {replacedBy: token.replacedBy} : {})}};
  }
  return node;
}

export function dtcg(model) {
  const symbols = {};
  for (const [key, value] of model.symbols) symbols[key] = value;
  const document = {
    $extensions: {
      'io.primer': {specVersion: model.specVersion, themes: [...model.themes]},
      'io.primer.terminalSymbols': symbols,
    },
    global: Object.create(null),
    dark: Object.create(null),
    light: Object.create(null),
  };
  for (const token of model.tokens) {
    if (!token.themed) put(document.global, token.path, leaf(model, token, model.defaultTheme));
  }
  for (const theme of model.themes) {
    for (const token of model.tokens) if (token.themed) put(document[theme], token.path, leaf(model, token, theme));
  }
  return JSON.stringify(document, null, 2) + '\n';
}
