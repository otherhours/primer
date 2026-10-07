import {icorColors} from './color-collections.mjs';

// Catalog-only role assignments for trying ICOR as a complete palette.
// Candidate primitives and Primer's canonical token exports remain unchanged.
const value = (name, variant) => icorColors.find(color => color.name === name).variants.find(color => color.name === variant).hex;
const dark = number => value(`Dark neutral ${number}`, 'Dark');
const paper = number => value(`Paper neutral ${number}`, 'Paper');

export const previewRoles = {
  dark: {
    canvas: dark(1), surface: dark(2), raised: dark(4), text: paper(3),
    muted: value('Cyan', 'Ink'), subtle: value('Cyan', 'Ink'),
    border: value('Cyan', 'Paper'), borderSubtle: dark(5),
    accent: value('Orange Light', 'Ink'), accentStrong: value('Orange Light', 'Ink'),
    accentFill: value('Orange', 'Ink'), accentFillHover: value('Orange ↑', 'Ink'),
    onAccent: dark(1), focus: value('Orange Light', 'Ink'),
    success: value('Success', 'Ink'), warning: value('Yellow', 'Ink'),
    error: value('Destructive', 'Ink'), dangerFill: value('Destructive', 'Ink'),
    info: value('Cyan', 'Ink'),
  },
  light: {
    canvas: paper(3), surface: paper(4), raised: paper(1), text: dark(3),
    muted: value('Cyan', 'Paper'), subtle: value('Cyan', 'Paper'),
    border: value('Cyan', 'Paper'), borderSubtle: paper(1),
    accent: value('Orange ↑', 'Paper'), accentStrong: value('Orange ↑', 'Paper'),
    accentFill: value('Orange ↑', 'Paper'), accentFillHover: value('Orange', 'Paper'),
    onAccent: paper(4), focus: value('Orange ↑', 'Paper'),
    success: value('Success', 'Paper'), warning: value('Yellow', 'Paper'),
    error: value('Destructive', 'Paper'), dangerFill: value('Destructive', 'Paper'),
    info: value('Cyan', 'Paper'),
  },
};

const starlightColors = {
  dark: {'accent-low': value('Orange ↑', 'Paper'), accent: value('Orange', 'Ink'), 'accent-high': value('Orange Light', 'Ink'), white: paper(3), 'gray-1': paper(1), 'gray-2': value('Cyan', 'Ink'), 'gray-3': value('Cyan', 'Ink'), 'gray-4': value('Cyan', 'Paper'), 'gray-5': dark(5), 'gray-6': dark(4), black: dark(1)},
  light: {'accent-low': paper(1), accent: value('Orange', 'Paper'), 'accent-high': value('Orange ↑', 'Paper'), white: dark(3), 'gray-1': dark(4), 'gray-2': value('Cyan', 'Paper'), 'gray-3': value('Cyan', 'Paper'), 'gray-4': value('Cyan', 'Ink'), 'gray-5': paper(1), 'gray-6': paper(2), 'gray-7': paper(3), black: paper(3)},
};
const kebab = key => key.replace(/[A-Z]/g, char => `-${char.toLowerCase()}`);
export const palettePreviewCss = ['dark', 'light'].map(mode => {
  const variables = [
    ...Object.entries(previewRoles[mode]).map(([key, hex]) => `--primer-color-${kebab(key)}:${hex}`),
    ...Object.entries(starlightColors[mode]).map(([key, hex]) => `--sl-color-${key}:${hex}`),
  ];
  return `:root[data-palette="icor"][data-theme="${mode}"]{${variables.join(';')}}`;
}).join('\n');
