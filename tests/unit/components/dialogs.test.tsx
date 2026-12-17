// @vitest-environment jsdom
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BundleDialog } from "@/components/icons/bundle-dialog";
import { IconPanel } from "@/components/icons/icon-panel";
import { en } from "@/content/en";
import { bundle } from "@/lib/bundle";
import { ICON_BY_SLUG } from "@/lib/icons";
import { iconBody, renderWithToasts } from "./helpers";

const b = en.bundle;
const d = en.detail;

describe("BundleDialog", () => {
  beforeEach(() => bundle.clear());

  it("shows the empty state with a way to browse icons", async () => {
    renderWithToasts(<BundleDialog />);
    await userEvent.click(screen.getByRole("button", { name: en.browser.bundleCount(0) }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(b.emptyTitle)).toBeInTheDocument();
    expect(within(dialog).getByRole("link", { name: b.browse })).toHaveAttribute("href", "/icons");
  });

  it("lists the icons, removes one and clears the rest only after confirming", async () => {
    const user = userEvent.setup();
    bundle.add({ slug: "heart", style: "solid", color: "#e11d48" });
    bundle.add({ slug: "star", style: "stroke", color: "" });
    bundle.add({ slug: "bell", style: "twotone", color: "" });
    renderWithToasts(<BundleDialog />);
    await user.click(screen.getByRole("button", { name: en.browser.bundleCount(3) }));
    const list = await screen.findByRole("list", { name: b.list });
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);

    await user.click(screen.getByRole("button", { name: b.remove("Star (Stroke)") }));
    expect(bundle.get()).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: b.clear }));
    expect(bundle.get()).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: b.confirmClear(2) }));
    expect(bundle.get()).toHaveLength(0);
    expect(await screen.findByText(b.emptyTitle)).toBeInTheDocument();
  });
});

describe("IconPanel", () => {
  const heart = ICON_BY_SLUG.get("heart")!;

  it("opens as a sheet on small screens with the icon's name, style and code", async () => {
    const onStyleChange = vi.fn();
    renderWithToasts(
      <IconPanel icon={heart} style="stroke" size={24} color="" body={iconBody("heart")} onStyleChange={onStyleChange} onClose={() => {}} />,
    );
    const sheet = await screen.findByRole("dialog", { name: heart.name });
    expect(within(sheet).getByText(/import \{ HeartStrokeIcon \} from "@liteds\/icons-react";/)).toBeInTheDocument();

    await userEvent.click(within(sheet).getByRole("radio", { name: "Solid" }));
    expect(onStyleChange).toHaveBeenCalledWith("solid");
  });

  it("copies the SVG in the picked size and color", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText");
    renderWithToasts(
      <IconPanel icon={heart} style="stroke" size={32} color="#e11d48" body={iconBody("heart")} onStyleChange={() => {}} onClose={() => {}} />,
    );
    await user.click(await screen.findByRole("button", { name: d.copySvg }));
    const svg = writeText.mock.calls[0][0];
    expect(svg).toContain('width="32"');
    expect(svg).toContain('fill="#e11d48"');
    expect(await screen.findByText(d.toastCopied(d.svg))).toBeInTheDocument();
  });

  it("closes from the sheet's close button", async () => {
    const onClose = vi.fn();
    renderWithToasts(
      <IconPanel icon={heart} style="stroke" size={24} color="" body={iconBody("heart")} onStyleChange={() => {}} onClose={onClose} />,
    );
    await userEvent.click(await screen.findByRole("button", { name: d.close }));
    expect(onClose).toHaveBeenCalled();
  });
});
