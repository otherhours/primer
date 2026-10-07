import manifest from '../manifest.json' with { type: 'json' };
export { manifest };
export const colors = Object.freeze(manifest.palette);
/** A file URL for Node/build tools; web consumers should copy assets to their public directory. */
export function asset(product, variant = 'mark') {
  const file = manifest.products[product]?.files[variant];
  if (!file) throw new RangeError(`Unknown branding asset: ${product}/${variant}`);
  return new URL(`../${file}`, import.meta.url);
}
