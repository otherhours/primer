import vueInkline from './vue-inkline.json' with {type: 'json'};

// Exploration-only source data. These candidates do not enter Primer's token build.
export const colorSources = [
  {id: 'primer', name: 'Primer', note: 'Current palette'},
  {id: 'icor', name: 'ICOR Inkline', note: 'Candidate primitives · Ink / Paper'},
  {id: 'vue', name: 'Vue Inkline', note: `v${vueInkline.source.version} · extracted primitives`, url: vueInkline.source.valuesUrl},
];

export const colorFamilies = [
  {id: 'neutrals', name: 'Neutrals'},
  {id: 'brown', name: 'Brown'},
  {id: 'orange', name: 'Orange'},
  {id: 'yellow', name: 'Yellow / amber'},
  {id: 'green', name: 'Green'},
  {id: 'red', name: 'Red'},
  {id: 'blue', name: 'Blue / cyan'},
  {id: 'indigo', name: 'Indigo'},
  {id: 'burgundy', name: 'Burgundy'},
  {id: 'purple', name: 'Purple'},
  {id: 'pink', name: 'Pink'},
];

const pairedColors = [
  ['orange', 'Orange', '#FF5A2D', '#D43F16'],
  ['orange', 'Orange ↑', '#FF7248', '#8F2E10'],
  ['orange', 'Orange Light', '#FF8A66', '#E06A44'],
  ['blue', 'Cyan', '#7A99A1', '#4E6B73'],
  ['yellow', 'Yellow', '#C2A35C', '#7F662F'],
  ['indigo', 'Indigo', '#8087A6', '#565E7E'],
  ['burgundy', 'Burgundy', '#A87795', '#7C5570'],
  ['green', 'Success', '#7D9A7F', '#5E7A60'],
  ['red', 'Destructive', '#D33737', '#D33737'],
];

export const icorColors = [
  ...pairedColors.map(([family, name, ink, paper]) => ({source: 'icor', family, name, variants: [{name: 'Ink', hex: ink}, {name: 'Paper', hex: paper}]})),
  ...[
    ['Dark neutral', ['#07080B', '#090A0C', '#0F1113', '#16181A', '#1B1C1F']],
    ['Paper neutral', ['#EDE9DF', '#F1EDE2', '#F6F3EC', '#FFFDF7']],
  ].flatMap(([name, values]) => values.map((hex, index) => ({source: 'icor', family: 'neutrals', name: `${name} ${index + 1}`, variants: [{name: name.startsWith('Dark') ? 'Dark' : 'Paper', hex}]}))),
];

// Read the resolved canonical palette, so comparisons follow future Primer edits.
export function primerColors(theme) {
  const families = {sand: 'neutrals', white: 'neutrals', brown: 'brown', amber: 'yellow', green: 'green', red: 'red', blue: 'blue'};
  return Object.entries(theme).filter(([key]) => key.startsWith('palette.')).map(([key, hex]) => {
    const [, hue, shade] = key.split('.');
    return {source: 'primer', family: families[hue] || hue, name: `${hue[0].toUpperCase()}${hue.slice(1)}${shade ? ` ${shade}` : ''}`, key, variants: [{name: 'Primitive', hex: hex.toUpperCase()}]};
  });
}

// Upstream role names identify the extracted ramps; they do not define Primer roles.
export const vueColors = Object.entries(vueInkline.colors).map(([key, hex]) => {
  const hue = key.split('-')[0];
  const families = {gray:'neutrals', white:'neutrals', black:'neutrals', dark:'neutrals', light:'neutrals', primary:'blue', secondary:'purple', success:'green', info:'blue', warning:'yellow', danger:'red', teal:'blue'};
  const name = key.split('-').map(word => word[0].toUpperCase()+word.slice(1)).join(' ');
  return {source:'vue', family:families[hue] || hue, name, key:`color-${key}`, variants:[{name:'Primitive', hex}]};
});
