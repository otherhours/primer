/** Generated from tokens/*.yaml. Run npm run build. */
export type PrimerThemeName = "dark" | "light";
export interface PrimerTokens {
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.sand.25": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.sand.50": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.sand.100": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.sand.200": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.sand.300": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.sand.400": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.sand.500": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.sand.600": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.sand.800": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.sand.850": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.sand.950": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.brown.300": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.brown.400": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.brown.600": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.brown.700": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.brown.800": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.brown.900": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.green.300": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.green.700": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.amber.300": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.amber.700": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.red.300": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.red.700": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.red.800": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.blue.300": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.blue.700": string;
  /** @deprecated Internal from 1.0.0. Use a color role. */
  readonly "palette.white": string;
  readonly "color.background.subdued": string;
  readonly "color.background.base": string;
  readonly "color.background.strong": string;
  readonly "color.text.base": string;
  readonly "color.text.subdued": string;
  readonly "color.text.subtle": string;
  readonly "color.border.base": string;
  readonly "color.border.subdued": string;
  readonly "color.accent.base": string;
  readonly "color.accent.strong": string;
  readonly "color.accent.fill": string;
  readonly "color.accent.fill-hover": string;
  readonly "color.accent.on-fill": string;
  readonly "color.focus": string;
  readonly "color.success.base": string;
  readonly "color.warning.base": string;
  readonly "color.critical.base": string;
  readonly "color.critical.fill": string;
  readonly "color.critical.on-fill": string;
  readonly "color.info.base": string;
  readonly "color.chart.series-1": string;
  readonly "color.chart.series-2": string;
  readonly "color.chart.series-3": string;
  readonly "space.none": string;
  readonly "space.small-300": string;
  readonly "space.small-200": string;
  readonly "space.small-100": string;
  readonly "space.base": string;
  readonly "space.large-100": string;
  readonly "space.large-200": string;
  readonly "space.large-300": string;
  readonly "space.large-400": string;
  readonly "radius.small-100": string;
  readonly "radius.base": string;
  readonly "radius.large-100": string;
  readonly "radius.full": string;
  readonly "font.body": string;
  readonly "font.mono": string;
  readonly "font.size.small-100": string;
  readonly "font.size.base": string;
  readonly "font.size.large-100": string;
  readonly "font.size.large-200": string;
  readonly "font.size.large-300": string;
  readonly "font.weight.regular": number;
  readonly "font.weight.medium": number;
  readonly "font.weight.bold": number;
  readonly "font.weight.display": number;
  readonly "font.lineHeight.display": number;
  readonly "font.lineHeight.heading": number;
  readonly "font.lineHeight.body": number;
  readonly "font.lineHeight.small": number;
  readonly "font.letterSpacing.display": string;
  readonly "font.letterSpacing.heading": string;
  readonly "font.letterSpacing.title": string;
  readonly "motion.duration.small-100": string;
  readonly "motion.duration.base": string;
  readonly "motion.easing.base": readonly [number, number, number, number];
  readonly "layout.content": string;
  readonly "layout.sidebar": string;
  readonly "layout.rail": string;
  readonly "terminal.space.small-100": number;
  readonly "terminal.space.base": number;
  readonly "terminal.space.large-100": number;
  readonly "terminal.width.compact": number;
  readonly "terminal.width.normal": number;
  /** @deprecated Use color.background.subdued. */
  readonly "color.canvas": string;
  /** @deprecated Use color.background.base. */
  readonly "color.surface": string;
  /** @deprecated Use color.background.strong. */
  readonly "color.raised": string;
  /** @deprecated Use color.text.base. */
  readonly "color.text": string;
  /** @deprecated Use color.text.subdued. */
  readonly "color.muted": string;
  /** @deprecated Use color.text.subtle. */
  readonly "color.subtle": string;
  /** @deprecated Use color.border.base. */
  readonly "color.border": string;
  /** @deprecated Use color.border.subdued. */
  readonly "color.borderSubtle": string;
  /** @deprecated Use color.accent.base. */
  readonly "color.accent": string;
  /** @deprecated Use color.accent.strong. */
  readonly "color.accentStrong": string;
  /** @deprecated Use color.accent.fill. */
  readonly "color.accentFill": string;
  /** @deprecated Use color.accent.fill-hover. */
  readonly "color.accentFillHover": string;
  /** @deprecated Use color.accent.on-fill. */
  readonly "color.onAccent": string;
  /** @deprecated Use color.success.base. */
  readonly "color.success": string;
  /** @deprecated Use color.warning.base. */
  readonly "color.warning": string;
  /** @deprecated Use color.critical.base. */
  readonly "color.error": string;
  /** @deprecated Use color.critical.fill. */
  readonly "color.dangerFill": string;
  /** @deprecated Use color.info.base. */
  readonly "color.info": string;
  /** @deprecated Use space.none. */
  readonly "space.0": string;
  /** @deprecated Use space.small-300. */
  readonly "space.1": string;
  /** @deprecated Use space.small-200. */
  readonly "space.2": string;
  /** @deprecated Use space.small-100. */
  readonly "space.3": string;
  /** @deprecated Use space.base. */
  readonly "space.4": string;
  /** @deprecated Use space.large-100. */
  readonly "space.5": string;
  /** @deprecated Use space.large-200. */
  readonly "space.6": string;
  /** @deprecated Use space.large-300. */
  readonly "space.7": string;
  /** @deprecated Use space.large-400. */
  readonly "space.8": string;
  /** @deprecated Use radius.small-100. */
  readonly "radius.small": string;
  /** @deprecated Use radius.base. */
  readonly "radius.medium": string;
  /** @deprecated Use radius.large-100. */
  readonly "radius.large": string;
  /** @deprecated Use radius.full. */
  readonly "radius.pill": string;
  /** @deprecated Use font.size.small-100. */
  readonly "font.size.small": string;
  /** @deprecated Use font.size.base. */
  readonly "font.size.body": string;
  /** @deprecated Use font.size.large-100. */
  readonly "font.size.large": string;
  /** @deprecated Use font.size.large-200. */
  readonly "font.size.heading": string;
  /** @deprecated Use font.size.large-300. */
  readonly "font.size.display": string;
  /** @deprecated Use motion.duration.small-100. */
  readonly "motion.fast": string;
  /** @deprecated Use motion.duration.base. */
  readonly "motion.normal": string;
  /** @deprecated Use motion.easing.base. */
  readonly "motion.ease": readonly [number, number, number, number];
  /** @deprecated Use terminal.space.small-100. */
  readonly "terminal.space.small": number;
  /** @deprecated Use terminal.space.base. */
  readonly "terminal.space.medium": number;
  /** @deprecated Use terminal.space.large-100. */
  readonly "terminal.space.large": number;
  readonly "terminal.symbols.success": string;
  readonly "terminal.symbols.warning": string;
  readonly "terminal.symbols.critical": string;
  readonly "terminal.symbols.info": string;
  readonly "terminal.symbols.progress": string;
  readonly "terminal.symbols.empty": string;
  /** @deprecated Use terminal.symbols.critical. */
  readonly "terminal.symbols.error": string;
}
export interface PrimerThemes {
  readonly dark: PrimerTokens;
  readonly light: PrimerTokens;
}
