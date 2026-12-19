import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, cpSync, readFileSync, writeFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {compile, contrast} from '../scripts/tokens/index.mjs';
import {cssName} from '../scripts/tokens/css-name.mjs';

const built = compile();
const themes = JSON.parse(built.files['dist/themes.json']);
const tokensDir = new URL('../tokens/', import.meta.url);

function withTokens(edit) {
  const dir = mkdtempSync(path.join(tmpdir(), 'primer-tokens-'));
  cpSync(tokensDir, dir, {recursive: true});
  edit(dir);
  try { return compile(dir); }
  finally { rmSync(dir, {recursive: true, force: true}); }
}
function replace(dir, file, from, to) {
  const target = path.join(dir, file);
  const text = readFileSync(target, 'utf8');
  if (!text.includes(from)) throw new Error(`Missing ${JSON.stringify(from)} in ${file}`);
  writeFileSync(target, text.replace(from, to));
}

test('both themes resolve the same semantic contract', () => {
  assert.deepEqual(Object.keys(themes.dark).sort(), Object.keys(themes.light).sort());
  assert.ok(Object.keys(themes.dark).length >= 70);
});

test('palette edits propagate through semantic aliases and all generated themes', () => {
  const changed = withTokens(dir => replace(dir, 'color.yaml', '"#fa9858"', '"#eeeeff"'));
  assert.equal(JSON.parse(changed.files['dist/themes.json']).dark['color.accent.base'], '#eeeeff');
  assert.match(changed.files['dist/tokens.css'], /--primer-palette-orange-300: #eeeeff/);
  assert.equal(JSON.parse(changed.files['dist/tokens.dtcg.json']).global.palette.orange['300'].$value.components[2], 1);
});

test('authored references, missing targets, cycles and type mismatches are rejected', () => {
  assert.throws(() => withTokens(dir => replace(dir, 'color.yaml', 'dark: palette.neutral.975', 'dark: palette.missing')), /color\.yaml:\d+: Missing reference/);
  assert.throws(() => withTokens(dir => writeFileSync(path.join(dir, 'color.yaml'), 'color:\n  type: color\n  a:\n    value: color.b\n  b:\n    value: color.a\n')), /Circular reference/);
  assert.throws(() => withTokens(dir => replace(dir, 'color.yaml', 'dark: palette.neutral.975', 'dark: space.small-300')), /Type mismatch/);
  assert.throws(() => withTokens(dir => replace(dir, 'color.yaml', '"#eeeeec"', '"red"')), /color\.yaml:\d+: Expected a #rrggbb/);
});

for (const [name, theme] of Object.entries(themes)) {
  test(`${name}: readable foreground roles meet 4.5:1 on all three surfaces`, () => {
    for (const foreground of ['text', 'muted', 'subtle', 'accent', 'success', 'warning', 'error', 'info']) {
      for (const background of ['canvas', 'surface', 'raised']) {
        const ratio = contrast(theme[`color.${foreground}`], theme[`color.${background}`]);
        assert.ok(ratio >= 4.5, `${foreground} on ${background}: ${ratio.toFixed(2)}`);
      }
    }
  });
  test(`${name}: button foreground and control boundaries meet contrast thresholds`, () => {
    for (const foreground of ['accent', 'accentStrong']) for (const background of ['canvas', 'surface', 'raised']) assert.ok(contrast(theme[`color.${foreground}`], theme[`color.${background}`]) >= 4.5);
    for (const background of ['accentFill', 'accentFillHover', 'dangerFill']) assert.ok(contrast(theme['color.accent.on-fill'], theme[`color.${background}`]) >= 4.5);
    for (const background of ['canvas', 'surface', 'raised']) for (const role of ['border', 'focus']) assert.ok(contrast(theme[`color.${role}`], theme[`color.${background}`]) >= 3);
  });
}

test('DTCG dimensions, aliases and terminal symbols survive the YAML round trip', () => {
  const dtcg = JSON.parse(built.files['dist/tokens.dtcg.json']);
  assert.deepEqual(dtcg.global.space['small-300'].$value, {value: 4, unit: 'px'});
  assert.equal(dtcg.global.space['1'].$value, '{global.space.small-300}');
  assert.equal(dtcg.dark.color.accent.base.$value, '{global.palette.orange.300}');
  assert.equal(dtcg.dark.color.accent.$value, '{dark.color.accent.base}');
  assert.equal(dtcg.dark.color.accent.fill.$value, '{global.palette.orange.600}');
  assert.equal(dtcg.$extensions['io.primer'].specVersion, '2025.10');
  assert.ok(dtcg.$extensions['io.primer.terminalSymbols']);
  assert.equal(dtcg.global.font.body.$type, 'fontFamily');
  assert.deepEqual(dtcg.global.font.body.$value, ['Geist', 'ui-sans-serif', 'system-ui', 'sans-serif']);
  assert.equal(dtcg.global.layout.sidebar.$value.value, 272);
  assert.equal(dtcg.global.layout.rail.$value.value, 320);
});

test('all artifacts on disk match the compiler output', async () => {
  for (const [name, content] of Object.entries(built.files)) assert.equal(await readFile(new URL('../' + name, import.meta.url), 'utf8'), content, name);
});

test('unit values, font stacks and named weights translate to CSS and JSON', () => {
  const changed = withTokens(dir => {
    replace(dir, 'space.yaml', 'small-300: 4px', 'small-300: 0.25rem');
    replace(dir, 'motion.yaml', 'small-100: 150ms', 'small-100: 0.12s');
    replace(dir, 'type.yaml', 'bold: 600', 'bold: bold');
    replace(dir, 'type.yaml', '  body:\n    type: fontFamily\n    value: [Geist, ui-sans-serif, system-ui, sans-serif]', '  body:\n    type: fontFamily\n    value: ["A Font", system-ui]');
  });
  const theme = JSON.parse(changed.files['dist/themes.json']).dark;
  assert.equal(theme['space.small-300'], '0.25rem');
  assert.equal(theme['motion.duration.small-100'], '0.12s');
  assert.equal(theme['font.weight.bold'], 700);
  assert.equal(theme['font.body'], '"A Font", system-ui');
  assert.match(changed.files['dist/tokens.css'], /--primer-space-small-300: 0.25rem/);
});

test('missing themes, invalid cell values and CSS-name collisions are rejected', () => {
  assert.throws(() => withTokens(dir => replace(dir, 'primer.yaml', 'themes: [dark, light]', 'themes: [dark]')), /Primer themes must be dark and light/);
  assert.throws(() => withTokens(dir => replace(dir, 'color.yaml', '    subdued:\n      dark: palette.neutral.975\n      light: palette.neutral.75\n', '    subdued:\n      dark: palette.neutral.975\n')), /must set both dark and light/);
  assert.throws(() => withTokens(dir => replace(dir, 'terminal.yaml', 'base: 2', 'base: 1.5')), /positive integer/);
  assert.throws(() => withTokens(dir => replace(dir, 'color.yaml', '  focus:\n', '  accent-strong:\n    dark: palette.brown.400\n    light: palette.brown.900\n    use: "Collision probe."\n  focus:\n')), /collision/);
});

test('unusual names generate safe CSS and do not pollute object prototypes', () => {
  const changed = withTokens(dir => {
    writeFileSync(path.join(dir, 'extra.yaml'), 'extra:\n  type: number\n  $root: 1\n  "a/b": 2\nsafety:\n  type: number\n  __proto__: 3\n');
    replace(dir, 'primer.yaml', '  - terminal.yaml\n', '  - terminal.yaml\n  - extra.yaml\n');
  });
  assert.match(changed.files['dist/tokens.css'], /--primer-extra: 1/);
  assert.match(changed.files['dist/tokens.css'], /--primer-extra-a-u2f-b: 2/);
  assert.equal(JSON.parse(changed.files['dist/themes.json']).dark['safety.__proto__'], 3);
  assert.equal(Object.prototype.value, undefined);
  assert.equal(cssName('extra.$root'), '--primer-extra');
});

test('existing public contracts and legacy aliases survive intentional value changes', async () => {
  const baseline = JSON.parse(await readFile(new URL('./fixtures/public-contract-0.3.json', import.meta.url), 'utf8'));
  const current = JSON.parse(built.files['dist/contract.json']);
  const byName = new Map(current.tokens.map(token => [token.name, token]));
  for (const previous of baseline.tokens) {
    const token = byName.get(previous.name);
    assert.ok(token, previous.name);
    for (const field of ['name', 'type', 'css', 'json', 'deprecated', 'replacedBy']) assert.deepEqual(token[field], previous[field], `${previous.name}: ${field}`);
    if (previous.replacedBy) for (const theme of ['dark', 'light']) assert.deepEqual(themes[theme][previous.name], themes[theme][previous.replacedBy], `${theme}: ${previous.name}`);
  }
  for (const entry of baseline.classes) assert.deepEqual(current.classes.find(candidate => candidate.name === entry.name), entry);
  assert.deepEqual(current.terminalRoles, baseline.terminalRoles);
});

test('the contract publishes resolved values and the screen controls', () => {
  const contract = JSON.parse(built.files['dist/contract.json']);
  const value = name => contract.tokens.find(token => token.name === name);
  assert.equal(value('workspace.sidebar').value, '272px');
  assert.equal(value('workspace.reading-measure').value, '660px');
  assert.equal(value('control.padding-inline').value, '12px');
  assert.equal(value('control.min-height').value, '44px');
  assert.equal(value('control.border-width').value, '1px');
  assert.deepEqual(value('workspace.shell-gap').value, {dark: '6px', light: '12px'});
  const button = contract.specs.find(spec => spec.name === 'button');
  assert.equal(button.metrics['padding-inline'], 'control.padding-inline');
  assert.equal(button.status, 'guidance');
  assert.ok(contract.classes.some(entry => entry.name === 'primer-button'));
  assert.ok(contract.classes.some(entry => entry.name === 'primer-row'));
  const css = readFileSync(new URL('../styles/controls.css', import.meta.url), 'utf8');
  assert.equal(css.includes('#'), false);
  const lengths = [...css.matchAll(/(?<![\w-])\d*\.?\d+(?:px|rem|em)\b/g)].map(match => match[0]);
  assert.deepEqual([...new Set(lengths)].sort(), ['640px', '860px']);
  assert.equal(value('workspace.folio-breakpoint').value, '640px');
  assert.equal(value('workspace.drawer-breakpoint').value, '860px');
});

test('each accent overrides only the accent roles and keeps the default theme values', () => {
  const css = built.files['dist/tokens.css'];
  const accentRoles = ['color.accent.vivid', 'color.accent.base', 'color.accent.strong', 'color.accent.fill', 'color.accent.fill-hover', 'color.accent.on-fill', 'color.focus', 'color.chart.series-1'];
  assert.deepEqual(built.model.accents.map(accent => accent.name), ['violet', 'green', 'amber', 'blue', 'brown', 'pitch', 'sage']);
  for (const accent of built.model.accents) {
    for (const theme of ['dark', 'light']) assert.deepEqual(Object.keys(accent.hex[theme]).sort(), [...accentRoles].sort());
    assert.match(css, new RegExp(`\\[data-primer-theme="light"\\]\\[data-primer-accent="${accent.name}"\\] \\{`));
  }
  assert.equal(themes.dark['color.accent.base'], themes.dark['palette.orange.300']);
  assert.equal(themes.dark['color.accent.vivid'], '#fa8638');
  assert.equal(themes.light['color.accent.vivid'], '#f97015');
  for (const accent of built.model.accents) {
    for (const theme of ['dark', 'light']) assert.equal(accent.hex[theme]['color.accent.vivid'], themes[theme][`palette.${accent.name}.300`]);
  }
  const dtcg = JSON.parse(built.files['dist/tokens.dtcg.json']);
  for (const theme of ['dark', 'light']) {
    for (const name of ['desktop.inset', 'desktop.selection', 'color.chart.series-2', 'color.chart.series-3']) {
      const node = name.split('.').reduce((current, part) => current[part], dtcg[theme]);
      assert.doesNotMatch(node.$value, /palette\.sand\./, `${theme}: ${name}`);
    }
  }
  assert.throws(() => withTokens(dir => writeFileSync(path.join(dir, 'accents.yaml'), readFileSync(path.join(dir, 'accents.yaml'), 'utf8').replaceAll('palette.blue.700', 'palette.red.800'))), /matches color.critical.fill/);
});

test('desktop foreground guarantees reject unreadable selection and surface edits', () => {
  assert.throws(() => withTokens(dir => replace(dir, 'desktop.yaml', '    value: color.text.base\n    use: "Readable text on the desktop selection fill."', '    value: palette.neutral.500\n    use: "Readable text on the desktop selection fill."')), /desktop.selection-text on desktop.selection.*below 4.5/);
  assert.throws(() => withTokens(dir => replace(dir, 'desktop.yaml', '    value: color.shell.raised\n    use: "Paper-like', '    value: palette.sand.400\n    use: "Paper-like')), /on desktop.surface.*below 4.5/);
  const contract = JSON.parse(built.files['dist/contract.json']);
  assert.ok(contract.classes.some(entry => entry.name === 'primer-desktop'));
  assert.ok(contract.specs.some(spec => spec.name === 'desktop-shell'));
  assert.equal(themes.light['font.interface'], 'Geist, ui-sans-serif, system-ui, sans-serif');
  assert.equal(themes.light['font.body'], 'Geist, ui-sans-serif, system-ui, sans-serif');
});

test('system theme serializes complete light overrides and all alternate accents', () => {
  const css = built.files['dist/tokens.css'];
  const lightBlock = css.match(/@media \(prefers-color-scheme: light\) \{\n\[data-primer-theme="system"\] \{\n([\s\S]*?)\n\}\n\}/)?.[1];
  assert.ok(lightBlock, 'system theme follows the operating-system light appearance');
  for (const token of built.model.emitted.themed) {
    assert.ok(lightBlock.includes(`${cssName(token.path)}: ${token.css.light};`), `system light includes ${token.path}`);
  }
  for (const accent of built.model.accents) {
    const selector = `[data-primer-theme="system"][data-primer-accent="${accent.name}"]`;
    const block = css.slice(css.indexOf(`@media (prefers-color-scheme: light) {\n${selector}`));
    for (const [variable, value] of Object.entries(accent.css.light)) {
      assert.ok(block.includes(`${variable}: ${value};`), `${accent.name} system appearance includes ${variable}`);
    }
  }
});

test('comfortable desktop density stays opt-in and generates validated semantic aliases', () => {
  const css = built.files['dist/tokens.css'];
  assert.equal(themes.light['desktop.font-size'], '15px', 'the base profile remains compatible');
  assert.equal(themes.light['font.size.base'], '15px', 'prose type is independent of interface density');
  assert.match(css, /\.primer-desktop\[data-primer-density="comfortable"\] \{\n  --primer-desktop-font-size: var\(--primer-desktop-density-comfortable-font-size\)/);
  assert.match(css, /@media \(max-width: 1050px\) \{\n\.primer-desktop\[data-primer-density="comfortable"\]/);
  assert.throws(() => withTokens(dir => replace(dir, 'desktop.yaml', '      row-height:\n        type: dimension', '      row-height:\n        type: space')), /Comfortable density needs matching desktop.row-height/);
  const changed = withTokens(dir => replace(dir, 'desktop.yaml', '        value: 1050px', '        value: 1000px'));
  assert.match(changed.files['dist/tokens.css'], /@media \(max-width: 1000px\)/, 'responsive behavior is generated from the token source');
});

test('open-canvas foundations are opt-in, compose with density and reject invalid pairs', () => {
  const css = built.files['dist/tokens.css'];
  const selector = '.primer-desktop[data-primer-layout="open-canvas"]';
  assert.equal(themes.dark['desktop.canvas'], '#0c0c0d', 'the neutral desktop default stays stable');
  assert.equal(themes.light['desktop.content-width'], '1120px');
  assert.equal(themes.dark['desktop.layout.open-canvas.canvas'], '#202124');
  assert.equal(themes.light['desktop.layout.open-canvas.canvas'], '#ffffff');
  assert.equal(themes.light['desktop.layout.open-canvas.sidebar'], themes.light['desktop.layout.open-canvas.toolbar'], 'navigation uses the neutral shell surface');
  assert.equal(themes.dark['desktop.layout.open-canvas.sidebar'], themes.dark['desktop.layout.open-canvas.toolbar']);
  assert.equal(themes.light['desktop.layout.open-canvas.content-width'], '1040px');
  const profile = css.slice(css.indexOf(`${selector} {`));
  assert.ok(profile.includes('--primer-desktop-canvas: var(--primer-desktop-layout-open-canvas-canvas);'));
  assert.ok(profile.includes('--primer-desktop-sidebar: var(--primer-desktop-layout-open-canvas-sidebar);'), 'left navigation cannot retain the default surface in open-canvas');
  assert.ok(profile.includes('--primer-desktop-detail-width: var(--primer-desktop-layout-open-canvas-detail-width-narrow);'));
  assert.ok(css.indexOf(selector) > css.indexOf('.primer-desktop[data-primer-density="comfortable"]'), 'layout measure composes after density');
  assert.ok(!profile.includes('--primer-desktop-control-height:'), 'layout does not override density targets');
  assert.throws(() => withTokens(dir => replace(dir, 'desktop.yaml', '      detail-width:\n        type: dimension', '      detail-width:\n        type: space')), /Open-canvas layout needs matching desktop.detail-width/);
  assert.throws(() => withTokens(dir => replace(dir, 'desktop.yaml', '        dark: palette.neutral.300', '        dark: palette.neutral.700')), /desktop.layout.open-canvas.muted on .*below 4.5/);
  assert.throws(() => withTokens(dir => replace(dir, 'desktop.yaml', '        light: palette.violet.800', '        light: palette.violet.300')), /desktop.layout.open-canvas.selection-text on .*below 4.5/);
  assert.throws(() => withTokens(dir => replace(dir, 'desktop.yaml', '        value: desktop.layout.open-canvas.toolbar', '        value: palette.neutral.500')), /on desktop.layout.open-canvas.sidebar.*below 4.5/, 'new navigation surfaces are covered by contrast guarantees');
});

 test('default accent name is configurable and cannot overlap an alternate', () => {
  const changed = withTokens(dir => replace(dir, 'primer.yaml', 'defaultAccent: orange', 'defaultAccent: coral'));
  const contract = JSON.parse(changed.files['dist/contract.json']);
  assert.equal(contract.defaultAccent, 'coral');
  assert.deepEqual(contract.accents, ['coral', 'violet', 'green', 'amber', 'blue', 'brown', 'pitch', 'sage']);
  assert.throws(() => withTokens(dir => replace(dir, 'primer.yaml', 'defaultAccent: orange', 'defaultAccent: brown')), /must not also be listed/);
  assert.throws(() => withTokens(dir => replace(dir, 'primer.yaml', 'defaultAccent: orange', 'defaultAccent: Bad_Name')), /Invalid default accent name/);
});
