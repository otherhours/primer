// Generated from tokens/*.yaml. Run npm run build.
// Zero-dependency SwiftUI / AppKit tokens for macOS applications.
// Typography note: Primer's bundled Geist asset is WOFF2; macOS apps can keep
// system SF Pro or supply Geist TTF/OTF separately with GEIST-LICENSE.txt.
import AppKit
import SwiftUI

private enum PrimerDynamicColor {
  static func rgb(_ hex: UInt32, alpha: Double = 1.0) -> SwiftUI.Color {
    SwiftUI.Color(
      .sRGB,
      red: Double((hex >> 16) & 0xFF) / 255.0,
      green: Double((hex >> 8) & 0xFF) / 255.0,
      blue: Double(hex & 0xFF) / 255.0,
      opacity: alpha
    )
  }

  static func rgba(_ hex: UInt32, alpha: UInt8) -> SwiftUI.Color {
    rgb(hex, alpha: Double(alpha) / 255.0)
  }

  static func dynamic(light: UInt32, lightAlpha: UInt8 = 0xFF, dark: UInt32, darkAlpha: UInt8 = 0xFF) -> SwiftUI.Color {
    let nsColor = NSColor(name: nil) { appearance in
      let isDark = appearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua
      let hex = isDark ? dark : light
      let alpha = isDark ? darkAlpha : lightAlpha
      return NSColor(
        srgbRed: CGFloat((hex >> 16) & 0xFF) / 255.0,
        green: CGFloat((hex >> 8) & 0xFF) / 255.0,
        blue: CGFloat(hex & 0xFF) / 255.0,
        alpha: CGFloat(alpha) / 255.0
      )
    }
    return SwiftUI.Color(nsColor: nsColor)
  }
}

/// Elevation token preserving CSS box-shadow values (note: SwiftUI shadow radius is roughly half of CSS blur).
public struct PrimerShadow: Sendable {
  public let color: SwiftUI.Color
  public let offsetX: CGFloat
  public let offsetY: CGFloat
  public let blur: CGFloat
  public let spread: CGFloat
  public let inset: Bool

  public var swiftUIRadius: CGFloat { blur / 2.0 }
}

/// Cubic-bezier timing curve matching Primer motion tokens.
public struct PrimerCubicBezier: Sendable {
  public let x1: Double
  public let y1: Double
  public let x2: Double
  public let y2: Double

  public func animation(duration: TimeInterval) -> SwiftUI.Animation {
    .timingCurve(x1, y1, x2, y2, duration: duration)
  }
}

/// Accent palettes verified against Primer contrast guarantees in both light and dark appearances.
public enum PrimerAccent: String, CaseIterable, Identifiable, Sendable {
  case orange = "orange"
  case violet = "violet"
  case green = "green"
  case amber = "amber"
  case blue = "blue"
  case brown = "brown"
  case pitch = "pitch"
  case sage = "sage"

  public static let defaultAccent: PrimerAccent = .orange

  public var id: String { rawValue }

  /// Decorative accent; not for text, controls, focus, or contrast-dependent charts.
  public var vivid: SwiftUI.Color {
    switch self {
    case .orange: PrimerDynamicColor.dynamic(light: 0xF97015, dark: 0xFA8638)
    case .violet: PrimerDynamicColor.rgb(0xC5B3FF)
    case .green: PrimerDynamicColor.rgb(0x6A9F75)
    case .amber: PrimerDynamicColor.rgb(0xB8933C)
    case .blue: PrimerDynamicColor.rgb(0x5E9EA3)
    case .brown: PrimerDynamicColor.rgb(0xDBB594)
    case .pitch: PrimerDynamicColor.rgb(0x2B7A53)
    case .sage: PrimerDynamicColor.rgb(0x98B992)
    }
  }

  /// Accent-toned text on light fills.
  public var base: SwiftUI.Color {
    switch self {
    case .orange: PrimerDynamicColor.dynamic(light: 0x903700, dark: 0xFA9858)
    case .violet: PrimerDynamicColor.dynamic(light: 0x5C38DB, dark: 0xC5B3FF)
    case .green: PrimerDynamicColor.dynamic(light: 0x1B5E3A, dark: 0x6A9F75)
    case .amber: PrimerDynamicColor.dynamic(light: 0x7A5610, dark: 0xB8933C)
    case .blue: PrimerDynamicColor.dynamic(light: 0x1A5960, dark: 0x5E9EA3)
    case .brown: PrimerDynamicColor.dynamic(light: 0x6B4A32, dark: 0xDBB594)
    case .pitch: PrimerDynamicColor.dynamic(light: 0x1F5F40, dark: 0x5CB98A)
    case .sage: PrimerDynamicColor.dynamic(light: 0x385534, dark: 0x98B992)
    }
  }

