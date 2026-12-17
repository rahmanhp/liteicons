# Lite Icons

1,253 icons in three styles — **Stroke**, **Solid** and **Twotone** — drawn on a 24px grid, for plain JavaScript
and any framework. Browse them at **[liteicons.vercel.app](https://liteicons.vercel.app)**.

Using React? Install [`@liteds/icons-react`](https://www.npmjs.com/package/@liteds/icons-react) for ready-made components.

```bash
npm install @liteds/icons
```

## Usage

Every icon is exported as SVG data: `heartStrokeIcon`, `heartSolidIcon` and `heartTwotoneIcon`. Turn it into
markup with `toSvg`, or into a DOM element with `createSvgElement`.

```js
import { heartStrokeIcon, starSolidIcon, toSvg, createSvgElement } from "@liteds/icons";

// A string of SVG markup
button.innerHTML = toSvg(heartStrokeIcon, { size: 20, title: "Like" });

// A DOM element
document.body.append(createSvgElement(starSolidIcon, { color: "#f59e0b" }));
```

Names come from the icon page on the website: `/icons/arrow-right` → `arrowRightStrokeIcon`. Each style is also its own
entry, with names that drop the style:

```js
import { heartIcon } from "@liteds/icons/solid";
```

Only the icons you import end up in your bundle.

## Options

| Option      | Default          | Notes                                                              |
| ----------- | ---------------- | ------------------------------------------------------------------ |
| `size`      | `24`             | Width and height.                                                  |
| `color`     | `"currentColor"` | Follows the surrounding text color by default.                     |
| `title`     | —                | Accessible name. Without it the icon is decorative (`aria-hidden`). |
| `className` | —                | Added as the `class` attribute.                                    |

Solid icons with cut-outs use an SVG mask; `toSvg` gives every call its own mask ids, so the same icon can appear
many times on a page.

## Metadata

`@liteds/icons/icons.json` lists every icon with its name, category, search tags and export names.

## License

Free for personal and commercial use under the **Lite Icons License** (see `LICENSE`):

- Credit is required, for example: `Icons by Lite Icons (Rahman HP), https://liteicons.vercel.app`
- The icons themselves may not be sold or redistributed for money, modified or not.
