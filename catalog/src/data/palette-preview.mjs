import vueInkline from './vue-inkline.json' with {type: 'json'};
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
// Both source palettes use the same Primer role contract and CSS emitter.
const v = key => vueInkline.colors[key];
export const vuePreviewRoles = {
  dark: {
    canvas:v('dark-shade-50'), surface:v('dark-shade-50'), raised:v('gray-800'), text:v('gray-50'),
    muted:v('gray-300'), subtle:v('gray-300'), border:v('gray-500'), borderSubtle:v('gray-700'),
    accent:v('primary-300'), accentStrong:v('primary-200'), accentFill:v('primary-shade-50'), accentFillHover:v('primary-shade-100'),
    onAccent:v('white'), focus:v('primary-300'), success:v('success-300'), warning:v('warning-300'),
    error:v('danger-300'), dangerFill:v('danger-600'), info:v('info-300'),
  },
  light: {
    canvas:v('gray-50'), surface:v('white'), raised:v('gray-100'), text:v('gray-900'),
    muted:v('gray-700'), subtle:v('gray-700'), border:v('gray-600'), borderSubtle:v('gray-200'),
    accent:v('primary-700'), accentStrong:v('primary-800'), accentFill:v('primary-shade-50'), accentFillHover:v('primary-shade-100'),
    onAccent:v('white'), focus:v('primary-700'), success:v('success-800'), warning:v('warning-800'),
    error:v('danger-700'), dangerFill:v('danger-600'), info:v('info-800'),
  },
};
const vueStarlightColors = {
  dark: {'accent-low':v('primary-900'), accent:v('blue'), 'accent-high':v('primary-300'), white:v('gray-50'), 'gray-1':v('gray-100'), 'gray-2':v('gray-300'), 'gray-3':v('gray-400'), 'gray-4':v('gray-500'), 'gray-5':v('gray-700'), 'gray-6':v('gray-800'), black:v('dark-shade-50')},
  light: {'accent-low':v('primary-50'), accent:v('blue'), 'accent-high':v('primary-700'), white:v('gray-900'), 'gray-1':v('gray-800'), 'gray-2':v('gray-700'), 'gray-3':v('gray-600'), 'gray-4':v('gray-400'), 'gray-5':v('gray-200'), 'gray-6':v('gray-100'), 'gray-7':v('gray-50'), black:v('gray-50')},
};
export const palettePreviews = {
  icor: {roles:previewRoles, chrome:starlightColors},
  vue: {roles:vuePreviewRoles, chrome:vueStarlightColors},
};
const cssRoles = {canvas:'background-subdued',surface:'background-base',raised:'background-strong',text:'text-base',muted:'text-subdued',subtle:'text-subtle',border:'border-base',borderSubtle:'border-subdued',accent:'accent-base',accentStrong:'accent-strong',accentFill:'accent-fill',accentFillHover:'accent-fill-hover',onAccent:'accent-on-fill',focus:'focus',success:'success-base',warning:'warning-base',error:'critical-base',dangerFill:'critical-fill',info:'info-base'};
export const palettePreviewCss = Object.entries(palettePreviews).flatMap(([palette, preview]) => ['dark', 'light'].map(mode => {
  const variables = [
    ...Object.entries(preview.roles[mode]).map(([key, hex]) => `--primer-color-${cssRoles[key]}:${hex}`),
    ...Object.entries(preview.chrome[mode]).map(([key, hex]) => `--sl-color-${key}:${hex}`),
  ];
  return `:root[data-palette="${palette}"][data-theme="${mode}"]{${variables.join(';')}}`;
})).join('\n');
