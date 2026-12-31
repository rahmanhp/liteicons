import type { PlatformId } from "@/lib/platforms";

/** Copy of the icon pages: the devices of the preview, the texts in it and what each part is. */

export type PreviewPart = {
  /** The CSS selector that finds the part in the preview. */
  match: string;
  name: string;
  text: string;
};

export type PreviewDevice = {
  id: string;
  label: string;
  /** How wide the content is in px. Without it the content fills the preview. */
  width?: number;
};

export const DEVICES: Record<PlatformId, PreviewDevice[]> = {
  web: [
    { id: "desktop", label: "Desktop" },
    { id: "laptop", label: "Laptop", width: 640 },
    { id: "tablet", label: "Tablet", width: 544 },
    { id: "mobile", label: "Mobile", width: 375 },
  ],
  apple: [
    { id: "mac", label: "Mac", width: 680 },
    { id: "ipad", label: "iPad", width: 560 },
    { id: "iphone", label: "iPhone", width: 375 },
  ],
  android: [
    { id: "tablet", label: "Tablet", width: 640 },
    { id: "phone", label: "Phone", width: 375 },
  ],
  windows: [
    { id: "desktop", label: "Desktop", width: 680 },
    { id: "laptop", label: "Laptop", width: 600 },
    { id: "tablet", label: "Tablet", width: 480 },
  ],
  "react-native": [
    { id: "tablet", label: "Tablet", width: 640 },
    { id: "phone", label: "Phone", width: 375 },
  ],
};

const part = (id: string, name: string, text: string): PreviewPart => ({ match: `[data-part="${id}"]`, name, text });

/** The same example on every icon page: a small screen that uses the icon in four places. */
export const PARTS: PreviewPart[] = [
  part("button", "Icon button", "Stroke at 20px. It stands alone, so the button has a name for screen readers."),
  part("selected", "Selected item", "Solid at 20px. The same shape with more weight marks where you are."),
  part("empty", "Empty state", "Twotone at 40px. The second layer needs some room to read well."),
  part("label", "Beside a label", "Stroke at 16px, on the 4px grid. The label says what it does, so the icon stays hidden from screen readers."),
];

export const EXAMPLE = {
  title: "Your space",
  items: ["Overview", "Activity"],
  empty: { title: "Nothing here yet", text: "What you add shows up here." },
};
