import { describe, expect, it } from "vitest";
import { PACKAGE_MANAGERS, installCommand, isPackageManager } from "../../src/lib/package-managers";

describe("install commands", () => {
  it("uses each package manager's own add command", () => {
    expect(PACKAGE_MANAGERS.map((pm) => installCommand(pm, ["lite-icons-react"]))).toEqual([
      "npm install lite-icons-react",
      "yarn add lite-icons-react",
      "pnpm add lite-icons-react",
      "bun add lite-icons-react",
    ]);
  });

  it("installs peer dependencies in the same command", () => {
    expect(installCommand("bun", ["lite-icons-react-native", "react-native-svg"])).toBe(
      "bun add lite-icons-react-native react-native-svg",
    );
  });

  it("accepts only known package managers from storage", () => {
    expect(isPackageManager("pnpm")).toBe(true);
    expect(isPackageManager("deno")).toBe(false);
    expect(isPackageManager(null)).toBe(false);
  });
});
