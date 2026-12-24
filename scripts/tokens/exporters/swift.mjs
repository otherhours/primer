import {colorHex, fontWeights} from '../../dtcg.mjs';
import {TokenError} from '../error.mjs';
import {fontStack} from '../format.mjs';

const KEYWORDS = new Set([
  'associatedtype', 'class', 'deinit', 'enum', 'extension', 'fileprivate', 'func', 'import',
  'init', 'inout', 'internal', 'let', 'open', 'operator', 'private', 'precedencegroup',
  'protocol', 'public', 'rethrows', 'static', 'struct', 'subscript', 'typealias', 'var',
  'break', 'case', 'catch', 'continue', 'default', 'defer', 'do', 'else', 'fallthrough',
  'for', 'guard', 'if', 'in', 'repeat', 'return', 'switch', 'throw', 'where', 'while',
  'as', 'Any', 'false', 'is', 'nil', 'self', 'Self', 'super', 'throws', 'true', 'try',
]);

const GROUP_NAMES = {
  color: 'Color',
  space: 'Space',
  radius: 'Radius',
  'shell-radius': 'ShellRadius',
  'focus-ring': 'FocusRing',
  opacity: 'Opacity',
  font: 'Font',
  motion: 'Motion',
  layout: 'Layout',
  workspace: 'Workspace',
  drawer: 'Drawer',
  control: 'Control',
  desktop: 'Desktop',
  terminal: 'Terminal',
};

function capitalize(segment) {
  return segment.charAt(0).toUpperCase() + segment.slice(1);
}

function toCamel(parts) {
  const words = parts.flatMap(part => part.split(/[^a-zA-Z0-9]+/).filter(Boolean));
  let name = words.map((word, index) => index === 0 ? word.charAt(0).toLowerCase() + word.slice(1) : capitalize(word)).join('');
  if (/^\d/.test(name)) name = `_${name}`;
  return KEYWORDS.has(name) ? `\`${name}\`` : name;
}

function toPascal(parts) {
  const words = parts.flatMap(part => part.split(/[^a-zA-Z0-9]+/).filter(Boolean));
  const name = words.map(capitalize).join('');
  return KEYWORDS.has(name) ? `\`${name}\`` : name;
}

function swiftNumber(value) {
  const rounded = Number(value.toFixed(4));
  return Number.isInteger(rounded) ? `${rounded}` : `${rounded}`;
}

function swiftDouble(value) {
  const rounded = Number(value.toFixed(4));
  return Number.isInteger(rounded) ? `${rounded}.0` : `${rounded}`;
}

function swiftString(value) {
  return JSON.stringify(String(value));
}

function hexLiteral(hex) {
  if (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/i.test(hex)) {
    throw new TokenError(`Expected 6-digit hex color for Swift export, got ${hex}`);
  }
  return `0x${hex.slice(1).toUpperCase()}`;
}

function alphaByte(alpha = 1) {
  const byte = Math.max(0, Math.min(255, Math.round(alpha * 255)));
  return `0x${byte.toString(16).toUpperCase().padStart(2, '0')}`;
}

function colorExpr(lightHex, darkHex, lightAlpha = 1, darkAlpha = 1) {
  const same = lightHex.toLowerCase() === darkHex.toLowerCase() && alphaByte(lightAlpha) === alphaByte(darkAlpha);
  if (same) {
    if (alphaByte(lightAlpha) === '0xFF') return `PrimerDynamicColor.rgb(${hexLiteral(lightHex)})`;
    return `PrimerDynamicColor.rgba(${hexLiteral(lightHex)}, alpha: ${alphaByte(lightAlpha)})`;
  }
  if (alphaByte(lightAlpha) === '0xFF' && alphaByte(darkAlpha) === '0xFF') {
    return `PrimerDynamicColor.dynamic(light: ${hexLiteral(lightHex)}, dark: ${hexLiteral(darkHex)})`;
  }
  return `PrimerDynamicColor.dynamic(light: ${hexLiteral(lightHex)}, lightAlpha: ${alphaByte(lightAlpha)}, dark: ${hexLiteral(darkHex)}, darkAlpha: ${alphaByte(darkAlpha)})`;
}

