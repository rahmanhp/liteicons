# Release checklist — 0.0.0 (re-release)

> Archived. 0.0.0, 0.0.1 and 0.0.2 are released; boxes left open here were not ticked at the time.

The site is revamped on Lite and the version is reset to **0.0.0** (see "Reset version" in
[DEVELOPMENT.md](../../DEVELOPMENT.md#reset-version)). Earlier notes: [history/RELEASE-0.0.2.md](RELEASE-0.0.2.md).

Tick `[x]` when an item is done; write a note under an item when something needs changing. After the release,
copy its part of this file to `docs/history/RELEASE-0.0.0.md` and remove it here. Tags come from the "Tag
releases" workflow after `deploy`, never by hand.

**Links**

- Production: https://liteicons.vercel.app · `dev` preview: https://liteicons-dev.vercel.app
- Figma (website and design system): https://www.figma.com/design/I4Uv7aIETn39AecpwywG3p
- Figma (Community file): https://www.figma.com/community/file/1709892085085750842/lite-icons
- Figma plugin: https://www.figma.com/community/plugin/1709631631139769940

---

## Status

On Dec 16, 2026: the revamp (R1–R6) is on `dev` for Rahman's review at https://liteicons-dev.vercel.app. The
`@liteds/icons*` packages are on npm as prereleases (`0.0.0-next.N`, dist-tag `next`), with Trusted Publishing and
"disallow tokens that bypass 2FA" on all seven.

## Not tied to a version

- [ ] Figma plugin approved (then set `figmaPluginLive` and switch the "Coming soon" card on Packages)
- [x] SEO: indexing in Google Search Console (see [SEO.md](../SEO.md)), done Dec 1
- [ ] To decide: a "Copy page" button (the page as Markdown) and `secondaryColor` for Twotone (all seven packages)

---

## 0.0.0 — revamp on Lite

### Before

- [ ] Rahman reviewed `dev` (1440, 1024, 768, 375; Light and Dark) and said to release
- [ ] `CHANGELOG.md` and `src/content/pages/changelog.mdx` agree on the 0.0.0 entry
- [ ] Home hero glow: final fix just before the release, as the design may change (Rahman, Dec 17). Today it fades
  out above the stats so their labels keep 4.5:1 contrast (axe); Figma `Hero glow` frames match.
- [ ] `SITE.releaseDate` in `src/lib/site.ts` is the release day

### Release

- [ ] Empty `chore(release): 0.0.0` commit on `dev`, pushed after the last change to `.github/workflows/`
- [ ] `npm run checkpoint`; CI on `staging` green (full e2e suite; fix errors on `dev`), then Rahman reviews `staging`
- [ ] After his OK: `npm run deploy` (`staging` → `main`); Vercel production READY
- [ ] "Tag releases" run with `retag` 0.0.0 (`gh api -X POST repos/rahmanhp/liteicons/actions/workflows/tag.yml/dispatches -f ref=main -f "inputs[retag]=0.0.0"`);
      `v0.0.0` points at the new release commit (`git ls-remote --tags origin`)
- [ ] The IndexNow run started by the production deployment is green
- [ ] "Publish npm packages": the seven packages at `0.0.0` on the `latest` dist-tag; `_npmUser` shows the
      Trusted Publishing (GitHub Actions) publisher
- [ ] The CDN SVGs answer at `https://cdn.jsdelivr.net/npm/@liteds/icons@0.0.0/stroke/heart.svg`
- [ ] This part copied to `docs/history/RELEASE-0.0.0.md`

---

## Later (not planned for a version)

- [ ] Before releasing **1.0.0**: snapshot production (the last 0.x) in the Figma "Lite Icons" file
      (`I4Uv7aIETn39AecpwywG3p`, page Application: Desktop and Mobile sections, Light/Dark). Same before each
      next major (the last 1.x before 2.0.0, and so on)

- [ ] TypeScript `^5` → 7 — **blocked for now**: TypeScript 7 (7.0.2) ships no classic JS API (only `unstable/*`),
      `typescript-eslint` 8.74 supports `typescript <6.1.0`, and Next's build type check needs the same API. Wait
      for `typescript-eslint` and Next to support 7; TypeScript 6.0.3 is possible in between
