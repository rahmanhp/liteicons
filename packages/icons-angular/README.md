# Lite Icons for Angular

1,253 icons in three styles — **Stroke**, **Solid** and **Twotone** — drawn on a 24px grid.
Browse, search and preview them at **[liteicons.vercel.app](https://liteicons.vercel.app)**.

```bash
npm install @liteds/icons-angular
```

## Usage

A standalone `<lite-icon>` component plus the icon data. Import only the icons you use:

```ts
import { Component } from "@angular/core";
import { LiteIconComponent, heartIcon, heartSolidIcon } from "@liteds/icons-angular";

@Component({
  selector: "app-like",
  standalone: true,
  imports: [LiteIconComponent],
  template: `
    <button aria-label="Like"><lite-icon [icon]="heartIcon" /></button>
    <lite-icon [icon]="heartSolidIcon" [size]="20" color="#e11d48" title="Liked" />
  `,
})
export class LikeComponent {
  heartIcon = heartIcon;
  heartSolidIcon = heartSolidIcon;
}
```

Each icon has three data exports: `xIcon` (Stroke), `xSolidIcon` and `xTwotoneIcon`, the same names as the
[`@liteds/icons`](https://www.npmjs.com/package/@liteds/icons) package (`/icons/arrow-right` → `arrowRightIcon`). Every
style is also its own entry with the same names (`@liteds/icons-angular/solid` exports `heartIcon` as the Solid heart).

Needs Angular 16 or later. The component is published partially compiled, so the Angular CLI links it for your
version. It renders on the server (Angular SSR) too.

## Inputs

| Input   | Default          | Notes                                                              |
| ------- | ---------------- | ------------------------------------------------------------------ |
| `icon`  | required         | Icon data, e.g. `heartIcon`.                                        |
| `size`  | `24`             | Width and height (number or CSS length).                            |
| `color` | `"currentColor"` | Follows the surrounding text color by default.                      |
| `title` | —                | Accessible name. Without it the icon is decorative (`aria-hidden`). |

Icons are drawn for 24px. They also read well at 16, 20, 32 and 48px; keep sizes on whole pixels.

## Metadata

`@liteds/icons-angular/icons.json` lists every icon with its name, category, search tags and export names.

## License

Free for personal and commercial use under the **Lite Icons License** (see `LICENSE`):

- Credit is required, for example: `Icons by Lite Icons (Rahman HP), https://liteicons.vercel.app`
- The icons themselves may not be sold or redistributed for money, modified or not.

Full text: [liteicons.vercel.app/license](https://liteicons.vercel.app/license)
