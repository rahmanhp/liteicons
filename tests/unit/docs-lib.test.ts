import { describe, expect, it } from "vitest";
import { getHeadings, getMarkdown } from "@/lib/docs";

describe("docs pages as Markdown (Copy page)", () => {
  const md = getMarkdown("docs/size-and-color", "Size and color", "How big and which color.", "https://liteicons.vercel.app");

  it("starts with the title and lead, and keeps every section and code block", () => {
    expect(md.startsWith("# Size and color\n\nHow big and which color.\n\n## Size")).toBe(true);
    for (const { label } of getHeadings("docs/size-and-color")) expect(md).toContain(`## ${label}`);
    expect(md).toContain("```tsx\n<HeartStrokeIcon size={16} />");
    expect(md).toContain('<HeartTwotoneIcon color="#e11d48" secondaryColor="#fecdd3" />');
  });

  it("turns components into Markdown and site links into absolute ones", () => {
    const styles = getMarkdown("docs/styles", "Styles", undefined, "https://liteicons.vercel.app");
    expect(styles).toMatch(/^- \*\*Stroke\*\*: /m);
    expect(styles).not.toMatch(/<(CardGrid|DocCard|Callout)\b/);
    expect(md).toContain("](https://liteicons.vercel.app/icons/smiley)");
    const a11y = getMarkdown("docs/javascript", "JavaScript", undefined, "https://liteicons.vercel.app");
    expect(a11y).toMatch(/^> \*\*Decorative by default\*\*$/m);
    expect(a11y).not.toContain("</Callout>");
  });
});
