function assign(object, key, value) {
  Object.defineProperty(object, key, {value, enumerable: true, writable: true, configurable: true});
}

export function themes(model) {
  const document = {};
  for (const theme of model.themes) {
    const values = {};
    for (const token of model.tokens) if (!token.themed && token.visibility !== 'internal') assign(values, token.path, token.json[theme]);
    for (const [key, value] of model.symbols) assign(values, key, value);
    for (const [alias, target] of model.symbolAliases ?? []) assign(values, alias, values[target]);
    for (const token of model.tokens) if (token.themed && token.visibility !== 'internal') assign(values, token.path, token.json[theme]);
    assign(document, theme, values);
  }
  return JSON.stringify(document, null, 2) + '\n';
}
