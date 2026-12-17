# Lite Icons for React

1,253 icons in three styles — **Stroke**, **Solid** and **Twotone** — drawn on a 24px grid.
Browse, search and preview them at **[liteicons.vercel.app](https://liteicons.vercel.app)**.

```bash
npm install @liteds/icons-react
```

## Usage

```jsx
import { HeartStrokeIcon, HeartSolidIcon, HeartTwotoneIcon } from "@liteds/icons-react";

export function LikeButton() {
  return (
    <button aria-label="Like">
      <HeartStrokeIcon />
    </button>
  );
}
```

Each icon has three components: `XStrokeIcon`, `XSolidIcon` and `XTwotoneIcon`. Names come from the icon page
on the website, for example `/icons/arrow-right` → `ArrowRightStrokeIcon`.

Prefer one style per import path? Every style is also its own entry, with names that drop the style:

```jsx
import { HeartIcon } from "@liteds/icons-react/solid";
```

Only the icons you import end up in your bundle.

## Props

| Prop    | Default          | Notes                                                              |
| ------- | ---------------- | ------------------------------------------------------------------ |
| `size`  | `24`             | Width and height (number or CSS length).                            |
| `color` | `"currentColor"` | Follows the surrounding text color by default.                      |
| `title` | —                | Accessible name. Without it the icon is decorative (`aria-hidden`). |
| …       |                  | Any SVG attribute: `className`, `style`, `onClick`, `ref`, …        |

```jsx
<StarSolidIcon size={20} color="#f59e0b" title="Favorite" className="shrink-0" />
```

Icons are drawn for 24px. They also read well at 16, 20, 32 and 48px; keep sizes on whole pixels.

## Metadata

`@liteds/icons-react/icons.json` lists every icon with its name, category, search tags and component names, handy for
building your own picker.

## License

Free for personal and commercial use under the **Lite Icons License** (see `LICENSE`):

- Credit is required, for example: `Icons by Lite Icons (Rahman HP), https://liteicons.vercel.app`
- The icons themselves may not be sold or redistributed for money, modified or not.

Requires React 18 or newer. Not using React? See [`@liteds/icons`](https://www.npmjs.com/package/@liteds/icons) for plain
JavaScript and any framework.
