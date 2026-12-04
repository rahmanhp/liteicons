# Release checklist — 0.1.0

- **0.0.2** (released Dec 4): see [history/RELEASE-0.0.2.md](history/RELEASE-0.0.2.md). The npm packages are
  at 0.0.2 in the repo but were **not published**.
- **0.1.0** (once npm Support unlocks the account): the npm packages launch.

While Lite Icons is in 0.0.x, pass the version explicitly (`node deploy.js preview 0.1.0` shows what `release` will
produce). Tick `[x]` when an item is done; write a note under an item when something needs changing. After each
release, copy its part of this file to `docs/history/RELEASE-<version>.md` and remove it here.

**Links**

- Production: https://liteicons.vercel.app · `dev` preview: https://liteicons-dev.vercel.app
- Figma (website and design system): https://www.figma.com/design/I4Uv7aIETn39AecpwywG3p
- Figma (Community file): https://www.figma.com/community/file/1709892085085750842/lite-icons
- Figma plugin: https://www.figma.com/community/plugin/1709631631139769940

---

## Status

On Dec 4, 2026: 0.0.2 is live on liteicons.vercel.app (`main` = `staging` = `dev` = `3b2ac81`). The npm account is
still suspended (the 0.0.1 publish run failed with 403 "Your account has been temporarily suspended"; npm only has
`lite-icons` and `lite-icons-react` at `0.0.0`); Rahman contacted npm Support (Account) on Dec 3. The GitHub
repository and the Vercel project are named `liteicons`.

## Not tied to a version

- [ ] Git tags `v0.0.0` (`a216c75`), `v0.0.1` (`f3e9c8c`) and `v0.0.2` (`3b2ac81`): created by Rahman (GitHub
      Releases or `git tag -a … && git push origin v0.0.0 v0.0.1 v0.0.2`); cloud sessions can't push tags
- [ ] Figma plugin approved (the site switches the plugin links on by itself within an hour)
- [ ] Figma "Lite Icons" file (`I4Uv7aIETn39AecpwywG3p`, page Application): website snapshots of 0.0.2 replaced in
      place (Desktop and Mobile sections, Light/Dark, same names and positions; shift rows down if a page got taller)
- [ ] SEO: indexing in Google Search Console (see [SEO.md](SEO.md))

---

## 0.1.0 — npm packages launch

### Before

- [ ] npm account unlocked by npm Support
- [ ] Deadlines (GitHub changelog, Jul 8, 2026: npm install-time security and GAT bypass2fa deprecation):
  - `NPM_TOKEN` is valid until about Dec 31, 2026, and 2FA-bypass tokens lose direct publishing around January
    2027. If the account is unlocked after that, the first publish is done by Rahman from his machine
    (`npm publish` with a 2FA code), then Trusted Publishing is set up
  - A new Trusted Publishing configuration must publish within **2 days**, or it expires and has to be recreated

### Scope

- [ ] `@upstash/redis` 1.41.1 (Dependabot PR #11, after Dec 8)

### Release

- [ ] `CHANGELOG.md` and the Docs changelog: the npm packages are available
- [ ] `node deploy.js preview 0.1.0`, then `release "chore: release 0.1.0" 0.1.0` and `deploy` on the same day
- [ ] CI green on `main`, Vercel production READY
- [ ] GitHub Actions → "Publish npm packages" on `main`: dry run, then publish (all seven at 0.1.0)
- [ ] Trusted Publishing on all seven packages: GitHub Actions, user `rahmanhp`, repository `liteicons`, workflow
      `publish-npm.yml`, no environment, **Allow npm publish** on (configurations made after Sep 3, 2026 default to
      stage-only); then Publishing access → "disallow tokens" and delete `NPM_TOKEN` (GitHub secret and npm token)
- [ ] Packages and Docs pages switch from "Coming soon" to live by themselves (within an hour)
- [ ] Figma snapshots updated in place; this part copied to `docs/history/RELEASE-0.1.0.md`

---

## Later (not planned for a version)

- [ ] TypeScript `^5` → 7 — **blocked for now**: TypeScript 7 (7.0.2) ships no classic JS API (only `unstable/*`),
      `typescript-eslint` 8.74 supports `typescript <6.1.0`, and Next's build type check needs the same API. Wait
      for `typescript-eslint` and Next to support 7; TypeScript 6.0.3 is possible in between
- [ ] Custom domain (e.g. `liteicons.com`): update `SITE.url` in `src/lib/site.ts` and add a Domain property in
      Search Console (see [SEO.md](SEO.md))
