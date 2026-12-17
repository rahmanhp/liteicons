# Lite Icons for React Native

1,253 icons in three styles — **Stroke**, **Solid** and **Twotone** — drawn on a 24px grid.
Browse, search and preview them at **[liteicons.vercel.app](https://liteicons.vercel.app)**.

```bash
npm install @liteds/icons-react-native
```

## Usage

Needs [`react-native-svg`](https://github.com/software-mansion/react-native-svg) (included in Expo).

```bash
npx expo install react-native-svg   # or: npm install react-native-svg
```

```jsx
import { HeartStrokeIcon, HeartSolidIcon } from "@liteds/icons-react-native";

export function Like({ liked }) {
  return liked ? <HeartSolidIcon color="#e11d48" title="Liked" /> : <HeartStrokeIcon size={28} />;
}
```

Each icon has three components: `XStrokeIcon`, `XSolidIcon` and `XTwotoneIcon`. Names come from the icon page
on the website, for example `/icons/arrow-right` → `ArrowRightStrokeIcon`. Every style is also its own entry, with names
that drop the style (`@liteds/icons-react-native/solid` exports `HeartIcon` as the Solid heart).

Only the icons you import end up in your bundle. Use a string color: `currentColor` has no text color to follow in React Native, so set `color` explicitly.

## Props

| Prop    | Default          | Notes                                                              |
| ------- | ---------------- | ------------------------------------------------------------------ |
| `size`  | `24`             | Width and height (number or CSS length).                            |
| `color` | `"currentColor"` | Follows the surrounding text color by default.                      |
| `title` | —                | Accessibility label for screen readers. Without it the icon is decorative.|
| …       |                  | Any `react-native-svg` `Svg` prop: `style`, `testID`, `onPress`, … |

Icons are drawn for 24px. They also read well at 16, 20, 32 and 48px; keep sizes on whole pixels.

## Metadata

`@liteds/icons-react-native/icons.json` lists every icon with its name, category, search tags and component names.

## License

Free for personal and commercial use under the **Lite Icons License** (see `LICENSE`):

- Credit is required, for example: `Icons by Lite Icons (Rahman HP), https://liteicons.vercel.app`
- The icons themselves may not be sold or redistributed for money, modified or not.

Full text: [liteicons.vercel.app/license](https://liteicons.vercel.app/license)
