// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { AddToBundle } from "@/components/icons/add-to-bundle";
import { ColorField } from "@/components/icons/color-field";
import { en } from "@/content/en";
import { BUNDLE_STORAGE_KEY, bundle } from "@/lib/bundle";
import { renderWithToasts } from "./helpers";

const t = en.browser;
const d = en.detail;

function Controlled({ initial = "" }: { initial?: string }) {
  const [color, setColor] = useState(initial);
  return <ColorField value={color} onChange={setColor} />;
}

describe("ColorField", () => {
  it("shows Auto without a color and has no reset button", () => {
    render(<Controlled />);
    expect(screen.getByText(t.auto)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: t.resetColor })).not.toBeInTheDocument();
  });

  it("stores the picked color in lower case, shows it and resets to Auto", async () => {
    render(<Controlled />);
    fireEvent.change(screen.getByLabelText(t.color), { target: { value: "#E11D48" } });
    expect(screen.getByText("#e11d48")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: t.resetColor }));
    expect(screen.getByText(t.auto)).toBeInTheDocument();
  });

  it("hides its own reset button when a separate one sits beside it", () => {
    const onChange = vi.fn();
    render(<ColorField value="#000000" onChange={onChange} reset={false} autoLabel="Auto (currentColor)" />);
    expect(screen.queryByRole("button", { name: t.resetColor })).not.toBeInTheDocument();
  });
});

describe("AddToBundle", () => {
  it("adds, updates the color and removes, with a toast for each", async () => {
    const user = userEvent.setup();
    const { rerender } = renderWithToasts(<AddToBundle slug="heart" style="solid" color="" />);

    await user.click(screen.getByRole("button", { name: d.addToBundle }));
    expect(bundle.get()).toEqual([{ slug: "heart", style: "solid", color: "" }]);
    expect(JSON.parse(localStorage.getItem(BUNDLE_STORAGE_KEY) ?? "[]")).toHaveLength(1);
    expect(await screen.findByText(d.toastAdded)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: d.inBundle })).toHaveAttribute("aria-pressed", "true");

    rerender(<AddToBundle slug="heart" style="solid" color="#E11D48" />);
    await user.click(screen.getByRole("button", { name: d.updateInBundle }));
    expect(bundle.get()[0].color).toBe("#e11d48");
    expect(await screen.findByText(d.toastUpdated)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: d.inBundle }));
    expect(bundle.get()).toEqual([]);
    expect(await screen.findByText(d.toastRemoved)).toBeInTheDocument();
  });

  it("keeps each style of an icon as its own entry", async () => {
    const user = userEvent.setup();
    bundle.clear();
    renderWithToasts(
      <>
        <AddToBundle slug="heart" style="stroke" color="" />
        <AddToBundle slug="heart" style="twotone" color="" />
      </>,
    );
    for (const button of screen.getAllByRole("button", { name: d.addToBundle })) await user.click(button);
    expect(bundle.get().map((i) => i.style)).toEqual(["stroke", "twotone"]);
    bundle.clear();
  });
});