function dimensionPx(value, token) {
  if (typeof value === 'number') return value;
  if (value?.unit === 'px') return value.value;
  if (value?.unit === 'rem') return value.value * 16;
  throw new TokenError(`Unsupported Swift dimension unit for ${token.path}: ${JSON.stringify(value)}`);
}

function durationSeconds(value, token) {
  if (value?.unit === 'ms') return value.value / 1000;
  if (value?.unit === 's') return value.value;
  throw new TokenError(`Unsupported Swift duration unit for ${token.path}: ${JSON.stringify(value)}`);
}

function letterSpacingPt(token, theme, byPath) {
  const value = token.resolved[theme].value;
  if (value?.unit === 'px') return value.value;
  if (value?.unit === 'rem') return value.value * 16;
  if (value?.unit === '%') {
    const sizeToken = byPath.get(token.tracks);
    if (!sizeToken) throw new TokenError(`Missing tracks token ${token.tracks} for ${token.path}`);
    const px = dimensionPx(sizeToken.resolved[theme].value, sizeToken);
    return Math.round(px * (value.value / 100) * 1000) / 1000;
  }
  throw new TokenError(`Unsupported letterSpacing for ${token.path}: ${JSON.stringify(value)}`);
}

function shadowGeometry(shadow, token) {
  const first = Array.isArray(shadow) ? shadow[0] : shadow;
  if (!first || typeof first !== 'object') throw new TokenError(`Expected structured shadow for ${token.path}`);
  return {
    offsetX: dimensionPx(first.offsetX, token),
    offsetY: dimensionPx(first.offsetY, token),
    blur: dimensionPx(first.blur, token),
    spread: dimensionPx(first.spread, token),
    inset: Boolean(first.inset),
    hex: colorHex(first.color),
    alpha: first.color.alpha ?? 1,
  };
}

function formatDocComment(token, indent) {
  const text = token.use?.shared ?? token.use?.light ?? token.use?.dark;
  if (!text) return '';
  return `${indent}/// ${text.replace(/\s+/g, ' ').trim()}\n`;
}

