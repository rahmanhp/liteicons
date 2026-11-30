# Development

Lite Icons is a closed-source project with a single author, Rahman HP. The repository is private and
every change comes from the author; outside contributions are not accepted. The icons themselves are free
to use, with credit, under the Lite Icons License (see [LICENSE](LICENSE)); the website source code is not
licensed for reuse.

## Branches

```
dev ──▶ staging ──▶ main
```

| Branch    | Purpose                | Deploys to |
| --------- | ---------------------- | ---------- |
| `dev`     | Integration            | https://liteicons-dev.vercel.app (preview) |
| `staging` | Release candidate      | https://liteicons-staging.vercel.app (preview) |
| `main`    | Production             | https://liteicons.vercel.app |

Each finished task is committed and pushed to `dev`. Once a whole batch of tasks is done and checked on the
`dev` preview, `dev` is pushed to `staging` as the release candidate; `staging` is not updated after every
task. CI must pass on `staging` before it is promoted to `main`.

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

## Before pushing

```bash
npm run lint && npm run typecheck && npm test
npm run build && npm run test:e2e
```

Write commit messages in the imperative ("Add icon page metadata"), one change per commit.
