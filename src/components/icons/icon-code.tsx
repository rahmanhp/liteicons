"use client";

import { CodeBlock } from "@liteds/react/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@liteds/react/tabs";
import { useMemo } from "react";
import { InstallCommand, type InstallVariant } from "@/components/docs/install-command";
import { PageActions, type PageActionsData, PromptBox } from "@/components/docs/page-actions";
import { ArrowLink } from "@/components/home/section";
import { en as copy } from "@/content/en";
import { COLORS, ICON_CODE } from "@/generated/icon-code";
import { type ColoredCommand, type ColoredLines, type ColoredSnippet, FRAMEWORKS, previewSnippet, promptFor, withNames } from "@/lib/icon-code";
import type { IconMeta } from "@/lib/icons";
import { PACKAGE_MANAGERS, type PackageManager } from "@/lib/package-manager";
import { PLATFORMS } from "@/lib/platforms";
import { usePlatform } from "@/lib/use-platform";

/**
 * The code on the page of an icon. Its colors are made once for all icons (`scripts/icon-code.ts`) and only the names of the
 * icon are filled in here, so a page doesn't carry the code of every platform and framework.
 */

const t = copy.detail.install;
const LANGUAGES: Record<string, string> = copy.docs.code.languages;
const LABELS = { copyLabel: copy.docs.code.copy, copiedLabel: copy.docs.code.copied };

const textOf = (lines: ColoredLines, icon: IconMeta) => lines.map((line) => withNames(line.map(([text]) => text).join(""), icon)).join("\n");

function Colored({ lines, icon }: { lines: ColoredLines; icon: IconMeta }) {
  return lines.map((line, index) => (
    <span key={index}>
      {line.map(([text, color], i) => (
        <span key={i} style={{ color: COLORS[color] }}>
          {withNames(text, icon)}
        </span>
      ))}
      {index < lines.length - 1 && "\n"}
    </span>
  ));
}

function Snippet({ snippet, icon, className }: { snippet: ColoredSnippet; icon: IconMeta; className?: string }) {
  return (
    <CodeBlock code={textOf(snippet.lines, icon)} title={LANGUAGES[snippet.language]} {...LABELS} className={className}>
      <Colored lines={snippet.lines} icon={icon} />
    </CodeBlock>
  );
}

function Command({ command, icon, className }: { command: ColoredCommand; icon: IconMeta; className?: string }) {
  if ("lines" in command) return <Snippet snippet={command} icon={icon} className={className} />;
  const variants = Object.fromEntries(
    PACKAGE_MANAGERS.map((pm) => [pm, { code: textOf(command.managers[pm], icon), colored: <Colored lines={command.managers[pm]} icon={icon} /> }]),
  ) as Record<PackageManager, InstallVariant>;
  return <InstallCommand variants={variants} label={copy.docs.code.packageManager} names={copy.docs.code.packageManagers} {...LABELS} className={className} />;
}

/** The code of the preview, for the picked platform, without a frame of its own. */
export function IconPreviewCode({ icon }: { icon: IconMeta }) {
  return <Snippet snippet={ICON_CODE.preview[usePlatform()]} icon={icon} className="rounded-none border-0" />;
}

/** Add the package, then use the icon, with a link to the whole guide. */
function Steps({ install, use, guide, icon }: { install?: ColoredCommand; use: ColoredSnippet; guide: string; icon: IconMeta }) {
  return (
    <>
      {install && (
        <>
          <p className="mt-5 text-body text-fg-muted">{t.package}</p>
          <Command command={install} icon={icon} className="mt-3" />
        </>
      )}
      <p className="mt-5 text-body text-fg-muted">{install ? t.use : t.file}</p>
      <Snippet snippet={use} icon={icon} className="mt-3" />
      <div className="mt-4">
        <ArrowLink href={guide}>{t.guide}</ArrowLink>
      </div>
    </>
  );
}

/** How to install and use the icon on the picked platform. The web has a package per framework, so it gets tabs. */
export function IconInstall({ icon }: { icon: IconMeta }) {
  const platform = usePlatform();
  if (platform !== "web") return <Steps install={ICON_CODE.install[platform]} use={ICON_CODE.usage[platform]} guide={`/setup/${platform}`} icon={icon} />;
  return (
    <Tabs defaultValue="react" className="mt-5">
      <div className="overflow-x-auto">
        <TabsList variant="pill" aria-label={t.framework}>
          {FRAMEWORKS.map((id) => (
            <TabsTrigger key={id} value={id}>
              {copy.docs.frameworks[id]}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {FRAMEWORKS.map((id) => (
        <TabsContent key={id} value={id} className="pt-0">
          <Steps install={id === "svg" ? undefined : ICON_CODE.frameworkInstall[id]} use={ICON_CODE.framework[id]} guide={`/setup/web/${id}`} icon={icon} />
        </TabsContent>
      ))}
    </Tabs>
  );
}

function useActions(icon: IconMeta) {
  return useMemo(() => {
    const preview = previewSnippet(icon);
    return Object.fromEntries(PLATFORMS.map(({ id }) => [id, { prompt: promptFor(icon, id), code: preview[id].code }])) as PageActionsData;
  }, [icon]);
}

/** Copy prompt, Copy code, Open in, Copy page and Share. */
export function IconActions({ icon }: { icon: IconMeta }) {
  return <PageActions data={useActions(icon)} />;
}

export function IconPrompt({ icon }: { icon: IconMeta }) {
  return <PromptBox data={useActions(icon)} />;
}