function emitToken(token, memberName, indent, model) {
  const doc = formatDocComment(token, indent);
  const darkTheme = model.themes.includes('dark') ? 'dark' : model.defaultTheme;
  const lightTheme = model.themes.includes('light') ? 'light' : model.defaultTheme;
  const dark = token.resolved[darkTheme];
  const light = token.resolved[lightTheme];

  switch (token.type) {
    case 'color': {
      return `${doc}${indent}public static let ${memberName}: SwiftUI.Color = ${colorExpr(colorHex(light.value), colorHex(dark.value))}\n`;
    }
    case 'shadow': {
      const l = shadowGeometry(light.value, token);
      const d = shadowGeometry(dark.value, token);
      const sameGeom = l.offsetX === d.offsetX && l.offsetY === d.offsetY && l.blur === d.blur && l.spread === d.spread && l.inset === d.inset;
      if (sameGeom) {
        const color = colorExpr(l.hex, d.hex, l.alpha, d.alpha);
        return `${doc}${indent}public static let ${memberName} = PrimerShadow(color: ${color}, offsetX: ${swiftNumber(l.offsetX)}, offsetY: ${swiftNumber(l.offsetY)}, blur: ${swiftNumber(l.blur)}, spread: ${swiftNumber(l.spread)}, inset: ${l.inset})\n`;
      }
      const lightColor = colorExpr(l.hex, l.hex, l.alpha, l.alpha);
      const darkColor = colorExpr(d.hex, d.hex, d.alpha, d.alpha);
      return `${doc}${indent}public static func ${memberName}(for colorScheme: ColorScheme) -> PrimerShadow {\n${indent}  colorScheme == .dark\n${indent}    ? PrimerShadow(color: ${darkColor}, offsetX: ${swiftNumber(d.offsetX)}, offsetY: ${swiftNumber(d.offsetY)}, blur: ${swiftNumber(d.blur)}, spread: ${swiftNumber(d.spread)}, inset: ${d.inset})\n${indent}    : PrimerShadow(color: ${lightColor}, offsetX: ${swiftNumber(l.offsetX)}, offsetY: ${swiftNumber(l.offsetY)}, blur: ${swiftNumber(l.blur)}, spread: ${swiftNumber(l.spread)}, inset: ${l.inset})\n${indent}}\n`;
    }
    case 'space':
    case 'radius':
    case 'dimension':
    case 'fontSize': {
      const l = dimensionPx(light.value, token);
      const d = dimensionPx(dark.value, token);
      if (l === d) return `${doc}${indent}public static let ${memberName}: CGFloat = ${swiftNumber(d)}\n`;
      return `${doc}${indent}public static func ${memberName}(for colorScheme: ColorScheme) -> CGFloat {\n${indent}  colorScheme == .dark ? ${swiftNumber(d)} : ${swiftNumber(l)}\n${indent}}\n`;
    }
    case 'letterSpacing': {
      const l = letterSpacingPt(token, lightTheme, model.byPath);
      const d = letterSpacingPt(token, darkTheme, model.byPath);
      if (l === d) return `${doc}${indent}public static let ${memberName}: CGFloat = ${swiftNumber(d)}\n`;
      return `${doc}${indent}public static func ${memberName}(for colorScheme: ColorScheme) -> CGFloat {\n${indent}  colorScheme == .dark ? ${swiftNumber(d)} : ${swiftNumber(l)}\n${indent}}\n`;
    }
    case 'duration': {
      const l = durationSeconds(light.value, token);
      const d = durationSeconds(dark.value, token);
      if (l === d) return `${doc}${indent}public static let ${memberName}: TimeInterval = ${swiftDouble(d)}\n`;
      return `${doc}${indent}public static func ${memberName}(for colorScheme: ColorScheme) -> TimeInterval {\n${indent}  colorScheme == .dark ? ${swiftDouble(d)} : ${swiftDouble(l)}\n${indent}}\n`;
    }
    case 'lineHeight':
    case 'number': {
      const l = light.value;
      const d = dark.value;
      if (l === d) return `${doc}${indent}public static let ${memberName}: Double = ${swiftDouble(d)}\n`;
      return `${doc}${indent}public static func ${memberName}(for colorScheme: ColorScheme) -> Double {\n${indent}  colorScheme == .dark ? ${swiftDouble(d)} : ${swiftDouble(l)}\n${indent}}\n`;
    }
    case 'fontWeight': {
      const raw = dark.value;
      const weight = typeof raw === 'number' ? raw : fontWeights[raw];
      return `${doc}${indent}public static let ${memberName}: Int = ${weight}\n`;
    }
    case 'cells': {
      return `${doc}${indent}public static let ${memberName}: Int = ${dark.value}\n`;
    }
    case 'fontFamily': {
      return `${doc}${indent}public static let ${memberName}: String = ${swiftString(fontStack(dark.value))}\n`;
    }
    case 'easing': {
      const [x1, y1, x2, y2] = dark.value;
      return `${doc}${indent}public static let ${memberName} = PrimerCubicBezier(x1: ${swiftDouble(x1)}, y1: ${swiftDouble(y1)}, x2: ${swiftDouble(x2)}, y2: ${swiftDouble(y2)})\n`;
    }
    case 'string': {
      return `${doc}${indent}public static let ${memberName}: String = ${swiftString(dark.value)}\n`;
    }
    default:
      throw new TokenError(`Unsupported token type for Swift export: ${token.path} (${token.type})`);
  }
}

function accentPropertyName(role) {
  if (role.startsWith('color.accent.')) return toCamel(role.slice('color.accent.'.length).split('.'));
  if (role.startsWith('color.')) return toCamel(role.slice('color.'.length).split('.'));
  return toCamel(role.split('.'));
}

