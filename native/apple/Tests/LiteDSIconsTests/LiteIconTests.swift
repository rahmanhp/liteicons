import XCTest
@testable import LiteDSIcons

final class LiteIconTests: XCTestCase {
  func testEveryIconHasThreeStyles() {
    let icons = LiteIcon.all
    XCTAssertEqual(icons.count, 1253)
    XCTAssertEqual(Set(icons.map(\.slug)).count, icons.count)
    for icon in icons {
      XCTAssertFalse(icon.category.isEmpty, icon.slug)
      for style in LiteIcon.Style.allCases {
        let layers = icon.layers(style)
        XCTAssertFalse(layers.isEmpty, "\(icon.slug) \(style)")
        for layer in layers {
          guard case .move = layer.commands.first else { return XCTFail("\(icon.slug) \(style) starts without a move") }
          XCTAssertEqual(layer.commands.last, .close, "\(icon.slug) \(style)")
          XCTAssertFalse(layer.isSecondary && style != .twotone, "\(icon.slug) \(style)")
          for point in layer.commands.compactMap(\.end) {
            XCTAssertTrue((-0.01...24.01).contains(point.x) && (-0.01...24.01).contains(point.y), "\(icon.slug) \(style) leaves the grid: \(point)")
          }
        }
      }
    }
  }

  func testMetadata() {
    XCTAssertEqual(LiteIcon.arrowRight.name, "Arrow Right")
    XCTAssertEqual(LiteIcon.arrowRight.slug, "arrow-right")
    XCTAssertEqual(LiteIcon.repeat.id, "repeat")
    XCTAssertFalse(LiteIcon.heart.tags.isEmpty)
  }

  func testParser() {
    XCTAssertEqual(
      LiteIconLayer.parse("M1 2 3 4H5V-.5C.5.25 1 2 3 4 5 6 7 8 9 10Z"),
      [
        .move(CGPoint(x: 1, y: 2)), .line(CGPoint(x: 3, y: 4)), .line(CGPoint(x: 5, y: 4)), .line(CGPoint(x: 5, y: -0.5)),
        .curve(CGPoint(x: 3, y: 4), control1: CGPoint(x: 0.5, y: 0.25), control2: CGPoint(x: 1, y: 2)),
        .curve(CGPoint(x: 9, y: 10), control1: CGPoint(x: 5, y: 6), control2: CGPoint(x: 7, y: 8)), .close,
      ]
    )
    let layer = LiteIconLayer("~!M0 0Z")
    XCTAssertTrue(layer.isSecondary && layer.isEvenOdd)
  }
}

private extension LiteIconLayer.Command {
  var end: CGPoint? {
    switch self {
    case .move(let point), .line(let point), .curve(let point, _, _): point
    case .close: nil
    }
  }
}
