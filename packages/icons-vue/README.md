# Lite Icons for Vue 3

1,253 icons in three styles — **Stroke**, **Solid** and **Twotone** — drawn on a 24px grid.
Browse, search and preview them at **[liteicons.vercel.app](https://liteicons.vercel.app)**.

```bash
npm install @liteds/icons-vue
```

## Usage

```vue
<script setup>
import { HeartStrokeIcon, HeartSolidIcon, StarTwotoneIcon } from "@liteds/icons-vue";
</script>

<template>
  <button aria-label="Like"><HeartStrokeIcon /></button>
  <HeartSolidIcon :size="20" color="#e11d48" title="Liked" class="shrink-0" />
</template>
```

Each icon has three components: `XStrokeIcon`, `XSolidIcon` and `XTwotoneIcon`. Names come from the icon page
on the website, for example `/icons/arrow-right` → `ArrowRightStrokeIcon`. Every style is also its own entry, with names
that drop the style (`@liteds/icons-vue/solid` exports `HeartIcon` as the Solid heart).

Only the icons you import end up in your bundle. Works with server rendering (Nuxt) and hydration.

## Props

| Prop    | Default          | Notes                                                              |
| ------- | ---------------- | ------------------------------------------------------------------ |
| `size`  | `24`             | Width and height (number or CSS length).                            |
| `color` | `"currentColor"` | Follows the surrounding text color by default.                      |
| `title` | —                | Accessible name. Without it the icon is decorative (`aria-hidden`). |
| …       |                  | Any other attribute or listener (`class`, `style`, `@click`) goes to the `<svg>`. |

Icons are drawn for 24px. They also read well at 16, 20, 32 and 48px; keep sizes on whole pixels.

## Metadata

`@liteds/icons-vue/icons.json` lists every icon with its name, category, search tags and component names.

## License

Free for personal and commercial use under the **Lite Icons License** (see `LICENSE`):

- Credit is required, for example: `Icons by Lite Icons (Rahman HP), https://liteicons.vercel.app`
- The icons themselves may not be sold or redistributed for money, modified or not.

Full text: [liteicons.vercel.app/license](https://liteicons.vercel.app/license)
