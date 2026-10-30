/** Core AFFiNE v1 and v2 variables. Not a copy of the AFFiNE theme, and not a Craft claim. */

const roles = {
  '--affine-background-primary-color': 'color.background.base',
  '--affine-background-secondary-color': 'color.background.subdued',
  '--affine-background-tertiary-color': 'color.background.strong',
  '--affine-background-overlay-panel-color': 'color.background.base',
  '--affine-text-primary-color': 'color.text.base',
  '--affine-text-secondary-color': 'color.text.subdued',
  '--affine-text-disable-color': 'color.text.subtle',
  '--affine-text-emphasis-color': 'color.accent.base',
  '--affine-placeholder-color': 'color.text.subtle',
  '--affine-icon-color': 'color.text.subdued',
  '--affine-border-color': 'color.border.subdued',
  '--affine-divider-color': 'color.border.subdued',
  '--affine-primary-color': 'color.accent.fill',
  '--affine-link-color': 'color.accent.base',
  '--affine-error-color': 'color.critical.base',
  '--affine-warning-color': 'color.warning.base',
  '--affine-success-color': 'color.success.base',
  '--affine-v2-layer-background-primary': 'color.background.base',
  '--affine-v2-layer-background-secondary': 'color.background.subdued',
  '--affine-v2-layer-background-tertiary': 'color.background.strong',
  '--affine-v2-text-primary': 'color.text.base',
  '--affine-v2-text-secondary': 'color.text.subdued',
  '--affine-v2-text-tertiary': 'color.text.subtle',
  '--affine-v2-text-emphasis': 'color.accent.base',
  '--affine-v2-text-link': 'color.accent.base',
  '--affine-v2-text-placeholder': 'color.text.subtle',
  '--affine-v2-text-disable': 'color.text.subtle',
  '--affine-v2-icon-primary': 'color.text.base',
  '--affine-v2-icon-secondary': 'color.text.subdued',
  '--affine-v2-icon-tertiary': 'color.text.subtle',
  '--affine-v2-button-primary': 'color.accent.fill',
  '--affine-v2-button-secondary': 'color.background.strong',
  '--affine-v2-button-error': 'color.critical.fill',
  '--affine-v2-status-error': 'color.critical.base',
  '--affine-v2-status-success': 'color.success.base',
  '--affine-v2-input-background': 'color.background.base',
  '--affine-v2-input-border-default': 'color.border.base',
  '--affine-v2-input-border-active': 'color.focus',
  '--affine-v2-input-border-error': 'color.critical.base',
  '--affine-v2-selfhost-layer-background-primary': 'color.background.base',
  '--affine-v2-selfhost-layer-background-secondary': 'color.background.subdued',
};

const accentRoles = ['--affine-primary-color', '--affine-text-emphasis-color', '--affine-link-color', '--affine-v2-text-emphasis', '--affine-v2-text-link', '--affine-v2-button-primary'];

function rgb(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(value => parseInt(value, 16));
  return `rgb(${r}, ${g}, ${b})`;
}

function color(model, tokenPath, theme, accent) {
  const hex = accent?.hex?.[theme]?.[tokenPath] ?? model.byPath.get(tokenPath)?.json?.[theme];
  if (typeof hex !== 'string' || !hex.startsWith('#')) throw new Error(`AFFiNE adapter needs a color: ${tokenPath}`);
  return rgb(hex);
}

function block(model, theme, accent) {
  const chosen = accent ? Object.fromEntries(accentRoles.map(name => [name, roles[name]])) : roles;
  const lines = Object.entries(chosen).map(([name, tokenPath]) => `  ${name}: ${color(model, tokenPath, theme, accent)};`);
  if (!accent) lines.push(`  --affine-font-family: ${model.byPath.get('font.body').json[theme]};`);
  return lines.join('\n');
}

export function affine(model) {
  const parts = [
    [
      '/* Generated from tokens/*.yaml. Reference only: Notami does not import this file.',
      '   Core AFFiNE v1 and v2 names. Load after @toeverything/theme/style.css; the selectors tie on specificity.',
      '   Modal scrims and inverted tooltips stay AFFiNE\'s. No Craft fidelity is claimed; Notami\'s design gate is open. */',
    ].join('\n'),
    `:root, [data-theme="light"] {\n${block(model, 'light')}\n}`,
    `[data-theme="dark"] {\n${block(model, 'dark')}\n}`,
  ];
  for (const accent of model.accents ?? []) {
    parts.push(`[data-theme="light"][data-primer-accent="${accent.name}"] {\n${block(model, 'light', accent)}\n}`);
    parts.push(`[data-theme="dark"][data-primer-accent="${accent.name}"] {\n${block(model, 'dark', accent)}\n}`);
  }
  return parts.join('\n\n') + '\n';
}
