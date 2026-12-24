import Foundation

/// One filled shape of an icon, on the 24 × 24 grid. The data format is described in scripts/native-icons.ts.
struct LiteIconLayer: Hashable, Sendable {
  enum Command: Hashable, Sendable {
    case move(CGPoint)
    case line(CGPoint)
    case curve(CGPoint, control1: CGPoint, control2: CGPoint)
    case close
  }

  /// The side of the grid the shapes are drawn on.
  static let grid: CGFloat = 24

  /// The second tone of a Twotone icon.
  let isSecondary: Bool
  let isEvenOdd: Bool
  let commands: [Command]

  init(_ data: Substring) {
    var path = data
    isSecondary = path.first == "~"
    if isSecondary { path.removeFirst() }
    isEvenOdd = path.first == "!"
    if isEvenOdd { path.removeFirst() }
    commands = Self.parse(path)
  }

  /// Reads absolute M, L, H, V, C and Z, the only commands the generator writes.
  static func parse(_ path: Substring) -> [Command] {
    var commands: [Command] = []
    var current = CGPoint.zero
    var start = CGPoint.zero
    var command: UInt8 = 0
    var numbers: [CGFloat] = []

    func add() {
      switch command {
      case UInt8(ascii: "M"):
        guard numbers.count == 2 else { return }
        current = CGPoint(x: numbers[0], y: numbers[1])
        start = current
        commands.append(.move(current))
        // More points after a move are lines.
        command = UInt8(ascii: "L")
      case UInt8(ascii: "L"):
        guard numbers.count == 2 else { return }
        current = CGPoint(x: numbers[0], y: numbers[1])
        commands.append(.line(current))
      case UInt8(ascii: "H"):
        current.x = numbers[0]
        commands.append(.line(current))
      case UInt8(ascii: "V"):
        current.y = numbers[0]
        commands.append(.line(current))
      case UInt8(ascii: "C"):
        guard numbers.count == 6 else { return }
        current = CGPoint(x: numbers[4], y: numbers[5])
        commands.append(.curve(current, control1: CGPoint(x: numbers[0], y: numbers[1]), control2: CGPoint(x: numbers[2], y: numbers[3])))
      default:
        return
      }
      numbers.removeAll(keepingCapacity: true)
    }

    // Numbers are plain decimals (no exponents), so they are read digit by digit: icons are parsed while drawing.
    var value: CGFloat = 0
    var scale: CGFloat = 0
    var negative = false
    var reading = false

    func endNumber() {
      guard reading else { return }
      numbers.append(negative ? -value : value)
      value = 0
      scale = 0
      negative = false
      reading = false
      add()
    }

    for byte in path.utf8 {
      switch byte {
      case UInt8(ascii: "0")...UInt8(ascii: "9"):
        let digit = CGFloat(byte - UInt8(ascii: "0"))
        if scale == 0 {
          value = value * 10 + digit
        } else {
          value += digit / scale
          scale *= 10
        }
        reading = true
      case UInt8(ascii: "."):
        // ".5.5" is two numbers.
        if scale != 0 { endNumber() }
        scale = 10
        reading = true
      case UInt8(ascii: "-"):
        endNumber()
        negative = true
        reading = true
      case UInt8(ascii: "Z"):
        endNumber()
        commands.append(.close)
        current = start
      case UInt8(ascii: "A")...UInt8(ascii: "Y"):
        endNumber()
        command = byte
      default:
        endNumber()
      }
    }
    endNumber()
    return commands
  }
}
