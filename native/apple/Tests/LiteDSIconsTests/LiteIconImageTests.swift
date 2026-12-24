#if canImport(CoreGraphics)
import CoreGraphics
import SwiftUI
import XCTest
@testable import LiteDSIcons

final class LiteIconImageTests: XCTestCase {
  /// Alpha (0 to 255) of a pixel, with the icon drawn at 24 × 24 pixels.
  private func alpha(_ icon: LiteIcon, _ style: LiteIcon.Style, x: Int, y: Int) throws -> UInt8 {
    let space = CGColorSpaceCreateDeviceRGB()
    let context = try XCTUnwrap(CGContext(data: nil, width: 24, height: 24, bitsPerComponent: 8, bytesPerRow: 96, space: space, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue))
    context.translateBy(x: 0, y: 24)
    context.scaleBy(x: 1, y: -1)
    icon.draw(style, in: context)
    let data = try XCTUnwrap(context.data).assumingMemoryBound(to: UInt8.self)
    return data[y * 96 + x * 4 + 3]
  }

  func testDrawing() throws {
    XCTAssertEqual(try alpha(.heart, .solid, x: 12, y: 12), 255)
    XCTAssertEqual(try alpha(.heart, .stroke, x: 12, y: 12), 0)
    XCTAssertEqual(try alpha(.heart, .twotone, x: 12, y: 12), 51)
    XCTAssertEqual(try alpha(.heart, .solid, x: 1, y: 1), 0)
  }

  func testCutOut() throws {
    // The dot of the Solid printer is a hole.
    XCTAssertEqual(try alpha(.print, .solid, x: 16, y: 9), 0)
    XCTAssertEqual(try alpha(.print, .solid, x: 12, y: 9), 255)
  }

  func testTemplateImage() {
    #if canImport(UIKit) && !os(watchOS)
    let image = LiteIcon.heart.uiImage(style: .solid, size: 32)
    XCTAssertEqual(image.size, CGSize(width: 32, height: 32))
    XCTAssertEqual(image.renderingMode, .alwaysTemplate)
    #elseif canImport(AppKit)
    let image = LiteIcon.heart.nsImage(style: .solid, size: 32)
    XCTAssertEqual(image.size, CGSize(width: 32, height: 32))
    XCTAssertTrue(image.isTemplate)
    #endif
  }

  @MainActor
  func testView() throws {
    let view = LiteIconView(.heart, style: .twotone, size: 24, color: .black, secondaryColor: .black, title: "Like")
    let image = try XCTUnwrap(ImageRenderer(content: view).cgImage)
    XCTAssertEqual(image.width, 24)
    XCTAssertEqual(image.height, 24)
  }
}
#endif
