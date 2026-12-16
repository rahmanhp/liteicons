/** Package managers offered on every install command (Packages and Docs). npm comes first and is the default. */
export const PACKAGE_MANAGERS = ["npm", "yarn", "pnpm", "bun"] as const;
export type PackageManager = (typeof PACKAGE_MANAGERS)[number];

export const DEFAULT_PACKAGE_MANAGER: PackageManager = "npm";

const ADD: Record<PackageManager, string> = { npm: "npm install", yarn: "yarn add", pnpm: "pnpm add", bun: "bun add" };

/** `installCommand("pnpm", ["@liteds/icons-react-native", "react-native-svg"])` → "pnpm add @liteds/icons-react-native react-native-svg". */
export function installCommand(pm: PackageManager, packages: readonly string[]) {
  return `${ADD[pm]} ${packages.join(" ")}`;
}
