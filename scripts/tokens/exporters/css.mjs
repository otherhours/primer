import {cssName} from '../css-name.mjs';
import {TokenError} from '../error.mjs';

// Density changes a small set of semantic dimensions, never the application's
// own layout or theme. Keep public variable definitions in generated CSS.
function desktopDensity(model, block) {
  const prefix = 'desktop.density.comfortable.';
  if (!model.tokens.some(token => token.path.startsWith(prefix))) return '';
  const alias = (role, variant = role) => {
    const target = model.byPath.get(`desktop.${role}`);
    const source = model.byPath.get(`${prefix}${variant}`);
    if (!target || !source || target.type !== source.type) {
      throw new TokenError(`Comfortable density needs matching desktop.${role} and ${prefix}${variant} tokens`, 'desktop.yaml', 1);
    }
    return `  ${cssName(target.path, model.prefix)}: var(${cssName(source.path, model.prefix)});`;
  };
  const roles = ['font-size', 'control-height', 'row-height', 'sidebar-width', 'content-width', 'content-space', 'section-space'];
  const selector = '.primer-desktop[data-primer-density="comfortable"]';
  const breakpoint = model.byPath.get(`${prefix}viewport-narrow`);
  if (!breakpoint || breakpoint.type !== 'dimension' || breakpoint.themed || breakpoint.raw.all.kind !== 'literal') {
    throw new TokenError('Comfortable density needs a literal viewport-narrow dimension', 'desktop.yaml', 1);
  }
  const narrow = [alias('sidebar-width', 'sidebar-width-narrow'), alias('content-space', 'content-space-narrow')].join('\n');
  return block(selector, roles.map(role => alias(role)).join('\n')) +
    `@media (max-width: ${breakpoint.css[model.defaultTheme]}) {\n${block(selector, narrow)}}\n`;
}

// The open canvas changes semantic foundations only. Navigation, columns and
// responsive stacking remain in the application, not in this token adapter.
function desktopOpenCanvas(model, block) {
  const prefix = 'desktop.layout.open-canvas.';
  if (!model.tokens.some(token => token.path.startsWith(prefix))) return '';
  const alias = (role, variant = role) => {
    const target = model.byPath.get(`desktop.${role}`);
    const source = model.byPath.get(`${prefix}${variant}`);
    if (!target || !source || target.type !== source.type) {
      throw new TokenError(`Open-canvas layout needs matching desktop.${role} and ${prefix}${variant} tokens`, 'desktop.yaml', 1);
    }
    return `  ${cssName(target.path, model.prefix)}: var(${cssName(source.path, model.prefix)});`;
  };
  const roles = ['canvas', 'sidebar', 'toolbar', 'surface', 'inset', 'text', 'muted', 'subtle', 'border', 'separator', 'selection', 'selection-text', 'toolbar-height', 'content-width', 'title-size', 'detail-width', 'context-space'];
  const selector = '.primer-desktop[data-primer-layout="open-canvas"]';
  const breakpoint = model.byPath.get(`${prefix}viewport-narrow`);
  if (!breakpoint || breakpoint.type !== 'dimension' || breakpoint.themed || breakpoint.raw.all.kind !== 'literal') {
    throw new TokenError('Open-canvas layout needs a literal viewport-narrow dimension', 'desktop.yaml', 1);
  }
  const narrow = ['title-size', 'detail-width', 'context-space'].map(role => alias(role, `${role}-narrow`)).join('\n');
  return block(selector, roles.map(role => alias(role)).join('\n')) +
    `@media (max-width: ${breakpoint.css[model.defaultTheme]}) {\n${block(selector, narrow)}}\n`;
}

export function css(model, {scoped = false} = {}) {
  const root = scoped ? '[data-primer-theme]' : ':root';
  const defaultRoot = scoped ? '' : ':root, ';
  const name = token => cssName(token.path, model.prefix);
  const lines = (tokens, theme) => tokens.map(token => `  ${name(token)}: ${token.css[theme]};`).join('\n');
  const block = (selector, body) => `${selector} {\n${body}\n}\n`;
  let output = '/* Generated from tokens/*.yaml. Run npm run build. */\n';
  output += block(root, lines(model.emitted.unthemed, model.defaultTheme));
  output += block(`${defaultRoot}[data-primer-theme="${model.defaultTheme}"], [data-primer-theme="system"]`, `  color-scheme: ${model.defaultTheme};\n${lines(model.emitted.themed, model.defaultTheme)}`);
  for (const theme of model.themes) {
    if (theme === model.defaultTheme) continue;
    output += block(`[data-primer-theme="${theme}"]`, `  color-scheme: ${theme};\n${lines(model.emitted.themed, theme)}`);
  }
  const alternateTheme = model.themes.find(theme => theme !== model.defaultTheme);
  const systemSelector = '[data-primer-theme="system"]';
  output += `@media (prefers-color-scheme: ${alternateTheme}) {\n${block(systemSelector, `  color-scheme: ${alternateTheme};\n${lines(model.emitted.themed, alternateTheme)}`)}}\n`;
  for (const accent of model.accents ?? []) {
    for (const theme of model.themes) {
      const body = Object.entries(accent.css[theme]).map(([variable, value]) => `  ${variable}: ${value};`).join('\n');
      const selector = !scoped && theme === model.defaultTheme
        ? `:root[data-primer-accent="${accent.name}"], [data-primer-theme="${theme}"][data-primer-accent="${accent.name}"]`
        : `[data-primer-theme="${theme}"][data-primer-accent="${accent.name}"]`;
      output += block(selector, body);
    }
    const systemBody = theme => Object.entries(accent.css[theme]).map(([variable, value]) => `  ${variable}: ${value};`).join('\n');
    const selector = `${systemSelector}[data-primer-accent="${accent.name}"]`;
    output += block(selector, systemBody(model.defaultTheme));
    output += `@media (prefers-color-scheme: ${alternateTheme}) {\n${block(selector, systemBody(alternateTheme))}}\n`;
  }
  output += desktopDensity(model, block);
  output += desktopOpenCanvas(model, block);
  return output;
}
