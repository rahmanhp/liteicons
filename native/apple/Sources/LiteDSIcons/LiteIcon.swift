import Foundation

/// One icon of Lite Icons, in its three styles. Pick one with `LiteIcon.heart` and show it with ``LiteIconView``.
public struct LiteIcon: Hashable, Identifiable, Sendable {
  /// The look of an icon.
  public enum Style: String, CaseIterable, Hashable, Sendable {
    case stroke, solid, twotone
  }

  /// The name on the website, such as "Arrow Right".
  public let name: String
  /// The name in links, such as "arrow-right".
  public let slug: String
  public let category: String
  private let tagList: String
  private let stroke: String
  private let solid: String
  private let twotone: String

  init(_ name: String, _ slug: String, _ category: String, _ tags: String, _ stroke: String, _ solid: String, _ twotone: String) {
    self.name = name
    self.slug = slug
    self.category = category
    self.tagList = tags
    self.stroke = stroke
    self.solid = solid
    self.twotone = twotone
  }

  public var id: String { slug }

  /// Other words people search for.
  public var tags: [String] { tagList.split(separator: ",").map(String.init) }

  public static func == (a: LiteIcon, b: LiteIcon) -> Bool { a.slug == b.slug }
  public func hash(into hasher: inout Hasher) { hasher.combine(slug) }

  /// The shapes of one style, from back to front.
  func layers(_ style: Style) -> [LiteIconLayer] {
    let data: String
    switch style {
    case .stroke: data = stroke
    case .solid: data = solid
    case .twotone: data = twotone
    }
    return data.split(separator: "|").map(LiteIconLayer.init)
  }
}
