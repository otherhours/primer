import assert from 'node:assert/strict';
import test from 'node:test';
import {compile} from '../scripts/tokens/index.mjs';
import {swift} from '../scripts/tokens/exporters/swift.mjs';

test('Swift exporter emits public non-deprecated roles and all accents', () => {
  const {files} = compile();
  const output = files['dist/PrimerTokens.swift'];
  const contract = JSON.parse(files['dist/contract.json']);
  const themes = JSON.parse(files['dist/themes.json']);

  assert.ok(output, 'dist/PrimerTokens.swift is generated');
  assert.match(output, /import AppKit/);
  assert.match(output, /import SwiftUI/);
  assert.match(output, /public enum PrimerAccent:/);
  assert.match(output, /public enum PrimerTokens \{/);

  for (const accent of contract.accents) {
    assert.match(output, new RegExp(`case ${accent} = "${accent}"`), `missing accent ${accent}`);
  }
  assert.match(output, new RegExp(`public static let defaultAccent: PrimerAccent = \\.${contract.defaultAccent}`));

  // Core semantic roles & dynamic colors match themes.json.
  assert.match(output, /public static let backgroundBase: SwiftUI\.Color = PrimerDynamicColor\.dynamic\(light: 0xFFFFFF, dark: 0x141415\)/);
  assert.match(output, /public static let criticalFill: SwiftUI\.Color = PrimerDynamicColor\.rgb\(0x8A3E3E\)/);
  assert.equal(themes.light['color.background.base'].toUpperCase(), '#FFFFFF');
  assert.equal(themes.dark['color.background.base'].toUpperCase(), '#141415');

  // Pitch alternate accent matches tokens/accents.yaml (not limited to default orange).
  assert.match(output, /case \.pitch: PrimerDynamicColor\.dynamic\(light: 0x1F5F40, dark: 0x5CB98A\)/);
  assert.match(output, /case \.pitch: PrimerDynamicColor\.rgb\(0x2B7A53\)/);

  // Themed non-color tokens expose colorScheme-aware functions.
  assert.match(output, /public static func panel\(for colorScheme: ColorScheme\) -> CGFloat/);
  assert.match(output, /public static func shellGap\(for colorScheme: ColorScheme\) -> CGFloat/);
  assert.match(output, /public static func overlay\(for colorScheme: ColorScheme\) -> Double/);

  // Deprecated aliases and internal palette tokens stay out of Swift output.
  assert.doesNotMatch(output, /public static let accentStrongOld/);
  assert.doesNotMatch(output, /public enum Palette/);

  // Percentage letterSpacing resolves to points against tracks token.
  assert.match(output, /public static let letterSpacingDisplay: CGFloat = -1\.08/);
  assert.match(output, /public static let letterSpacingHeading: CGFloat = -0\.72/);
  assert.match(output, /public static let letterSpacingTitle: CGFloat = -0\.34/);

  // Motion durations emit seconds, not milliseconds.
  assert.match(output, /public static let durationSmall100: TimeInterval = 0\.15/);
  assert.match(output, /public static let durationBase: TimeInterval = 0\.2/);
});

test('Swift exporter rejects missing default accent role', () => {
  const {model} = compile();
  model.byPath.delete('color.accent.fill');
  assert.throws(() => swift(model), /color\.accent\.fill/);
});
