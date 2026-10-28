# Hyugin shared brand assets

![Tally, Wick and Primer brand family](preview.png)

Primer uses the selected **front-facing printing plate** logo: an apricot square with the original carved braces and center token in evergreen. The original carving is straightened into the plate; the mark has no perspective, side walls, grip notch, or facet seam. Its braces represent shared CSS/DTCG definitions, with one token inside. Tally’s sun/cloud and Wick’s terminal lantern are copied from their actual repository masters in `src/reference/`. Hyugin’s separate export is an earlier raven study, not the authoritative avatar.

Edit `src/printing-block.mjs` for Primer’s mark, then regenerate the assets. Its public product key is `primer`.

## Assets

Each folder in `assets/` contains:

| File | Use |
| --- | --- |
| `mark.svg` / `mark-512.png` | Transparent full-color mark; use on warm paper or another light background |
| `mark-mono.svg` | Single-color mark; Primer and Wick preserve their interior cutouts; inline SVG inherits `currentColor` |
| `mark-micro.svg` | Small-placement export; Tally, Wick and Primer retain their complete artwork |
| `icon-light.svg` / `icon-dark.svg` | Bounded square app icons; the dark version includes a light inset for contrast |
| `icon-16.png` through `icon-1024.png` | Light app icons; 16px and 32px use the small-placement export |
| `favicon.svg` / `favicon.ico` | Small-size browser icons |
| `apple-touch-icon.png` | 180px icon for browser home-screen bookmarks |
| `lockup-light.svg` / `lockup-dark.svg` | Mark and product name on a theme-specific presentation plate |
| `lockup-light.png` / `lockup-dark.png` | Portable 1200 × 384 wordmark plates |

Wordmark SVGs use live Inter/Arial text, so their metrics depend on fonts installed by the reader. PNGs preserve the rendered appearance. The mark itself is entirely vector geometry. At small sizes, interior symbols lose detail; use a product name alongside the mark when identification matters.

## Use in a web app

Copy the chosen files to your app’s public directory and reference them:

```html
<link rel="icon" href="/brand/tally/favicon.svg" type="image/svg+xml">
<img src="/brand/tally/icon-128.png" alt="Tally" width="64" height="64">
```

Use a transparent mark on light surfaces. Use a presentation plate on dark surfaces, or inline the monochrome SVG with a light `color`. An SVG loaded through `<img>` does not inherit the page’s `currentColor`.

## Consume the local package

This is a private package; no publishing step is needed. Install from the shared folder or a workspace:

```sh
npm install /absolute/path/to/hyugin-brand
```

```js
import { asset, colors, manifest } from '@hyugin/brand';
const source = asset('primer', 'mark'); // file URL for Node/build tools
console.log(colors.gold, manifest.products.primer.name);
```

`asset()` returns a file URL, not a browser route. Copy the asset into your framework’s public directory during the build. `manifest.json` lists SVG assets and product accents. CSS is available through `@hyugin/brand/colors.css`; DTCG colors are in `tokens.json`.

## Wick and terminal output

Use plain product names when the terminal cannot display image protocols. Text banners in `assets/*/banner.txt` are ASCII and work without color. A companion Node helper is available in `src/terminal.mjs`:

```js
import { banner } from '/absolute/path/to/hyugin-brand/src/terminal.mjs';
process.stdout.write(banner('wick'));
```

The helper enables truecolor only when explicitly requested on a TTY. It respects `NO_COLOR`, `TERM=dumb`, and redirected output. For Go, Python or another language, use the plain banner or the hex colors in `manifest.json`. Keep app interface status colors separate from branding colors.

## Regenerate

```sh
npm install
npm run build
npm run png
```

Node builds all SVGs and the preview with no runtime dependencies. Sharp is a build-only dependency for PNGs. `src/printing-block.mjs` is the canonical Primer artwork source; `scripts/build.mjs` assembles its variants, imports Tally and Wick from the copied masters, and retains the earlier Hyugin raven study. ICO and Apple touch icon exports are created by `scripts/extra.py` with Pillow; these are supplied in the pack and need no runtime installation.

## Visual rules

- Preserve Primer’s front-facing square plate, carved braces, and center token. Keep its flat treatment and original evergreen/apricot colors.
- Give the printing block at least one brace-stroke width of clear space.
- Use full marks at 48px or larger; below 48px use the micro mark.
- Keep square icons square; do not stretch or crop the mark.
- The muted palette is for brand artwork. It has not replaced Primer’s interface tokens.

## Integration locations

- Tally: app public assets, website brand component, README image and desktop/mobile icon pipelines.
- Wick: terminal text banner, documentation, launcher icons and any web tools.
- Primer: catalog, README, favicon and shared asset imports.

The pack is installed in the Primer catalog as a reviewable draft. Tally and Wick application repositories have not been modified.
