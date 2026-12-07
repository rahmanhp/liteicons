/** Package managers offered on every install command (Packages and Docs). npm comes first and is the default. */
export const PACKAGE_MANAGERS = ["npm", "yarn", "pnpm", "bun"] as const;
export type PackageManager = (typeof PACKAGE_MANAGERS)[number];

export const DEFAULT_PACKAGE_MANAGER: PackageManager = "npm";

/** The visitor's pick, shared by every install command on every page (this browser only). */
export const PACKAGE_MANAGER_STORAGE_KEY = "lite-icons-package-manager";

const ADD: Record<PackageManager, string> = { npm: "npm install", yarn: "yarn add", pnpm: "pnpm add", bun: "bun add" };

export function isPackageManager(value: unknown): value is PackageManager {
  return typeof value === "string" && (PACKAGE_MANAGERS as readonly string[]).includes(value);
}

/** `installCommand("pnpm", ["lite-icons-react-native", "react-native-svg"])` → "pnpm add lite-icons-react-native react-native-svg". */
export function installCommand(pm: PackageManager, packages: readonly string[]) {
  return `${ADD[pm]} ${packages.join(" ")}`;
}
