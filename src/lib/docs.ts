import fs from "node:fs";
import path from "node:path";
import { slug } from "github-slugger";
import type { PageNavItem } from "@liteds/react/page-nav";
import type { ReactNode } from "react";
import { isValidElement } from "react";
import { SITE } from "@/lib/site";

/** Stands for the current version in the code of a docs page, so install snippets never go stale. */
export const VERSION_MARK = "%VERSION%";

/** Plain text of rendered MDX children, for heading ids. */
export function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

/** The id of a section heading; the MDX `h2` and "On this page" both use it, so links always match. */
export function headingId(text: string) {
  return slug(text);
}

/**
 * Server only, at build time: the `## ` headings of an MDX file (`docs/react`, `pages/license`), for "On this page"
 * and search. Markdown inside a heading (code, emphasis, links) is reduced to its text.
 */
export function getHeadings(file: string): PageNavItem[] {
  const source = fs.readFileSync(path.join(process.cwd(), "src/content", `${file}.mdx`), "utf-8");
  const withoutCode = source.replace(/```[\s\S]*?```/g, "");
  return [...withoutCode.matchAll(/^## (.+)$/gm)].map(([, raw]) => {
    const label = raw
      .replace(/`([^`]*)`/g, "$1")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[*_]/g, "")
      .trim();
    return { id: headingId(label), label };
  });
}

/**
 * Server only, at build time: a page as Markdown for "Copy page" (pasting into notes or an AI chat). The MDX source
 * with the page's title and lead on top; callouts become quotes, docs cards list items, other components are left
 * out, and site links become absolute.
 */
export function getMarkdown(file: string, title: string, description: string | undefined, siteUrl: string) {
  const source = fs.readFileSync(path.join(process.cwd(), "src/content", `${file}.mdx`), "utf-8");
  const out = [`# ${title}`, ""];
  if (description) out.push(description, "");
  let code = false;
  let quote = false;
  for (const line of source.split("\n")) {
    const fence = line.trimStart().startsWith("```");
    if (code || fence) {
      if (fence) code = !code;
      out.push(quote ? `> ${line}` : line);
      continue;
    }
    if (/^(import|export)\s/.test(line)) continue;
    const callout = line.match(/^<Callout\b[^>]*\btitle="([^"]*)"[^>]*>$/);
    if (callout) {
      quote = true;
      out.push(`> **${callout[1]}**`, ">");
      continue;
    }
    if (line.startsWith("</Callout>")) {
      quote = false;
      continue;
    }
    const card = line.match(/^\s*<DocCard\b([^>]*)>(.*)<\/DocCard>\s*$/);
    if (card) {
      const name = card[1].match(/\btitle="([^"]*)"/)?.[1] ?? "";
      const href = card[1].match(/\bhref="([^"]*)"/)?.[1];
      out.push(`- ${href ? `[${name}](${href})` : `**${name}**`}: ${card[2]}`);
      continue;
    }
    if (/^\s*<\/?[A-Z][^>]*>\s*$/.test(line)) continue;
    out.push(quote ? (line ? `> ${line}` : ">") : line);
  }
  return (
    out
      .join("\n")
      .replaceAll(VERSION_MARK, SITE.version)
      .replace(/\]\(\//g, `](${siteUrl}/`)
      .replace(/\n{3,}/g, "\n\n")
      .trim() + "\n"
  );
}
