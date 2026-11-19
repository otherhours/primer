/** shadcn variables as HSL channels. Tally's switch is :root (light) and .dark. */

const roles = {
  background: 'color.background.subdued',
  foreground: 'color.text.base',
  card: 'color.background.base',
  'card-foreground': 'color.text.base',
  popover: 'color.background.base',
  'popover-foreground': 'color.text.base',
  primary: 'color.accent.fill',
  'primary-foreground': 'color.accent.on-fill',
  secondary: 'color.background.strong',
  'secondary-foreground': 'color.text.base',
  muted: 'color.background.strong',
  'muted-foreground': 'color.text.subdued',
  accent: 'color.background.strong',
  'accent-foreground': 'color.text.base',
  destructive: 'color.critical.fill',
  'destructive-foreground': 'color.critical.on-fill',
  border: 'color.border.subdued',
  input: 'color.border.base',
  ring: 'color.focus',
  canvas: 'color.background.subdued',
  surface: 'color.background.base',
  'surface-hover': 'color.background.strong',
};

function hexToHsl(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(value => parseInt(value, 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const light = (max + min) / 2;
  if (max === min) return `0 0% ${Math.round(light * 1000) / 10}%`;
  const delta = max - min;
  const sat = light > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  let hue = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  hue = Math.round(hue * 60);
  if (hue < 0) hue += 360;
  const pct = value => `${Math.round(value * 1000) / 10}%`;
  return `${hue} ${pct(sat)} ${pct(light)}`;
}

function color(model, tokenPath, theme) {
  const value = model.byPath.get(tokenPath)?.json?.[theme];
  if (typeof value !== 'string' || !value.startsWith('#')) throw new Error(`shadcn adapter needs a color: ${tokenPath}`);
  return hexToHsl(value);
}

function declarations(model, theme, accent) {
  const lines = Object.entries(roles).filter(([, tokenPath]) => !accent || accent.hex[theme][tokenPath]).map(([name, tokenPath]) => {
    const hex = accent?.hex?.[theme]?.[tokenPath];
    const value = hex ? hexToHsl(hex) : color(model, tokenPath, theme);
    return `  --${name}: ${value};`;
  });
  if (!accent) {
    lines.push(`  --radius: ${model.byPath.get('radius.base').json[theme]};`);
    lines.push(`  --font-family: ${model.byPath.get('font.body').json[theme]};`);
  }
  return lines.join('\n');
}

export function shadcn(model) {
  const parts = [
    [
      '/* Generated from tokens/*.yaml. Reference only: Tally does not import this file.',
      `   Accent is ${model.defaultAccent} unless data-primer-accent is set. Chrome, glow, gradient, shadow, and`,
      '   --tray (hsl(var(--muted))) stay in Tally. The font picker classes override --font-family. */',
    ].join('\n'),
    `:root {\n${declarations(model, 'light')}\n}`,
    `.dark {\n${declarations(model, 'dark')}\n}`,
  ];
  for (const accent of model.accents ?? []) {
    parts.push(`:root[data-primer-accent="${accent.name}"] {\n${declarations(model, 'light', accent)}\n}`);
    parts.push(`.dark[data-primer-accent="${accent.name}"] {\n${declarations(model, 'dark', accent)}\n}`);
  }
  return parts.join('\n\n') + '\n';
}
