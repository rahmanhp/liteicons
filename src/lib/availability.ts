import "server-only";
import { SITE } from "./site";

/**
 * Live availability of things that need someone else's approval or a release, so the site can show
 * "Coming soon" until they're public and switch on by itself afterwards (pages that use these revalidate hourly).
 */
export const REVALIDATE_SECONDS = 3600;

const TIMEOUT_MS = 8000;

/**
 * Whether the Figma plugin's Community page is public. Figma answers 404 while a plugin is in review and 200 once
 * it's published. Anything else (network error, rate limit) counts as "not yet", so we never link to a private page.
 */
export async function isFigmaPluginLive(): Promise<boolean> {
  try {
    const res = await fetch(SITE.figmaPluginUrl, {
      headers: { "user-agent": "LiteIconsSite/1.0 (+https://liteicons.vercel.app)" },
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return res.status === 200;
  } catch {
    return false;
  }
}

/**
 * The latest published version of an npm package, or null if npm says it doesn't exist (404).
 * On any other failure the package is assumed to be published at the site's version, so a hiccup never
 * hides a released package.
 */
export async function npmVersion(name: string): Promise<string | null> {
  try {
    const res = await fetch(`https://registry.npmjs.org/${name}/latest`, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.status === 404) return null;
    if (!res.ok) return SITE.version;
    const data = (await res.json()) as { version?: string };
    return data.version ?? SITE.version;
  } catch {
    return SITE.version;
  }
}
