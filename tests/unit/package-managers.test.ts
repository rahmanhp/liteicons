import { describe, expect, it } from "vitest";
import { PACKAGE_MANAGERS, installCommand } from "../../src/lib/package-managers";

describe("install commands", () => {
  it("uses each package manager's own add command", () => {
    expect(PACKAGE_MANAGERS.map((pm) => installCommand(pm, ["@liteds/icons-react"]))).toEqual([
      "npm install @liteds/icons-react",
      "yarn add @liteds/icons-react",
      "pnpm add @liteds/icons-react",
      "bun add @liteds/icons-react",
    ]);
  });

  it("installs peer dependencies in the same command", () => {
    expect(installCommand("bun", ["@liteds/icons-react-native", "react-native-svg"])).toBe(
      "bun add @liteds/icons-react-native react-native-svg",
    );
  });
});
