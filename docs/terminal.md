# Terminal and script usage

```js
import { createTerminal } from '@hyugin/primer/terminal';
const ui = createTerminal({ theme: 'dark', columns: process.stdout.columns || 80 });
console.log(ui.panel('Projects', ['Primer', 'Raven tools']));
console.log(ui.table(['PROJECT', 'STATE'], [['Primer', 'Ready']]));
console.log(ui.status('Build complete.', 'success'));
console.log(ui.progress(3, 4, { label: 'Build' }));
```

## Capability choices

`color` accepts `truecolor`, `256`, `16`, or `none`. Automatic detection prioritizes `NO_COLOR`, then `FORCE_COLOR=0`/`TERM=dumb`, then forced depth (`1`, `2`, `3`), then TTY and terminal capability. Redirected output has no color unless explicitly forced. A missing locale defaults to ASCII decoration; use `unicode: true` only when the environment supports it.

Pick `theme: 'light'` for a light terminal background. Primer never changes a user's terminal background. Truecolor follows exact token values; 256-color finds a nearby cube/grayscale entry; 16-color uses semantic ANSI roles affected by the user's terminal palette. Contrast is tested for web token combinations; actual terminal palettes and backgrounds require local review.

`columns` must be an integer of at least 8. Tables allocate by content width and shrink columns; too many columns produce an explicit error. Panels, statuses, and progress stay within the requested width. Helpers return strings and never write to stdout, manage input, clear a screen, or redraw a cursor. Refresh terminal width when redrawing after a resize.

Text is treated as untrusted content and strips ANSI/OSC/control codes. Output truncation preserves grapheme clusters and accounts for common CJK and emoji widths. Width is approximate: ambiguous-width characters, regional flag sequences, and terminal-specific emoji behavior may vary. User text is preserved in ASCII mode; only Primer's own decoration changes.

## Existing TUI frameworks

Read `dist/themes.json` and map semantic roles to your framework's theme object. Examples of the flat contract:

```js
const foreground = themes.dark['color.text.base'];
const background = themes.dark['color.background.subdued'];
const selected = themes.dark['color.accent.base'];
const error = themes.dark['color.critical.base'];
const gap = themes.dark['terminal.space.base']; // 2 cells
```

Use the same approach in Python, Go, Rust, or shell templates. Full-screen TUIs should let their framework own keyboard input, focus, scrolling, screen updates, and cleanup. Primer supplies the visual vocabulary, not a replacement terminal runtime.

## Scripts

Python example: `python3 examples/script.py`. The standard-library adapter exposes `style()` and `status()` and loads the same generated themes. It intentionally has a smaller API than the Node renderer.

For automation, keep machine-readable data on stdout and diagnostics on stderr. Let `--json` emit valid JSON without decoration. Plain text still uses explicit status words. Apps own exit codes: success is 0; errors should be nonzero. Never emit animated progress to pipes or files.
