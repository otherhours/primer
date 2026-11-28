# Terminal roles

Terminal color roles live in `tokens/terminal.yaml`. Resolved values are in `dist/themes.json`. Primer does not ship a terminal renderer. An application maps `color.text.base`, `color.text.subdued`, `color.accent.base`, `color.success.base`, `color.warning.base`, `color.critical.base`, and `color.info.base` onto its own output.

Terminal cells and web dimensions are different units. Use the public role names. The deprecated `muted` and `error` role arguments are recorded in `tokens/deprecated.yaml`.
