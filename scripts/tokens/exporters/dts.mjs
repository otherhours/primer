const valueType = {
  color: 'string',
  space: 'string',
  radius: 'string',
  fontSize: 'string',
  dimension: 'string',
  letterSpacing: 'string',
  duration: 'string',
  fontFamily: 'string',
  fontWeight: 'number',
  lineHeight: 'number',
  cells: 'number',
  number: 'number',
  easing: 'readonly [number, number, number, number]',
  string: 'string',
  shadow: 'string',
};

export function dts(model) {
  const fields = [];
  for (const token of model.tokens) {
    if (token.visibility === 'internal') continue;
    const note = token.deprecated ? `  /** @deprecated ${token.replacedBy ? `Use ${token.replacedBy}.` : token.deprecated} */\n` : '';
    fields.push(`${note}  readonly ${JSON.stringify(token.path)}: ${valueType[token.type] ?? 'string'};`);
  }
  for (const [key] of model.symbols) fields.push(`  readonly ${JSON.stringify(key)}: string;`);
  for (const [alias, target] of model.symbolAliases ?? []) fields.push(`  /** @deprecated Use ${target}. */\n  readonly ${JSON.stringify(alias)}: string;`);
  return `/** Generated from tokens/*.yaml. Run npm run build. */\nexport type PrimerThemeName = ${model.themes.map(theme => JSON.stringify(theme)).join(' | ')};\nexport interface PrimerTokens {\n${fields.join('\n')}\n}\nexport interface PrimerThemes {\n${model.themes.map(theme => `  readonly ${theme}: PrimerTokens;`).join('\n')}\n}\n`;
}
