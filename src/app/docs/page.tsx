import type { Metadata } from "next";
import Link from "next/link";
import { InstallCommand } from "@/components/install-command";
import { ProsePage } from "@/components/prose-page";
import { isFigmaPluginLive, npmVersion } from "@/lib/availability";
import { CATEGORIES, ICONS } from "@/lib/icons";
import { formatReleaseDate } from "@/lib/release";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Documentation",
  description:
    "How to use Lite Icons: copy SVG or React components, set size and color, keep icons accessible, and use keyboard shortcuts and shareable URLs.",
  alternates: { canonical: "/docs" },
};

const TOC = [
  { id: "getting-started", label: "Getting started" },
  { id: "bundle", label: "Bundle" },
  { id: "styles", label: "Styles" },
  { id: "svg", label: "Using SVG" },
  { id: "javascript", label: "Using JavaScript" },
  { id: "react", label: "Using React" },
  { id: "frameworks", label: "Other frameworks" },
  { id: "size-color", label: "Size & color" },
  { id: "accessibility", label: "Accessibility" },
  { id: "shortcuts", label: "Shortcuts & URLs" },
  { id: "categories", label: "Categories" },
  { id: "faq", label: "FAQ" },
  { id: "changelog", label: "Changelog" },
];

const FRAMEWORKS = [
  { name: "Vue 3", pkg: "@liteds/icons-vue", install: ["@liteds/icons-vue"], code: `<script setup>
import { HeartIcon, StarSolidIcon } from "@liteds/icons-vue";
</script>

<HeartIcon :size="20" class="text-red-600" />
<StarSolidIcon title="Favorite" color="#f59e0b" />` },
  { name: "Svelte", pkg: "@liteds/icons-svelte", install: ["@liteds/icons-svelte"], code: `<script>
  import { HeartIcon } from "@liteds/icons-svelte";
</script>

<HeartIcon size={20} class="text-red-600" />` },
  { name: "Astro", pkg: "@liteds/icons-astro", install: ["@liteds/icons-astro"], code: `---
import { HeartIcon } from "@liteds/icons-astro";
---
<HeartIcon size={20} class="text-red-600" />` },
  { name: "React Native", pkg: "@liteds/icons-react-native", install: ["@liteds/icons-react-native", "react-native-svg"], code: `import { HeartIcon } from "@liteds/icons-react-native";

<HeartIcon size={24} color="#e11d48" title="Like" />` },
  { name: "Angular", pkg: "@liteds/icons-angular", install: ["@liteds/icons-angular"], code: `import { LiteIconComponent, heartIcon } from "@liteds/icons-angular";
// add LiteIconComponent to your component's imports, then:
<lite-icon [icon]="heartIcon" [size]="20" title="Like" />` },
];

// Checked hourly: the plugin links switch on once the plugin has passed Figma's review, and the framework
// install examples once the packages are on npm.
export const revalidate = 3600; // same as REVALIDATE_SECONDS (Next.js needs a literal here)

