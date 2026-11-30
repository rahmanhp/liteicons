# Contributing

## Branches

```
feature/* ──PR──▶ dev ──PR──▶ staging ──PR──▶ main
```

| Branch    | Purpose                | Deploys to |
| --------- | ---------------------- | ---------- |
| `dev`     | Integration            | https://liteicons-dev.vercel.app (preview) |
| `staging` | Release candidate      | Vercel preview |
| `main`    | Production             | https://liteicons.vercel.app |

Open pull requests against `dev`. CI must pass before merging. Promote `dev` → `staging` → `main` with
pull requests, not direct pushes.

## Setup

```bash
nvm use        # Node 22
npm install
npm run dev    # http://localhost:3000
```

## Adding or changing icons

Icons are designed in Figma (Rahman HP › ⤷ Lite Icons) and exported into `icons/`:

1. Export the `All Categories` frame as SVG with layer names included.
2. If icons were added or moved, update `scripts/figma-offsets.txt` (one line per component set).
3. Run `npm run icons:extract -- <export.svg> scripts/figma-offsets.txt`.
4. Run `npm test` and review the diff in `icons/`.
5. If names or search tags changed in the Figma *Icon List*, update `icons/tags.json` (class name → tags;
   the icon's own name is left out). `npm test` checks every icon has tags.

Rules for icon artwork: 24×24 frame, outlined shapes, primary color `#0E0E0E`, Twotone secondary
`#D1D1D1`, and white only for cut-outs.

## Before opening a pull request

```bash
npm run lint && npm run typecheck && npm test
npm run build && npm run test:e2e
```

Write commit messages in the imperative ("Add icon page metadata"), and keep each pull request to one
change.