function emitAccentEnum(model) {
  const darkTheme = model.themes.includes('dark') ? 'dark' : model.defaultTheme;
  const lightTheme = model.themes.includes('light') ? 'light' : model.defaultTheme;
  const altAccents = model.accents ?? [];
  const roleSet = new Set();
  for (const accent of altAccents) {
    for (const role of Object.keys(accent.hex[darkTheme] ?? {})) roleSet.add(role);
  }
  const roles = [...roleSet];
  for (const accent of altAccents) {
    for (const role of roles) {
      if (!accent.hex[darkTheme]?.[role] || !accent.hex[lightTheme]?.[role]) {
        throw new TokenError(`Accent ${accent.name} is missing role ${role} for Swift export`);
      }
    }
  }
  const entries = [
    {
      name: model.defaultAccent,
      hex: Object.fromEntries(roles.map(role => {
        const token = model.byPath.get(role);
        if (!token) throw new TokenError(`Default accent ${model.defaultAccent} is missing role ${role}`);
        return [role, {light: token.json[lightTheme], dark: token.json[darkTheme]}];
      })),
    },
    ...altAccents.map(accent => ({
      name: accent.name,
      hex: Object.fromEntries(roles.map(role => [role, {light: accent.hex[lightTheme][role], dark: accent.hex[darkTheme][role]}])),
    })),
  ];

  const lines = [
    '/// Accent palettes verified against Primer contrast guarantees in both light and dark appearances.',
    'public enum PrimerAccent: String, CaseIterable, Identifiable, Sendable {',
    ...entries.map(entry => `  case ${toCamel([entry.name])} = ${swiftString(entry.name)}`),
    '',
    `  public static let defaultAccent: PrimerAccent = .${toCamel([model.defaultAccent])}`,
    '',
    '  public var id: String { rawValue }',
  ];

  const used = new Set(['defaultAccent', 'id', 'rawValue']);
  for (const role of roles) {
    const prop = accentPropertyName(role);
    if (used.has(prop)) throw new TokenError(`Swift accent property collision: ${prop} (from ${role})`);
    used.add(prop);
    const token = model.byPath.get(role);
    const doc = token ? formatDocComment(token, '  ') : '';
    lines.push('');
    if (doc) lines.push(doc.trimEnd());
    lines.push(`  public var ${prop}: SwiftUI.Color {`);
    lines.push('    switch self {');
    for (const entry of entries) {
      const {light, dark} = entry.hex[role];
      lines.push(`    case .${toCamel([entry.name])}: ${colorExpr(light, dark)}`);
    }
    lines.push('    }');
    lines.push('  }');
  }

  lines.push('}');
  return lines.join('\n');
}

function uniqueMemberName(scope, member, tokenPath) {
  if (scope.has(member)) throw new TokenError(`Swift member name collision: ${member} (${tokenPath})`);
  scope.add(member);
  return member;
}

