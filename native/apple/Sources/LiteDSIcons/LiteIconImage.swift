#if canImport(CoreGraphics)
import CoreGraphics

extension LiteIconLayer {
  var cgPath: CGPath {
    let path = CGMutablePath()
    for command in commands {
      switch command {
      case .move(let point): path.move(to: point)
      case .line(let point): path.addLine(to: point)
      case .curve(let point, let control1, let control2): path.addCurve(to: point, control1: control1, control2: control2)
      case .close: path.closeSubpath()
      }
    }
    return path
  }
}

extension LiteIcon {
  /// Draws the icon in black at 24 × 24, with y going down. Template images only keep the alpha.
  func draw(_ style: Style, in context: CGContext) {
    for layer in layers(style) {
      context.addPath(layer.cgPath)
      context.setFillColor(gray: 0, alpha: layer.isSecondary ? 0.2 : 1)
      context.fillPath(using: layer.isEvenOdd ? .evenOdd : .winding)
    }
  }
}
#endif

#if canImport(UIKit) && !os(watchOS)
import SwiftUI
import UIKit

public extension LiteIcon {
  /// The icon as a template image, for UIKit: it takes the tint color of the view it is in.
  func uiImage(style: Style = .stroke, size: CGFloat = 24) -> UIImage {
    UIGraphicsImageRenderer(size: CGSize(width: size, height: size)).image { renderer in
      renderer.cgContext.scaleBy(x: size / LiteIconLayer.grid, y: size / LiteIconLayer.grid)
      draw(style, in: renderer.cgContext)
    }
    .withRenderingMode(.alwaysTemplate)
  }
}

public extension Image {
  /// The icon as a template image, for places that only take an `Image`: `Label`, tab bars and menus.
  init(_ icon: LiteIcon, style: LiteIcon.Style = .stroke, size: CGFloat = 24) {
    self.init(uiImage: icon.uiImage(style: style, size: size))
  }
}
#elseif canImport(AppKit)
import AppKit
import SwiftUI

public extension LiteIcon {
  /// The icon as a template image, for AppKit: it takes the color of the control it is in.
  func nsImage(style: Style = .stroke, size: CGFloat = 24) -> NSImage {
    let image = NSImage(size: NSSize(width: size, height: size), flipped: true) { _ in
      guard let context = NSGraphicsContext.current?.cgContext else { return false }
      context.scaleBy(x: size / LiteIconLayer.grid, y: size / LiteIconLayer.grid)
      draw(style, in: context)
      return true
    }
    image.isTemplate = true
    return image
  }
}

public extension Image {
  /// The icon as a template image, for places that only take an `Image`: `Label`, tab bars and menus.
  init(_ icon: LiteIcon, style: LiteIcon.Style = .stroke, size: CGFloat = 24) {
    self.init(nsImage: icon.nsImage(style: style, size: size))
  }
}
#endif
