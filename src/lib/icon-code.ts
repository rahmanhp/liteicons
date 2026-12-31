import type { PackageManager } from "./package-manager";
import type { PlatformId } from "./platforms";
import { type IconMeta, type IconStyle, STYLE_LABEL, componentName, dataName, reactName } from "./icons";
import { SITE, absoluteUrl } from "./site";

/** Code of an icon on each platform, as shown on its page and put into its prompt. `language` is a fence name of the docs. */
export type Snippet = { code: string; language: string };

/** The ways to use an icon on the web, by the slug of their setup page. */
export const FRAMEWORKS = ["react", "vue", "svelte", "astro", "angular", "javascript", "svg"] as const;
export type Framework = (typeof FRAMEWORKS)[number];

/** `heart`: the name in Swift. One of them is a word of the language itself. */
const swiftName = (icon: IconMeta) => dataName(icon, "stroke").replace(/StrokeIcon$/, "");
/** `Heart`: the name in Kotlin and C#. */
const pascalName = (icon: IconMeta) => componentName(icon).replace(/Icon$/, "");

/** The stand-in icon the code is colored with at build time (`scripts/icon-code.ts`), and how its names become those of an icon. */
export const PLACEHOLDER: IconMeta = { name: "QXZ NAME", slug: "qxz-slug", category: "" };
export function withNames(text: string, icon: IconMeta) {
  if (!/qxz/i.test(text)) return text;
  return text
    .replaceAll(PLACEHOLDER.name, icon.name)
    .replaceAll(PLACEHOLDER.slug, icon.slug)
    .replaceAll(pascalName(PLACEHOLDER), pascalName(icon))
    .replaceAll(swiftName(PLACEHOLDER), swiftName(icon));
}

/** Code as lines of [text, index in COLORS]. */
export type ColoredLines = [text: string, color: number][][];
export type ColoredSnippet = { language: string; lines: ColoredLines };
export type ColoredCommand = ColoredSnippet | { language: string; managers: Record<PackageManager, ColoredLines> };
/** What `scripts/icon-code.ts` writes to `src/generated/icon-code.ts`. */
export type IconCode = {
  preview: Record<PlatformId, ColoredSnippet>;
  usage: Record<PlatformId, ColoredSnippet>;
  install: Record<PlatformId, ColoredCommand>;
  framework: Record<Framework, ColoredSnippet>;
  frameworkInstall: Record<Exclude<Framework, "svg">, ColoredCommand>;
};

const npm = (name: string): Snippet => ({ language: "bash", code: `npm install ${name}` });

/** How to add the package of a framework. */
export const frameworkInstall: Record<Exclude<Framework, "svg">, Snippet> = {
  react: npm("@liteds/icons-react"),
  vue: npm("@liteds/icons-vue"),
  svelte: npm("@liteds/icons-svelte"),
  astro: npm("@liteds/icons-astro"),
  angular: npm("@liteds/icons-angular"),
  javascript: npm("@liteds/icons"),
};

/** How to add the package on each platform; the web stands for React here. */
export const installSnippet: Record<PlatformId, Snippet> = {
  web: frameworkInstall.react,
  apple: { language: "swift", code: `.package(url: "${SITE.swiftPackageUrl}", from: "${SITE.version}")` },
  android: { language: "gradle", code: `implementation("${SITE.mavenId}:${SITE.version}")` },
  windows: { language: "powershell", code: "dotnet add package LiteDS.Icons" },
  "react-native": npm("@liteds/icons-react-native react-native-svg"),
};

