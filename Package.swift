// swift-tools-version: 5.9
// Lite Icons for SwiftUI, UIKit and AppKit. Swift Package Manager reads this file from the root of the repository.
// The version is the release tag (vX.Y.Z). See native/apple/README.md.
import PackageDescription

let package = Package(
  name: "LiteDSIcons",
  platforms: [.iOS(.v16), .macOS(.v13), .tvOS(.v16), .watchOS(.v9), .visionOS(.v1)],
  products: [
    .library(name: "LiteDSIcons", targets: ["LiteDSIcons"]),
  ],
  targets: [
    .target(name: "LiteDSIcons", path: "native/apple/Sources/LiteDSIcons"),
    .testTarget(name: "LiteDSIconsTests", dependencies: ["LiteDSIcons"], path: "native/apple/Tests/LiteDSIconsTests"),
  ]
)
