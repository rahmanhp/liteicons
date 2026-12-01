import { describe, expect, it } from "vitest";
import { EDGE, placeTip } from "@/components/tooltip";

const vp = { width: 400, height: 800 };
const tip = { width: 100, height: 30 };
const at = (left: number, width = 36, top = 10) => ({ left, width, top, bottom: top + width });

describe("placeTip", () => {
  it("centers the tooltip on its anchor when there is room", () => {
    const a = at(150);
    const { left, above } = placeTip(a, tip, vp);
    expect(a.left + left + tip.width / 2).toBe(a.left + a.width / 2);
    expect(above).toBe(false);
  });

  it("slides inward near the right edge, keeping the edge gap", () => {
    const a = at(vp.width - 40);
    const { left } = placeTip(a, tip, vp);
    expect(a.left + left + tip.width).toBe(vp.width - EDGE);
  });

  it("slides inward near the left edge, keeping the edge gap", () => {
    const a = at(0);
    const { left } = placeTip(a, tip, vp);
    expect(a.left + left).toBe(EDGE);
  });

  it("goes above the anchor when there is no room below", () => {
    expect(placeTip(at(150, 36, vp.height - 50), tip, vp).above).toBe(true);
  });
});