/** The shortest way to use the icon in a framework. */
export function frameworkSnippet(icon: IconMeta, framework: Framework): Snippet {
  const name = reactName(icon, "stroke");
  const data = dataName(icon, "stroke");
  const label = `aria-label="${icon.name}"`;
  switch (framework) {
    case "react":
      return { language: "tsx", code: `import { ${name} } from "@liteds/icons-react";\n\n<button type="button" ${label}>\n  <${name} size={20} />\n</button>` };
    case "vue":
      return { language: "vue", code: `<script setup>\nimport { ${name} } from "@liteds/icons-vue";\n</script>\n\n<template>\n  <button type="button" ${label}><${name} :size="20" /></button>\n</template>` };
    case "svelte":
      return { language: "svelte", code: `<script>\n  import { ${name} } from "@liteds/icons-svelte";\n</script>\n\n<button type="button" ${label}><${name} size={20} /></button>` };
    case "astro":
      return { language: "astro", code: `---\nimport { ${name} } from "@liteds/icons-astro";\n---\n\n<button type="button" ${label}><${name} size={20} /></button>` };
    case "angular":
      return {
        language: "angular",
        code: `import { Component } from "@angular/core";\nimport { LiteIconComponent, ${data} } from "@liteds/icons-angular";\n\n@Component({\n  selector: "app-example",\n  standalone: true,\n  imports: [LiteIconComponent],\n  template: \`<lite-icon [icon]="icon" [size]="20" title="${icon.name}" />\`,\n})\nexport class ExampleComponent {\n  icon = ${data};\n}`,
      };
    case "javascript":
      return { language: "js", code: `import { ${data}, toSvg } from "@liteds/icons";\n\nbutton.innerHTML = toSvg(${data}, { size: 20, title: "${icon.name}" });` };
    case "svg":
      return { language: "html", code: `<img\n  src="${SITE.cdn}/stroke/${icon.slug}.svg"\n  alt="${icon.name}"\n  width="20"\n  height="20"\n/>` };
  }
}

/** The shortest way to use the icon once the package is there. */
export function usageSnippet(icon: IconMeta): Record<PlatformId, Snippet> {
  const name = reactName(icon, "stroke");
  return {
    web: frameworkSnippet(icon, "react"),
    apple: { language: "swift", code: `import LiteDSIcons\n\nLiteIconView(.${swiftName(icon)}, size: 20, title: "${icon.name}")` },
    android: { language: "kotlin", code: `import liteds.icons.LiteIcon\nimport liteds.icons.LiteIcons\n\nLiteIcon(LiteIcons.${pascalName(icon)}, size = 20.dp, title = "${icon.name}")` },
    windows: { language: "xaml", code: `<!-- xmlns:icons="using:LiteDS.Icons" -->\n<icons:LiteIcon Icon="{x:Bind icons:LiteIcons.${pascalName(icon)}}" Size="20" Title="${icon.name}" />` },
    "react-native": { language: "react-native", code: `import { ${name} } from "@liteds/icons-react-native";\n\n<${name} size={20} color="#0a0a0a" title="${icon.name}" />` },
  };
}

/** The four icons of the preview, for the Code tab and "Copy code". */
const USES: { style: IconStyle; size: number; named?: true; about: string }[] = [
  { style: "stroke", size: 20, named: true, about: "An icon button needs a name" },
  { style: "solid", size: 20, about: "The selected item" },
  { style: "twotone", size: 40, about: "An empty state" },
  { style: "stroke", size: 16, about: "Beside a label" },
];

const indent = (lines: string[], by: number) => lines.map((line) => " ".repeat(by) + line).join("\n");