  /// Stronger accent text for emphasis.
  public var strong: SwiftUI.Color {
    switch self {
    case .orange: PrimerDynamicColor.dynamic(light: 0x7F3000, dark: 0xFFB27E)
    case .violet: PrimerDynamicColor.dynamic(light: 0x5C38DB, dark: 0xDACFFF)
    case .green: PrimerDynamicColor.dynamic(light: 0x1B5E3A, dark: 0x6A9F75)
    case .amber: PrimerDynamicColor.dynamic(light: 0x7A5610, dark: 0xB8933C)
    case .blue: PrimerDynamicColor.dynamic(light: 0x1A5960, dark: 0x5E9EA3)
    case .brown: PrimerDynamicColor.dynamic(light: 0x543A27, dark: 0xE7CDB6)
    case .pitch: PrimerDynamicColor.dynamic(light: 0x13402B, dark: 0x84CFAB)
    case .sage: PrimerDynamicColor.dynamic(light: 0x243B21, dark: 0xB1CBA8)
    }
  }

  /// Primary action fill. White text.
  public var fill: SwiftUI.Color {
    switch self {
    case .orange: PrimerDynamicColor.rgb(0xAD4200)
    case .violet: PrimerDynamicColor.rgb(0x7658F5)
    case .green: PrimerDynamicColor.rgb(0x1B5E3A)
    case .amber: PrimerDynamicColor.rgb(0x7A5610)
    case .blue: PrimerDynamicColor.rgb(0x1A5960)
    case .brown: PrimerDynamicColor.rgb(0x976E4D)
    case .pitch: PrimerDynamicColor.rgb(0x2B7A53)
    case .sage: PrimerDynamicColor.rgb(0x466841)
    }
  }

  /// Accent fill while the pointer is over it.
  public var fillHover: SwiftUI.Color {
    switch self {
    case .orange: PrimerDynamicColor.rgb(0x9B3B00)
    case .violet: PrimerDynamicColor.rgb(0x6D4BEA)
    case .green: PrimerDynamicColor.rgb(0x1B5E3A)
    case .amber: PrimerDynamicColor.rgb(0x7A5610)
    case .blue: PrimerDynamicColor.rgb(0x1A5960)
    case .brown: PrimerDynamicColor.rgb(0x815C40)
    case .pitch: PrimerDynamicColor.rgb(0x236444)
    case .sage: PrimerDynamicColor.rgb(0x385534)
    }
  }

  /// Text on accent fills.
  public var onFill: SwiftUI.Color {
    switch self {
    case .orange: PrimerDynamicColor.rgb(0xFFFFFF)
    case .violet: PrimerDynamicColor.rgb(0xFFFFFF)
    case .green: PrimerDynamicColor.rgb(0xFFFFFF)
    case .amber: PrimerDynamicColor.rgb(0xFFFFFF)
    case .blue: PrimerDynamicColor.rgb(0xFFFFFF)
    case .brown: PrimerDynamicColor.rgb(0xFFFFFF)
    case .pitch: PrimerDynamicColor.rgb(0xFFFFFF)
    case .sage: PrimerDynamicColor.rgb(0xFFFFFF)
    }
  }

  /// Keyboard focus indicator.
  public var focus: SwiftUI.Color {
    switch self {
    case .orange: PrimerDynamicColor.dynamic(light: 0x903700, dark: 0xFA9858)
    case .violet: PrimerDynamicColor.dynamic(light: 0x5C38DB, dark: 0xC5B3FF)
    case .green: PrimerDynamicColor.dynamic(light: 0x1B5E3A, dark: 0x6A9F75)
    case .amber: PrimerDynamicColor.dynamic(light: 0x7A5610, dark: 0xB8933C)
    case .blue: PrimerDynamicColor.dynamic(light: 0x1A5960, dark: 0x5E9EA3)
    case .brown: PrimerDynamicColor.dynamic(light: 0x6B4A32, dark: 0xDBB594)
    case .pitch: PrimerDynamicColor.dynamic(light: 0x1F5F40, dark: 0x5CB98A)
    case .sage: PrimerDynamicColor.dynamic(light: 0x385534, dark: 0x98B992)
    }
  }

