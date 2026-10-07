import { manifest } from './index.mjs';
export function banner(product, { color = false, stream = process.stdout, env = process.env } = {}) {
  const brand = manifest.products[product];
  if (!brand) throw new RangeError(`Unknown brand: ${product}`);
  const text = `${brand.name}\n${brand.role}\n`;
  if (!color || !stream.isTTY || Object.hasOwn(env, 'NO_COLOR') || env.TERM === 'dumb') return text;
  const channels = brand.accent.slice(1).match(/../g).map(c => parseInt(c, 16));
  return `\u001b[38;2;${channels.join(';')}m${brand.name}\u001b[0m\n${brand.role}\n`;
}
