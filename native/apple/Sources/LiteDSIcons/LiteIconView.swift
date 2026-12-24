#if canImport(SwiftUI)
import SwiftUI

/// Shows an icon in SwiftUI.
///
/// ```swift
/// LiteIconView(.heart)
/// LiteIconView(.heart, style: .solid, size: 20, color: .red, title: "Like")
/// ```
///
/// Without a `color` the icon follows `foregroundStyle`, like text. Without a `title` it is decorative and hidden
/// from VoiceOver. For places that only take an `Image`, such as a tab bar, use `Image(_:style:size:)`.
public struct LiteIconView: View {
  private let icon: LiteIcon
  private let style: LiteIcon.Style
  private let size: CGFloat
  private let color: Color?
  private let secondaryColor: Color?
  private let title: String?

  /// - Parameters:
  ///   - icon: the icon, such as `.heart`.
  ///   - style: Stroke, Solid or Twotone.
  ///   - size: width and height in points.
  ///   - color: the icon color. By default the current foreground style.
  ///   - secondaryColor: Twotone only, the color of the second tone. By default the icon color at 20%.
  ///   - title: the accessible name. By default the icon is decorative.
  public init(
    _ icon: LiteIcon,
    style: LiteIcon.Style = .stroke,
    size: CGFloat = 24,
    color: Color? = nil,
    secondaryColor: Color? = nil,
    title: String? = nil
  ) {
    self.icon = icon
    self.style = style
    self.size = size
    self.color = color
    self.secondaryColor = secondaryColor
    self.title = title
  }

  public var body: some View {
    let layers = icon.layers(style)
    ZStack {
      ForEach(layers.indices, id: \.self) { index in
        fill(layers[index])
      }
    }
    .frame(width: size, height: size)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(Text(verbatim: title ?? ""))
    .accessibilityAddTraits(.isImage)
    .accessibilityHidden(title == nil)
  }

  @ViewBuilder
  private func fill(_ layer: LiteIconLayer) -> some View {
    let shape = LiteIconShape(layer: layer)
    let rule = FillStyle(eoFill: layer.isEvenOdd)
    if layer.isSecondary, let secondaryColor {
      shape.fill(secondaryColor, style: rule)
    } else if let color {
      shape.fill(color, style: rule).opacity(layer.isSecondary ? 0.2 : 1)
    } else {
      shape.fill(ForegroundStyle(), style: rule).opacity(layer.isSecondary ? 0.2 : 1)
    }
  }
}

/// One layer of an icon, scaled to its frame.
struct LiteIconShape: Shape {
  let layer: LiteIconLayer

  func path(in rect: CGRect) -> Path {
    let scale = min(rect.width, rect.height) / LiteIconLayer.grid
    let transform = CGAffineTransform(translationX: rect.minX, y: rect.minY).scaledBy(x: scale, y: scale)
    return Path(layer.cgPath).applying(transform)
  }
}
#endif
