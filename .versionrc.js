// Version bumps for `release` (commit-and-tag-version). Every published version moves together: the site
// (package.json, src/lib/site.ts incl. releaseDate) and the seven npm packages. CHANGELOG.md is written by hand.
const updater = require.resolve("./scripts/version-file.js");
const PACKAGES = ["icons", "icons-react", "icons-vue", "icons-react-native", "icons-svelte", "icons-astro", "icons-angular"];

module.exports = {
  skip: {
    changelog: true,
  },
  scripts: {
    prebump: "node scripts/prebump.js",
  },
  bumpFiles: [
    { filename: "package.json", type: "json" },
    { filename: "package-lock.json", type: "json" },
    ...PACKAGES.map((p) => ({ filename: `packages/${p}/package.json`, type: "json" })),
    { filename: "src/lib/site.ts", updater },
  ],
};
