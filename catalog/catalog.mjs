const themes = await fetch(new URL('../dist/themes.json', import.meta.url)).then(res => res.json());
const $ = selector => document.querySelector(selector);
let theme = 'dark';
try { theme = localStorage.getItem('primer-theme') === 'light' ? 'light' : 'dark'; } catch {}

function applyTheme() {
  document.documentElement.dataset.primerTheme = theme;
  $('#theme-toggle').textContent = `Switch to ${theme === 'dark' ? 'light' : 'dark'}`;
  $('#swatches').replaceChildren();
  for (const role of ['canvas', 'text', 'muted', 'subtle', 'accent', 'accentFill', 'border', 'success', 'warning', 'error', 'info']) {
    const swatch = document.createElement('div');
    const color = document.createElement('div');
    color.className = 'swatch-color';
    color.style.background = themes[theme][`color.${role}`];
    const name = document.createElement('span');
    name.className = 'swatch-name';
    name.textContent = role;
    const value = document.createElement('span');
    value.className = 'swatch-value';
    value.textContent = themes[theme][`color.${role}`];
    swatch.append(color, name, value);
    $('#swatches').append(swatch);
  }
}

$('#token-count').textContent = Object.keys(themes.dark).length;
$('#theme-toggle').addEventListener('click', () => {
  theme = theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('primer-theme', theme); } catch {}
  applyTheme();
});

for (const [token, value] of Object.entries(themes.dark).filter(([name]) => /^space\.[1-6]$/.test(name))) {
  const node = document.createElement('div');
  node.className = 'spacing-item';
  const bar = document.createElement('div');
  bar.className = 'spacing-bar';
  bar.style.width = value;
  const label = document.createElement('span');
  label.textContent = value.replace('px', '');
  node.append(bar, label);
  $('#spacing').append(node);
}

applyTheme();
