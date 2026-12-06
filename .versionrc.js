// Version bumps for `release` (commit-and-tag-version). Every published version moves together: the site
// (package.json, src/lib/site.ts incl. releaseDate) and the seven npm packages. CHANGELOG.md is written by hand.
const updater = require.resolve("./scripts/version-file.js");
const PACKAGES = ["lite-icons", "lite-icons-react", "lite-icons-vue", "lite-icons-react-native", "lite-icons-svelte", "lite-icons-astro", "lite-icons-angular"];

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
