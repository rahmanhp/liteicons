# Lite Icons for Swift

1,253 icons in three styles — **Stroke**, **Solid** and **Twotone** — for SwiftUI, UIKit and AppKit.
Browse, search and preview them at **[liteicons.vercel.app](https://liteicons.vercel.app)**.

Swift Package Manager reads this repository, so `Package.swift` is at its root. In Xcode: File → Add Package
Dependencies → `https://github.com/rahmanhp/liteicons`. Needs iOS 16, macOS 13, tvOS 16, watchOS 9 or visionOS 1.

```swift
import LiteDSIcons

LiteIconView(.heart)
LiteIconView(.heart, style: .solid, size: 20, color: .red, title: "Like")
Image(LiteIcon.heart, style: .solid) // tab bars, labels and menus
```

Full guide: [liteicons.vercel.app/docs/swift](https://liteicons.vercel.app/docs/swift).

## License

Free for personal and commercial use under the **Lite Icons License** (see `LICENSE`):

- Credit is required, for example: `Icons by Lite Icons (Rahman HP), https://liteicons.vercel.app`
- The icons themselves may not be sold or redistributed for money, modified or not.