  /// First chart series. Follows the accent.
  public var chartSeries1: SwiftUI.Color {
    switch self {
    case .orange: PrimerDynamicColor.dynamic(light: 0x903700, dark: 0xFA9858)
    case .violet: PrimerDynamicColor.dynamic(light: 0x5C38DB, dark: 0xC5B3FF)
    case .green: PrimerDynamicColor.dynamic(light: 0x1B5E3A, dark: 0x6A9F75)
    case .amber: PrimerDynamicColor.dynamic(light: 0x7A5610, dark: 0xB8933C)
    case .blue: PrimerDynamicColor.dynamic(light: 0x1A5960, dark: 0x5E9EA3)
    case .brown: PrimerDynamicColor.dynamic(light: 0x6B4A32, dark: 0xDBB594)
    case .pitch: PrimerDynamicColor.dynamic(light: 0x1F5F40, dark: 0x5CB98A)
    case .sage: PrimerDynamicColor.dynamic(light: 0x385534, dark: 0x98B992)
    }
  }
}

/// Public non-deprecated Primer design tokens resolved from tokens/*.yaml.
public enum PrimerTokens {
  public enum Color {
    /// Modal scrim color; compose with opacity.overlay.
    public static let overlay: SwiftUI.Color = PrimerDynamicColor.rgb(0x000000)
    /// The page behind cards.
    public static let backgroundSubdued: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xF8F9FA, dark: 0x0C0C0D)
    /// Cards and panels. Same tier as the canvas; a hairline border separates them.
    public static let backgroundBase: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xFFFFFF, dark: 0x141415)
    /// Hover fills and raised rows.
    public static let backgroundStrong: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xF4F4F7, dark: 0x18191D)
    /// Shell canvas behind navigation and panels.
    public static let shellCanvas: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xF1F0F8, dark: 0x08090B)
    /// Sidebar, panel and sheet surface.
    public static let shellPanel: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xFFFFFF, dark: 0x101114)
    /// Raised shell surface.
    public static let shellRaised: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xFFFFFF, dark: 0x18191D)
    /// Primary reading text.
    public static let textBase: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x15171D, dark: 0xEDEEF0)
    /// Secondary readable text, never disabled text.
    public static let textSubdued: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x606675, dark: 0xB6B9C0)
    /// Tertiary text. Quieter than subdued, still readable.
    public static let textSubtle: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x656A79, dark: 0x9A9EA8)
    /// Control boundaries. Must clear 3:1 on every surface.
    public static let borderBase: SwiftUI.Color = PrimerDynamicColor.rgb(0x747780)
    /// Hairline separators. Not a control boundary.
    public static let borderSubdued: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xE8E6F1, dark: 0x25262A)
    /// Decorative accent; not for text, controls, focus, or contrast-dependent charts.
    public static let accentVivid: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xF97015, dark: 0xFA8638)
    /// Accent-toned text on light fills.
    public static let accentBase: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x903700, dark: 0xFA9858)
    /// Stronger accent text for emphasis.
    public static let accentStrong: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x7F3000, dark: 0xFFB27E)
    /// Primary action fill. White text.
    public static let accentFill: SwiftUI.Color = PrimerDynamicColor.rgb(0xAD4200)
    /// Accent fill while the pointer is over it.
    public static let accentFillHover: SwiftUI.Color = PrimerDynamicColor.rgb(0x9B3B00)
    /// Text on accent fills.
    public static let accentOnFill: SwiftUI.Color = PrimerDynamicColor.rgb(0xFFFFFF)
    /// Keyboard focus indicator.
    public static let focus: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x903700, dark: 0xFA9858)
    /// Success text.
    public static let successBase: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x1B5E3A, dark: 0x6A9F75)
    /// Warning text.
    public static let warningBase: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x7A5610, dark: 0xB8933C)
    /// Critical text.
    public static let criticalBase: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x8A3030, dark: 0xE7A3A3)
    /// Destructive action fill. White text.
    public static let criticalFill: SwiftUI.Color = PrimerDynamicColor.rgb(0x8A3E3E)
    /// Text on critical fills.
    public static let criticalOnFill: SwiftUI.Color = PrimerDynamicColor.rgb(0xFFFFFF)
    /// Informational text.
    public static let infoBase: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x1A5960, dark: 0x5E9EA3)
    /// First chart series. Follows the accent.
    public static let chartSeries1: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x903700, dark: 0xFA9858)
    /// Second chart series.
    public static let chartSeries2: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x606675, dark: 0xB6B9C0)
    /// Third chart series.
    public static let chartSeries3: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x2B2C30, dark: 0x686879)
  }

  public enum Space {
    public static let none: CGFloat = 0
    public static let small300: CGFloat = 4
    public static let small200: CGFloat = 8
    public static let small100: CGFloat = 12
    public static let base: CGFloat = 16
    public static let large100: CGFloat = 24
    public static let large200: CGFloat = 32
    public static let large300: CGFloat = 48
    public static let large400: CGFloat = 64
  }

  public enum Radius {
    public static let small100: CGFloat = 4
    public static let base: CGFloat = 6
    public static let large100: CGFloat = 12
    public static let full: CGFloat = 999
  }

  public enum ShellRadius {
    public static func panel(for colorScheme: ColorScheme) -> CGFloat {
      colorScheme == .dark ? 10 : 20
    }
    public static let control: CGFloat = 8
  }

  public enum FocusRing {
    public static let width: CGFloat = 2
    public static let offset: CGFloat = 2
  }

  public enum Opacity {
    public static let disabled: Double = 0.5
    public static func overlay(for colorScheme: ColorScheme) -> Double {
      colorScheme == .dark ? 0.6 : 0.32
    }
    public static let subtleLayer: Double = 0.08
  }

  public enum Font {
    /// Shared interface typography.
    public static let interface: String = "Geist, ui-sans-serif, system-ui, sans-serif"
    public static let body: String = "Geist, ui-sans-serif, system-ui, sans-serif"
    /// Long-form reading, independent of interface text.
    public static let readingSize: CGFloat = 17
    /// Compact folio page titles, independent of the display scale.
    public static let pageWeight: Int = 650
    public static let mono: String = "ui-monospace, \"SFMono-Regular\", \"SF Mono\", Menlo, Consolas, monospace"
    public static let sizeSmall100: CGFloat = 13
    public static let sizeBase: CGFloat = 15
    public static let sizeLarge100: CGFloat = 17
    public static let sizeLarge200: CGFloat = 24
    public static let sizeLarge300: CGFloat = 36
    public static let weightRegular: Int = 400
    public static let weightMedium: Int = 500
    public static let weightBold: Int = 600
    public static let weightDisplay: Int = 800
    public static let lineHeightDisplay: Double = 1.0
    public static let lineHeightHeading: Double = 1.15
    public static let lineHeightBody: Double = 1.5
    public static let lineHeightSmall: Double = 1.4
    /// Display tracking.
    public static let letterSpacingDisplay: CGFloat = -1.08
    /// Heading tracking.
    public static let letterSpacingHeading: CGFloat = -0.72
    /// Title tracking.
    public static let letterSpacingTitle: CGFloat = -0.34
  }

  public enum Motion {
    public static let durationSmall100: TimeInterval = 0.15
    public static let durationBase: TimeInterval = 0.2
    public static let durationSlow: TimeInterval = 0.3
    public static let durationSpring: TimeInterval = 0.5
    public static let easingBase = PrimerCubicBezier(x1: 0.4, y1: 0.0, x2: 0.2, y2: 1.0)
    public static let easingSpring = PrimerCubicBezier(x1: 0.34, y1: 1.56, x2: 0.64, y2: 1.0)
  }

  public enum Layout {
    public static let content: CGFloat = 1120
    public static let sidebar: CGFloat = 272
    public static let rail: CGFloat = 320
  }

  public enum Workspace {
    public static func shellGap(for colorScheme: ColorScheme) -> CGFloat {
      colorScheme == .dark ? 6 : 12
    }
    public static let touchTarget: CGFloat = 44
    public static let icon: CGFloat = 20
    public static let compactControl: CGFloat = 36
    public static let compactRow: CGFloat = 36
    public static let sidebar: CGFloat = 272
    public static let drawerBreakpoint: CGFloat = 860
    public static let drawerMax: CGFloat = 304
    public static let readingMeasure: CGFloat = 660
    public static let desktopArt: CGFloat = 112
    public static let phoneArtWidth: CGFloat = 68
    public static let phoneArtHeight: CGFloat = 40
    public static let titleDesktop: CGFloat = 36
    public static let titleMobile: CGFloat = 27
    public static let insetDesktop: CGFloat = 48
    public static let insetMobile: CGFloat = 20
    /// Folio artwork and title switch to the phone sizes. Recorded by the folio-header spec.
    public static let folioBreakpoint: CGFloat = 640
  }

  public enum Drawer {
    /// Use with workspace.drawer-max as min(304px, 86vw).
    public static let widthViewportFraction: Double = 0.86
  }

  public enum Control {
    /// Label size for buttons, fields, navigation, and row titles.
    public static let fontSize: CGFloat = 15
    /// Small button label. The touch target stays control.min-height.
    public static let fontSizeSmall: CGFloat = 13
    /// Large button label. The touch target stays control.min-height.
    public static let fontSizeLarge: CGFloat = 17
    /// Field labels, row metadata, and folio supporting copy.
    public static let metaSize: CGFloat = 13
    /// Button and navigation labels.
    public static let fontWeight: Int = 500
    /// Vertical padding inside a button or field. control.min-height keeps the touch target.
    public static let paddingBlock: CGFloat = 8
    /// Horizontal padding inside a button or field.
    public static let paddingInline: CGFloat = 12
    /// Space between an icon and its label, and between actions in a cluster.
    public static let gap: CGFloat = 8
    /// Corner radius for buttons, fields, and navigation items.
    public static let radius: CGFloat = 8
    /// Minimum height of a button, field, navigation item, or list row.
    public static let minHeight: CGFloat = 44
    /// Hairline for fields, outline buttons, and row boundaries.
    public static let borderWidth: CGFloat = 1
    /// List rows carry the touch target as their own height, so vertical padding stays zero.
    public static let rowPaddingBlock: CGFloat = 0
    /// Horizontal padding of a list row.
    public static let rowPaddingInline: CGFloat = 16
    /// Space between a row title, its metadata, and its action.
    public static let rowGap: CGFloat = 12
    /// Space between navigation destinations.
    public static let navGap: CGFloat = 4
    /// Space between groups on a workspace or inbox.
    public static let sectionGap: CGFloat = 24
    /// Space between toolbar search, filters, and actions.
    public static let toolbarGap: CGFloat = 8
    /// Space between a label and its field, and between stacked folio lines.
    public static let stackGap: CGFloat = 8
    /// Padding of the working surface from the drawer breakpoint upward.
    public static let pageInset: CGFloat = 48
    /// Padding of the navigation, and of the working surface below the drawer breakpoint.
    public static let pageInsetNarrow: CGFloat = 20
  }

  public enum Desktop {
    /// Working page title; one per view, distinct from section and item headings.
    public static let workspaceTitleSize: CGFloat = 36
    public static let workspaceSectionTitleSize: CGFloat = 17
    public static let workspaceItemTitleSize: CGFloat = 15
    /// Total gap between sections. Split around a divider; do not double it.
    public static let workspaceSectionGap: CGFloat = 32
    public static let workspaceHeadingGap: CGFloat = 16
    public static let workspaceRelatedGap: CGFloat = 8
    public static let workspaceRowSpace: CGFloat = 12
    public static let workspacePageInset: CGFloat = 48
    public static let workspacePageInsetNarrow: CGFloat = 20
    /// Quiet background behind the active workspace.
    public static let canvas: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xF8F9FA, dark: 0x0C0C0D)
    /// Recessive navigation surface. Use text and spacing before dividers.
    public static let sidebar: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xFFFFFF, dark: 0x101114)
    /// Paper-like grouped content above the desktop canvas.
    public static let surface: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xFFFFFF, dark: 0x18191D)
    /// Recessed wells, segmented-control tracks, and supporting content.
    public static let inset: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xF8F9FA, dark: 0x0C0C0D)
    /// Primary desktop reading text.
    public static let text: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x15171D, dark: 0xEDEEF0)
    /// Readable supporting copy and secondary labels.
    public static let muted: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x606675, dark: 0xB6B9C0)
    /// Tertiary desktop copy; not disabled text.
    public static let subtle: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x656A79, dark: 0x9A9EA8)
    /// Control boundary when a visible edge is needed to identify a control.
    public static let border: SwiftUI.Color = PrimerDynamicColor.rgb(0x747780)
    /// Decorative hairlines between already identifiable groups, never a focus indicator.
    public static let separator: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xE8E6F1, dark: 0x25262A)
    /// Restrained accent text and icons on desktop surfaces.
    public static let accent: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x903700, dark: 0xFA9858)
    /// Primary desktop action fill. Pair with desktop.on-accent.
    public static let accentFill: SwiftUI.Color = PrimerDynamicColor.rgb(0xAD4200)
    /// Primary desktop action hover fill. Pair with desktop.on-accent.
    public static let accentFillHover: SwiftUI.Color = PrimerDynamicColor.rgb(0x9B3B00)
    /// Text on the desktop accent fill.
    public static let onAccent: SwiftUI.Color = PrimerDynamicColor.rgb(0xFFFFFF)
    /// Quiet selected-row fill. Pair with desktop.selection-text and a non-color state cue.
    public static let selection: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xF4F4F7, dark: 0x18191D)
    /// Readable text on the desktop selection fill.
    public static let selectionText: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x15171D, dark: 0xEDEEF0)
    /// Solid keyboard focus outline; no glow.
    public static let focus: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x903700, dark: 0xFA9858)
    public static let radiusControl: CGFloat = 8
    public static let radiusPanel: CGFloat = 16
    public static let shadowControl = PrimerShadow(color: PrimerDynamicColor.dynamic(light: 0x1C1B19, lightAlpha: 0x0A, dark: 0x000000, darkAlpha: 0x26), offsetX: 0, offsetY: 1, blur: 2, spread: 0, inset: false)
    public static let shadowPanel = PrimerShadow(color: PrimerDynamicColor.dynamic(light: 0x1C1B19, lightAlpha: 0x05, dark: 0x000000, darkAlpha: 0x1F), offsetX: 0, offsetY: 4, blur: 20, spread: 0, inset: false)
    public static let controlHeight: CGFloat = 36
    /// Working interface text. Comfortable density increases it without changing the prose scale.
    public static let fontSize: CGFloat = 15
    /// Supporting desktop labels and metadata; never shrink below this to fit more controls.
    public static let supportingSize: CGFloat = 13
    /// Minimum height of a single-line navigation or content row. Multiline rows grow.
    public static let rowHeight: CGFloat = 36
    public static let sidebarWidth: CGFloat = 272
    /// Maximum comfortable reading region. Applications may use the full width for editors and data tables.
    public static let contentWidth: CGFloat = 1120
    public static let contentSpace: CGFloat = 32
    public static let sectionSpace: CGFloat = 24
    /// Quiet native toolbar surface, separate from the main canvas.
    public static let toolbar: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xFFFFFF, dark: 0x101114)
    /// Native window toolbar height; traffic-light placement remains application-owned.
    public static let toolbarHeight: CGFloat = 64
    /// Page title, distinct from supporting section headings.
    public static let titleSize: CGFloat = 32
    /// Contextual detail column measure; stack or dismiss the pane when space is limited.
    public static let detailWidth: CGFloat = 300
    /// Space between a primary list and its contextual detail or saved places.
    public static let contextSpace: CGFloat = 32
    /// Labeled primary navigation measure. Applications own the column and its scrolling.
    public static let navigationWidth: CGFloat = 240
    /// Labeled navigation at smaller desktop widths; keep label and target sizes unchanged.
    public static let navigationWidthNarrow: CGFloat = 220
    /// Icon-only navigation rail for familiar destinations; every control retains a name and tooltip.
    public static let navigationCompactWidth: CGFloat = 64
    /// Minimum navigation hit target in either rail composition. Multiline labels grow.
    public static let navigationTargetSize: CGFloat = 44
    /// Consistent navigation glyph box, independent of the larger hit target.
    public static let navigationIconSize: CGFloat = 20
    /// Labeled navigation text. Page content retains its independent comfortable density.
    public static let navigationLabelSize: CGFloat = 14
    /// Inner edge around labeled navigation controls. Center compact controls within their rail.
    public static let navigationInset: CGFloat = 12
    /// Space between navigation rows in one group.
    public static let navigationItemGap: CGFloat = 4
    /// Space between meaningful navigation groups; prefer this to repeated dividers.
    public static let navigationGroupGap: CGFloat = 24

    public enum OpenCanvas {
      /// Unboxed workspace canvas. Open-canvas is opt-in; the default remains unchanged.
      public static let canvas: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xFFFFFF, dark: 0x202124)
      /// Quiet top navigation and native window toolbar.
      public static let toolbar: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xF6F6F8, dark: 0x2B2C30)
      /// Quiet neutral left navigation, separate from the workspace; independent of rail or toolbar composition.
      public static let sidebar: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xF6F6F8, dark: 0x2B2C30)
      /// Separate layers such as dialogs and popovers, not a default content card.
      public static let surface: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xFFFFFF, dark: 0x2B2C30)
      /// Recessed fields, quiet icon tiles, and hover fills.
      public static let inset: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xF4F4F7, dark: 0x2B2C30)
      /// Primary reading text on every open-canvas surface.
      public static let text: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x171624, dark: 0xF6F6F8)
      /// Supporting text and secondary labels on every open-canvas surface.
      public static let muted: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x686879, dark: 0xB5B5C1)
      /// Tertiary copy retains supporting-text contrast; spacing and size carry hierarchy.
      public static let subtle: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x686879, dark: 0xB5B5C1)
      /// Identifiable control boundaries, checked at 3:1 on open-canvas surfaces.
      public static let border: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x888895, dark: 0x767682)
      /// Decorative hairlines between sections or contextual columns.
      public static let separator: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xE9E9EF, dark: 0x43444B)
      /// Lavender selection for the open-canvas profile. Pair with selection-text and a non-color cue.
      public static let selection: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0xF0EBFF, dark: 0x39344F)
      /// Readable lavender selection and quiet-action foreground.
      public static let selectionText: SwiftUI.Color = PrimerDynamicColor.dynamic(light: 0x5C38DB, dark: 0xDACFFF)
      public static let toolbarHeight: CGFloat = 64
      /// Maximum content measure excluding outer page insets; suitable for a list and context column.
      public static let contentWidth: CGFloat = 1040
      public static let titleSize: CGFloat = 36
      public static let titleSizeNarrow: CGFloat = 32
      public static let detailWidth: CGFloat = 300
      public static let detailWidthNarrow: CGFloat = 240
      public static let contextSpace: CGFloat = 32
      public static let contextSpaceNarrow: CGFloat = 24
      /// Smaller contextual column and title; applications choose when to stack their layout.
      public static let viewportNarrow: CGFloat = 1050
    }

    public enum Comfortable {
      /// Viewport breakpoint for the comfortable density's smaller margins and sidebar.
      public static let viewportNarrow: CGFloat = 1050
      /// Roomier desktop working text, between compact labels and prose.
      public static let fontSize: CGFloat = 15
      /// Minimum comfortable control target. Keep this size at narrow widths.
      public static let controlHeight: CGFloat = 44
      /// Single-line navigation and list row minimum; supporting content adds height.
      public static let rowHeight: CGFloat = 48
      /// Room for a short, legible list of primary destinations.
      public static let sidebarWidth: CGFloat = 260
      /// Navigation width at viewports up to 1050px; labels retain their text size.
      public static let sidebarWidthNarrow: CGFloat = 220
      /// Focused reading and home-page measure, centered within the available workspace.
      public static let contentWidth: CGFloat = 960
      /// Page inset around the active content.
      public static let contentSpace: CGFloat = 48
      /// Page inset up to 1050px; reclaim margins before shrinking controls.
      public static let contentSpaceNarrow: CGFloat = 24
      /// Separate major content groups without surrounding each group with a box.
      public static let sectionSpace: CGFloat = 40
    }
  }

  public enum Terminal {
    public static let spaceSmall100: Int = 1
    public static let spaceBase: Int = 2
    public static let spaceLarge100: Int = 4
    public static let widthCompact: Int = 48
    public static let widthNormal: Int = 80
  }
}
