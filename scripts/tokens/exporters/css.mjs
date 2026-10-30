import {cssName} from '../css-name.mjs';

export function css(model) {
  const name = token => cssName(token.path, model.prefix);
  const lines = (tokens, theme) => tokens.map(token => `  ${name(token)}: ${token.css[theme]};`).join('\n');
  const block = (selector, body) => `${selector} {\n${body}\n}\n`;
  let output = '/* Generated from tokens/*.yaml. Run npm run build. */\n';
  output += block(':root', lines(model.emitted.unthemed, model.defaultTheme));
  output += block(`:root, [data-primer-theme="${model.defaultTheme}"]`, `  color-scheme: ${model.defaultTheme};\n${lines(model.emitted.themed, model.defaultTheme)}`);
  for (const theme of model.themes) {
    if (theme === model.defaultTheme) continue;
    output += block(`[data-primer-theme="${theme}"]`, `  color-scheme: ${theme};\n${lines(model.emitted.themed, theme)}`);
  }
  for (const accent of model.accents ?? []) {
    for (const theme of model.themes) {
      const body = Object.entries(accent.css[theme]).map(([variable, value]) => `  ${variable}: ${value};`).join('\n');
      const selector = theme === model.defaultTheme
        ? `:root[data-primer-accent="${accent.name}"], [data-primer-theme="${theme}"][data-primer-accent="${accent.name}"]`
        : `[data-primer-theme="${theme}"][data-primer-accent="${accent.name}"]`;
      output += block(selector, body);
    }
  }
  return output;
}
