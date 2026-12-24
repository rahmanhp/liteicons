#if canImport(CoreGraphics)
import CoreGraphics
import SwiftUI
import XCTest
@testable import LiteDSIcons

final class LiteIconImageTests: XCTestCase {
  /// Alpha (0 to 255) at a point of the 24 × 24 grid, drawn 10 times larger so edges don't blur into it.
  private func alpha(_ icon: LiteIcon, _ style: LiteIcon.Style, x: CGFloat, y: CGFloat) throws -> UInt8 {
    let space = CGColorSpaceCreateDeviceRGB()
    let context = try XCTUnwrap(CGContext(data: nil, width: 240, height: 240, bitsPerComponent: 8, bytesPerRow: 960, space: space, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue))
    context.translateBy(x: 0, y: 240)
    context.scaleBy(x: 10, y: -10)
    icon.draw(style, in: context)
    let data = try XCTUnwrap(context.data).assumingMemoryBound(to: UInt8.self)
    return data[Int(y * 10) * 960 + Int(x * 10) * 4 + 3]
  }

  func testDrawing() throws {
    XCTAssertEqual(try alpha(.heart, .solid, x: 12, y: 12), 255)
    XCTAssertEqual(try alpha(.heart, .stroke, x: 12, y: 12), 0)
    XCTAssertEqual(try alpha(.heart, .twotone, x: 12, y: 12), 51)
    XCTAssertEqual(try alpha(.heart, .solid, x: 1, y: 1), 0)
  }

  func testCutOut() throws {
    // The dot of the Solid printer is a hole.
    XCTAssertEqual(try alpha(.print, .solid, x: 16, y: 9.5), 0)
    XCTAssertEqual(try alpha(.print, .solid, x: 12, y: 9.5), 255)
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