export function swift(model) {
  const publicTokens = model.tokens.filter(token => token.visibility !== 'internal' && !token.deprecated);
  const groups = new Map();
  const desktopOpenCanvas = [];
  const desktopComfortable = [];

  for (const token of publicTokens) {
    const parts = token.path.split('.');
    const top = parts[0];
    if (token.path.startsWith('desktop.layout.open-canvas.')) {
      desktopOpenCanvas.push({token, parts: parts.slice(3)});
    } else if (token.path.startsWith('desktop.density.comfortable.')) {
      desktopComfortable.push({token, parts: parts.slice(3)});
    } else {
      if (!groups.has(top)) groups.set(top, []);
      groups.get(top).push({token, parts: parts.slice(1)});
    }
  }

  const lines = [
    '// Generated from tokens/*.yaml. Run npm run build.',
    '// Zero-dependency SwiftUI / AppKit tokens for macOS applications.',
    '// Typography note: Primer\'s bundled Geist asset is WOFF2; macOS apps can keep',
    '// system SF Pro or supply Geist TTF/OTF separately with GEIST-LICENSE.txt.',
    'import AppKit',
    'import SwiftUI',
    '',
    'private enum PrimerDynamicColor {',
    '  static func rgb(_ hex: UInt32, alpha: Double = 1.0) -> SwiftUI.Color {',
    '    SwiftUI.Color(',
    '      .sRGB,',
    '      red: Double((hex >> 16) & 0xFF) / 255.0,',
    '      green: Double((hex >> 8) & 0xFF) / 255.0,',
    '      blue: Double(hex & 0xFF) / 255.0,',
    '      opacity: alpha',
    '    )',
    '  }',
    '',
    '  static func rgba(_ hex: UInt32, alpha: UInt8) -> SwiftUI.Color {',
    '    rgb(hex, alpha: Double(alpha) / 255.0)',
    '  }',
    '',
    '  static func dynamic(light: UInt32, lightAlpha: UInt8 = 0xFF, dark: UInt32, darkAlpha: UInt8 = 0xFF) -> SwiftUI.Color {',
    '    let nsColor = NSColor(name: nil) { appearance in',
    '      let isDark = appearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua',
    '      let hex = isDark ? dark : light',
    '      let alpha = isDark ? darkAlpha : lightAlpha',
    '      return NSColor(',
    '        srgbRed: CGFloat((hex >> 16) & 0xFF) / 255.0,',
    '        green: CGFloat((hex >> 8) & 0xFF) / 255.0,',
    '        blue: CGFloat(hex & 0xFF) / 255.0,',
    '        alpha: CGFloat(alpha) / 255.0',
    '      )',
    '    }',
    '    return SwiftUI.Color(nsColor: nsColor)',
    '  }',
    '}',
    '',
    '/// Elevation token preserving CSS box-shadow values (note: SwiftUI shadow radius is roughly half of CSS blur).',
    'public struct PrimerShadow: Sendable {',
    '  public let color: SwiftUI.Color',
    '  public let offsetX: CGFloat',
    '  public let offsetY: CGFloat',
    '  public let blur: CGFloat',
    '  public let spread: CGFloat',
    '  public let inset: Bool',
    '',
    '  public var swiftUIRadius: CGFloat { blur / 2.0 }',
    '}',
    '',
    '/// Cubic-bezier timing curve matching Primer motion tokens.',
    'public struct PrimerCubicBezier: Sendable {',
    '  public let x1: Double',
    '  public let y1: Double',
    '  public let x2: Double',
    '  public let y2: Double',
    '',
    '  public func animation(duration: TimeInterval) -> SwiftUI.Animation {',
    '    .timingCurve(x1, y1, x2, y2, duration: duration)',
    '  }',
    '}',
    '',
    emitAccentEnum(model),
    '',
    '/// Public non-deprecated Primer design tokens resolved from tokens/*.yaml.',
    'public enum PrimerTokens {',
  ];

  const usedGroups = new Set();
  for (const [group, items] of groups) {
    const enumName = GROUP_NAMES[group] ?? toPascal([group]);
    if (usedGroups.has(enumName)) throw new TokenError(`Swift group name collision: ${enumName}`);
    usedGroups.add(enumName);
    lines.push(`  public enum ${enumName} {`);
    const scope = new Set();
    for (const {token, parts} of items) {
      const member = uniqueMemberName(scope, toCamel(parts), token.path);
      lines.push(emitToken(token, member, '    ', model).trimEnd());
    }
    if (group === 'desktop' && desktopOpenCanvas.length) {
      lines.push('');
      lines.push('    public enum OpenCanvas {');
      const subScope = new Set();
      for (const {token, parts} of desktopOpenCanvas) {
        const member = uniqueMemberName(subScope, toCamel(parts), token.path);
        lines.push(emitToken(token, member, '      ', model).trimEnd());
      }
      lines.push('    }');
    }
    if (group === 'desktop' && desktopComfortable.length) {
      lines.push('');
      lines.push('    public enum Comfortable {');
      const subScope = new Set();
      for (const {token, parts} of desktopComfortable) {
        const member = uniqueMemberName(subScope, toCamel(parts), token.path);
        lines.push(emitToken(token, member, '      ', model).trimEnd());
      }
      lines.push('    }');
    }
    lines.push('  }');
    lines.push('');
  }

  if (lines.at(-1) === '') lines.pop();
  lines.push('}');
  lines.push('');
  return lines.join('\n');
}