export default async function DocsPage() {
  const [pluginLive, versions] = await Promise.all([isFigmaPluginLive(), Promise.all(FRAMEWORKS.map((f) => npmVersion(f.pkg)))]);
  // Framework packages show their install example only once they're on npm.
  const frameworks = FRAMEWORKS.map((f, i) => ({ ...f, live: versions[i] !== null }));
  return (
    <ProsePage
      eyebrow="Documentation"
      title="Using Lite Icons"
      intro={
        <p>
          {ICONS.length.toLocaleString("en-US")} icons in three styles, drawn on a 24px grid. No install needed: copy
          an icon from the site and paste it into your project.
        </p>
      }
      toc={TOC}
    >
      <h2 id="getting-started">Getting started</h2>
      <ol>
        <li>
          Open <Link href="/">the icon browser</Link> and search by name or pick a category.
        </li>
        <li>Choose a style (Stroke, Solid or Twotone), a size and, if you need one, a fixed color.</li>
        <li>Select an icon, then copy it as SVG or as a React component, or download SVG or a 512px PNG.</li>
      </ol>
      <p>
        Every icon also has its own page, for example <Link href="/icons/heart">/icons/heart</Link>, with all three
        styles and the code ready to copy.
      </p>

      <h2 id="bundle">Bundle</h2>
      <p>
        Need a handful of icons, each in its own style and color? Collect them in a bundle and download them together.
      </p>
      <ol>
        <li>Open an icon, pick its style and color, and select <strong>Add to bundle</strong>.</li>
        <li>Repeat for every icon you need. The same icon can be added once per style.</li>
        <li>
          Open <strong>Bundle</strong> in the header to review the list, change a color, or remove icons, then select{" "}
          <strong>Download ZIP</strong>.
        </li>
      </ol>
      <p>
        <code>lite-icons-bundle.zip</code> holds an SVG and a 512px PNG of every icon, in the colors you picked, plus a
        README and the license. Icons left on automatic color use <code>currentColor</code> in the SVG. The bundle is
        kept in this browser only, up to 300 icons. To get every icon at once, use <strong>Download all</strong>.
      </p>

      <h2 id="styles">Styles</h2>
      <table>
        <thead>
          <tr>
            <th>Style</th>
            <th>Use it for</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Stroke</td>
            <td>Default UI icons: navigation, toolbars, lists. Light and neutral.</td>
          </tr>
          <tr>
            <td>Solid</td>
            <td>Selected or active states, small sizes, and places that need more weight.</td>
          </tr>
          <tr>
            <td>Twotone</td>
            <td>Illustrative spots such as empty states and feature lists. The secondary layer is 20% opacity.</td>
          </tr>
        </tbody>
      </table>
      <p>All three styles share the same keylines, so you can switch style for a state change without the icon shifting.</p>

      <h2 id="svg">Using SVG</h2>
      <p>Copied SVG looks like this:</p>
      <pre>
        <code>{`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
     viewBox="0 0 24 24" fill="currentColor">
  <path d="…"/>
</svg>`}</code>
      </pre>
      <p>
        Paste it inline in HTML, or save it as a file and reference it with <code>&lt;img src=&quot;heart.svg&quot;&gt;</code>.
        Inline SVG inherits the text color; an <code>&lt;img&gt;</code> does not, so use inline SVG when the icon needs to
        follow your theme.
      </p>
      <p>
        Direct file links also work: <code>{`${SITE.url}/svg/stroke/heart.svg`}</code> (replace the style and the
        slug).
      </p>

      <h2 id="javascript">Using JavaScript</h2>
      <p>
        For plain JavaScript or any framework, install <a href="https://www.npmjs.com/package/@liteds/icons">@liteds/icons</a>.
        Every icon is SVG data (<code>heartIcon</code>, <code>heartSolidIcon</code>, <code>heartTwotoneIcon</code>) that{" "}
        <code>toSvg</code> turns into markup and <code>createSvgElement</code> into a DOM element.
      </p>
      <InstallCommand packages={["@liteds/icons"]} />
      <pre>
        <code>{`import { heartIcon, toSvg, createSvgElement } from "@liteds/icons";

button.innerHTML = toSvg(heartIcon, { size: 20, title: "Like" });
document.body.append(createSvgElement(heartIcon, { color: "#e11d48" }));`}</code>
      </pre>

      <h2 id="react">Using React</h2>
      <p>
        Install <a href="https://www.npmjs.com/package/@liteds/icons-react">@liteds/icons-react</a>. Each icon comes in three
        components: <code>HeartIcon</code> (Stroke), <code>HeartSolidIcon</code> and <code>HeartTwotoneIcon</code>.
      </p>
      <InstallCommand packages={["@liteds/icons-react"]} />
      <pre>
        <code>{`import { HeartIcon, StarSolidIcon } from "@liteds/icons-react";

<button aria-label="Like">
  <HeartIcon size={20} className="text-red-600" />
</button>
<StarSolidIcon title="Favorite" color="#f59e0b" />`}</code>
      </pre>
      <p>
        Props: <code>size</code> (default 24), <code>color</code> (default <code>currentColor</code>), <code>title</code>{" "}
        (makes the icon an accessible image), plus any SVG attribute. Only the icons you import end up in your bundle.
        One style per import path also works: <code>import {"{ HeartIcon }"} from &quot;@liteds/icons-react/solid&quot;</code>.
      </p>
      <p>
        Prefer no dependency? <strong>Copy JSX</strong> gives you a self-contained component. Paste it into a file,
        export it, and use it like any other component:
      </p>
      <pre>
        <code>{`import { HeartIcon } from "./icons/heart";

<button aria-label="Like">
  <HeartIcon width={20} height={20} className="text-red-600" />
</button>`}</code>
      </pre>
      <p>
        The component spreads extra props onto the <code>&lt;svg&gt;</code>, so <code>className</code>,{" "}
        <code>style</code>, <code>aria-*</code> and event handlers all work.
      </p>

      <h2 id="frameworks">Other frameworks</h2>
      <p>
        The same icons, names and props (<code>size</code>, <code>color</code>, <code>title</code>) come as packages for
        Vue, Svelte, Astro, React Native and Angular. Each also has per-style entries, for example{" "}
        <code>@liteds/icons-vue/solid</code>.
      </p>
      {frameworks.map((f) => (
        <div key={f.pkg}>
          <h3>{f.name}</h3>
          {f.live ? (
            <>
              <InstallCommand packages={f.install} />
              <pre>
                <code>{f.code}</code>
              </pre>
            </>
          ) : (
            <p>
              <code>{f.pkg}</code> is coming soon on npm.
            </p>
          )}
        </div>
      ))}

      <h2 id="size-color">Size & color</h2>
      <ul>
        <li>
          Icons are drawn at <strong>24px</strong>. They also read well at 16, 20, 32 and 48px. Keep sizes on whole pixels
          to stay sharp.
        </li>
        <li>
          Color comes from <code>currentColor</code>. Set <code>color</code> on the icon or a parent. If you pick a
          color in the browser, it is written into the copied code instead.
        </li>
        <li>
          Some Solid icons use an SVG mask for cut-outs (for example the eyes in <Link href="/icons/smiley">Smiley</Link>
          ). They work on any background color.
        </li>
      </ul>

      <h2 id="accessibility">Accessibility</h2>
      <ul>
        <li>
          <strong>Decorative icons</strong> next to visible text: add <code>aria-hidden=&quot;true&quot;</code> so screen
          readers skip them.
        </li>
        <li>
          <strong>Icon-only buttons</strong>: give the button an accessible name, such as{" "}
          <code>aria-label=&quot;Delete file&quot;</code>, and keep a visible tooltip.
        </li>
        <li>
          <strong>Standalone meaningful icons</strong>: add <code>role=&quot;img&quot;</code> and a{" "}
          <code>&lt;title&gt;</code> inside the SVG.
        </li>
        <li>Keep at least 3:1 contrast between the icon and its background, and a 24×24px minimum touch target.</li>
      </ul>

      <h2 id="shortcuts">Shortcuts & URLs</h2>
      <table>
        <thead>
          <tr>
            <th>Key</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <kbd>/</kbd> or <kbd>⌘</kbd> <kbd>K</kbd>
            </td>
            <td>Focus search</td>
          </tr>
          <tr>
            <td>
              <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd>
            </td>
            <td>Move between icons</td>
          </tr>
          <tr>
            <td>
              <kbd>Enter</kbd>
            </td>
            <td>Open the selected icon</td>
          </tr>
          <tr>
            <td>
              <kbd>Esc</kbd>
            </td>
            <td>Close the detail panel</td>
          </tr>
        </tbody>
      </table>
      <p>
        The browser keeps its state in the URL, so you can share a view:{" "}
        <code>/?q=arrow&amp;style=solid&amp;size=32&amp;icon=arrow-right</code>. Supported parameters are{" "}
        <code>q</code>, <code>style</code>, <code>size</code>, <code>color</code>, <code>category</code> and{" "}
        <code>icon</code>.
      </p>

      <h2 id="categories">Categories</h2>
      <p>
        {CATEGORIES.map((c, i) => (
          <span key={c.name}>
            <Link href={`/?category=${encodeURIComponent(c.name)}`}>{c.name}</Link> ({c.count})
            {i < CATEGORIES.length - 1 ? ", " : "."}
          </span>
        ))}
      </p>

      <h2 id="faq">FAQ</h2>
      <h3>Can I use Lite Icons in commercial projects?</h3>
      <p>
        Yes. Under the <Link href="/license">Lite Icons License</Link> you can use, modify and share the icons in
        personal and commercial projects. Credit is required, and the icons themselves may not be resold.
      </p>
      <h3>Is there a Figma library?</h3>
      <p>
        Yes. The{" "}
        <a href={SITE.figmaFileUrl} target="_blank" rel="noopener noreferrer">
          Lite Icons file on Figma Community
        </a>{" "}
        has every icon as a component with a Style variant (Stroke, Solid, Twotone). Duplicate it, then find icons in
        the Assets panel.{" "}
        {pluginLive ? (
          <>
            To search and insert icons while you design, use the{" "}
            <a href={SITE.figmaPluginUrl} target="_blank" rel="noopener noreferrer">
              Figma plugin
            </a>
            .
          </>
        ) : (
          <>A Figma plugin to search and insert icons while you design is coming soon: it’s in review at Figma.</>
        )}
      </p>
      <h3>Can I request an icon?</h3>
      <p>Icon requests aren’t open yet. New icons are added in batches and listed in the changelog below.</p>

      <h2 id="changelog">Changelog</h2>
      <h3>
        {SITE.version} — {formatReleaseDate(SITE.releaseDate)}
      </h3>
      <p>Easier reading on small screens, and up-to-date tools under the hood.</p>
      <ul>
        <li>
          The Docs “On this page” list marks the section you’re reading. On small screens it sits at the bottom of the
          screen and opens from there.
        </li>
        <li>The menu on small screens covers the screen and keeps the page in place while it’s open.</li>
        <li>“Explore icons” always jumps to the icons, even while the page is still loading.</li>
        <li>Next.js 16 and Vitest 5, which close known security issues in the build and test tools.</li>
      </ul>
      <h3>0.0.1 — {formatReleaseDate("2026-12-03")}</h3>
      <p>The Figma plugin and Figma file, and packages for more frameworks.</p>
      <ul>
        <li>
          Figma plugin: search the icons in Figma and FigJam and click or drag to insert.{" "}
          {pluginLive ? (
            <>
              <a href={SITE.figmaPluginUrl} target="_blank" rel="noopener noreferrer">
                Get it on Figma Community
              </a>
              .
            </>
          ) : (
            "Coming soon: it’s in review at Figma."
          )}
        </li>
        <li>
          Figma file: every icon as a component with a Style variant.{" "}
          <a href={SITE.figmaFileUrl} target="_blank" rel="noopener noreferrer">
            Duplicate it on Figma Community
          </a>
          .
        </li>
        <li>
          New npm packages: <code>@liteds/icons-vue</code>, <code>@liteds/icons-svelte</code>, <code>@liteds/icons-astro</code>,{" "}
          <code>@liteds/icons-react-native</code> and <code>@liteds/icons-angular</code>
          {frameworks.every((f) => f.live) ? "." : " (coming soon on npm)."}
        </li>
        <li>Tooltips stay on screen near the edges, and code blocks wrap instead of scrolling sideways.</li>
        <li>The share image uses Inter, and the Support link has a shorter label.</li>
      </ul>
      <h3>0.0.0 — {formatReleaseDate("2026-12-01")}</h3>
      <p>First full release. Next, 0.0.1 brings the Figma plugin.</p>
      <ul>
        <li>
          {ICONS.length.toLocaleString("en-US")} icons in 34 categories and three styles: Solid, Stroke and
          Twotone.
        </li>
        <li>Icon browser with search, filters, size and color controls, and copy or download as SVG, React and PNG.</li>
        <li>A page for every icon, plus documentation, license and legal pages.</li>
        <li>Download all: every icon as SVG and 512px PNG in one ZIP, in a white and a black version.</li>
        <li>Bundle: pick icons one by one, each in its own style and color, and download them as one ZIP.</li>
        <li>Menu on small screens, and a Support link.</li>
        <li>
          npm packages: <code>@liteds/icons</code> (JavaScript, any framework) and <code>@liteds/icons-react</code>.
        </li>
        <li>A Packages page listing packages and tools, and Get started / Explore buttons on the home page.</li>
      </ul>
    </ProsePage>
  );
}