export function previewSnippet(icon: IconMeta): Record<PlatformId, Snippet> {
  const names = (["stroke", "solid", "twotone"] as const).map((style) => reactName(icon, style));
  const [camel, pascal] = [swiftName(icon), pascalName(icon)];
  const jsx = USES.flatMap(({ style, size, named, about }) => [`{/* ${about} */}`, `<${reactName(icon, style)} size={${size}}${named ? ` title="${icon.name}"` : ""} />`]);
  const swift = USES.flatMap(({ style, size, named, about }) => [`// ${about}`, `LiteIconView(.${camel}${style === "stroke" ? "" : `, style: .${style}`}, size: ${size}${named ? `, title: "${icon.name}"` : ""})`]);
  const kotlin = USES.flatMap(({ style, size, named, about }) => [`// ${about}`, `LiteIcon(LiteIcons.${pascal}${style === "stroke" ? "" : `, style = IconStyle.${STYLE_LABEL[style]}`}, size = ${size}.dp${named ? `, title = "${icon.name}"` : ""})`]);
  const xaml = USES.flatMap(({ style, size, named, about }) => [`<!-- ${about} -->`, `<icons:LiteIcon Icon="{x:Bind icons:LiteIcons.${pascal}}"${style === "stroke" ? "" : ` IconStyle="${STYLE_LABEL[style]}"`} Size="${size}"${named ? ` Title="${icon.name}"` : ""} />`]);
  const imports = `import {\n${indent(names.map((name) => `${name},`), 2)}\n}`;
  return {
    web: { language: "tsx", code: `${imports} from "@liteds/icons-react";\n\nexport function Example() {\n  return (\n    <>\n${indent(jsx, 6)}\n    </>\n  );\n}` },
    apple: { language: "swift", code: `import LiteDSIcons\nimport SwiftUI\n\nstruct Example: View {\n  var body: some View {\n    VStack {\n${indent(swift, 6)}\n    }\n  }\n}` },
    android: {
      language: "kotlin",
      code: `import androidx.compose.foundation.layout.Column\nimport androidx.compose.runtime.Composable\nimport androidx.compose.ui.unit.dp\nimport liteds.icons.IconStyle\nimport liteds.icons.LiteIcon\nimport liteds.icons.LiteIcons\n\n@Composable\nfun Example() {\n    Column {\n${indent(kotlin, 8)}\n    }\n}`,
    },
    windows: { language: "xaml", code: `<StackPanel xmlns:icons="using:LiteDS.Icons">\n${indent(xaml, 4)}\n</StackPanel>` },
    "react-native": {
      language: "react-native",
      code: `${imports} from "@liteds/icons-react-native";\nimport { View } from "react-native";\n\nexport function Example() {\n  return (\n    <View>\n${indent(jsx, 6)}\n    </View>\n  );\n}`,
    },
  };
}

const PROJECT: Record<PlatformId, string> = { web: "website", apple: "Apple app (SwiftUI)", android: "Android app (Jetpack Compose)", windows: "Windows app (WinUI 3)", "react-native": "React Native app" };
const ADD: Record<PlatformId, string> = {
  web: `From the project root, run: ${installSnippet.web.code}\n   That is the package for React. For Vue, Svelte, Astro or Angular, use -vue, -svelte, -astro or -angular in place of -react.`,
  apple: `Add the Swift package ${SITE.swiftPackageUrl} with its product LiteDSIcons, if it is not there yet.`,
  android: `Add the Gradle dependency ${SITE.mavenId}:${SITE.version}, if it is not there yet.`,
  windows: "Add the NuGet package LiteDS.Icons, if it is not there yet.",
  "react-native": `Run: ${installSnippet["react-native"].code}`,
};

/** What "Copy prompt" copies: short steps an AI agent can follow without the page. */
export function promptFor(icon: IconMeta, platform: PlatformId) {
  return [
    `Use the ${icon.name} icon from Lite Icons in my ${PROJECT[platform]}.`,
    [`1. ${ADD[platform]}\n   How to set it up: ${absoluteUrl(`/setup/${platform}`)}`, "2. Import the icon by name, as in the example below.", "3. Put it where I ask. If I did not say where, ask me first."].join("\n"),
    "Use Stroke by default, Solid for a selected or active state and Twotone at 32px or larger. Keep sizes on the 4px grid (16, 20, 24, 32). An icon that stands alone needs a name for screen readers; one beside a label does not.",
    `Example:\n${usageSnippet(icon)[platform].code}`,
    `Docs: ${absoluteUrl(`/icons/${icon.slug}`)}`,
  ].join("\n\n");
}
