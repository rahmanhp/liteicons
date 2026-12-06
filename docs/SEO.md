# SEO

## What is in place

| Item | Where |
| ---- | ----- |
| Title template `%s · Lite Icons`, description, keywords, canonical URLs | `src/app/layout.tsx`, each page's `metadata` |
| One indexable page per icon with unique title, description, H1, breadcrumbs | `src/app/icons/[slug]/page.tsx` |
| Structured data: `WebSite` + `SearchAction` (home), `ImageObject` + `BreadcrumbList` (icon pages) | JSON-LD in the pages |
| `sitemap.xml` with all 1,258 URLs, `lastModified` = the live release's date (`SITE.releaseDate`) | `src/app/sitemap.ts` |
| `robots.txt` — production allows crawling; Vercel previews return `Disallow: /` | `src/app/robots.ts` |
| Open Graph / Twitter image | `src/app/opengraph-image.tsx` |
| Favicon and web manifest | `src/app/icon.svg`, `src/app/manifest.ts` |
| Fast static pages, no client-side-only content for icon pages | SSG at build time |
| IndexNow key / submission | `public/d5fa2f979737962a90a22cc049fa1f9c.txt`, `.github/workflows/indexnow.yml` |

## Sitemap `lastModified`

Every URL in `/sitemap.xml` carries the live release's date: `SITE.releaseDate` in `src/lib/site.ts`, which
`release` sets to the release day (the same date as the version chip). A build without a release keeps the same
date, so search engines only see pages as changed when a release ships. `changeFrequency` and `priority` don't
depend on it. `tests/unit/sitemap.test.ts` checks every URL has that date.

## IndexNow

IndexNow tells Bing, Yandex, Seznam, Naver and the other participating engines that pages changed, so a release
is crawled within hours instead of waiting for the next visit. Google doesn't use IndexNow; it follows Search
Console and the sitemap.

- **Key**: `d5fa2f979737962a90a22cc049fa1f9c`, served as plain text at `https://liteicons.vercel.app/d5fa2f979737962a90a22cc049fa1f9c.txt` from
  `public/d5fa2f979737962a90a22cc049fa1f9c.txt`. It is public by design (engines fetch it to verify the site), not a secret.
  `src/proxy.ts` only matches `/stats` and `/api/stats`, so the file is served as is.
- **When it runs**: `.github/workflows/indexnow.yml` runs on `deployment_status` when Vercel reports a successful
  Production deployment (previews are skipped), and by hand through `workflow_dispatch`, from the Actions tab or a
  cloud session: `gh api -X POST repos/rahmanhp/liteicons/actions/workflows/indexnow.yml/dispatches -f ref=main`.
  GitHub runs both only from the workflow on `main`, so it starts working once it has been deployed.
- **What it does**: checks the key file is live and matches, reads every `<loc>` from the production
  `/sitemap.xml` (1,258 URLs, well under IndexNow's 10,000 per request), and POSTs `host`, `key`, `keyLocation` and
  `urlList` to `https://api.indexnow.org/indexnow`. HTTP 200 or 202 passes; anything else fails the run so it
  shows in Actions.
- **Changing the key**: replace the file and the workflow value together (and the key in
  `tests/e2e/pages.spec.ts`).
- Same setup as Calcsss (`docs/SEO.md` there); keep them consistent.

## Registering with Google Search Console (manual)

This needs your Google account, so it can't be automated from the repo.

1. Make sure `main` is deployed and https://liteicons.vercel.app shows the new site.
2. Open https://search.google.com/search-console and choose **Add property › URL prefix**, enter
   `https://liteicons.vercel.app/`. (A *Domain* property needs DNS access, which `vercel.app` doesn't give you.)
3. Choose the **HTML tag** method and copy only the `content` value, e.g. `abc123…`.
4. In Vercel › liteicons › Settings › Environment Variables, add `GOOGLE_SITE_VERIFICATION` = that value
   for **Production**, then redeploy `main`.
5. Back in Search Console, click **Verify**.
6. Open **Sitemaps** and submit `sitemap.xml`.
7. Optional: use **URL Inspection** on `/` and a few icon pages and click **Request indexing**.

Indexing usually takes days to a few weeks. Check **Pages** in Search Console for coverage issues.

Bing Webmaster Tools can import the property from Google Search Console in one step.

## Later

- A custom domain (e.g. `liteicons.com`) ranks and reads better than a `vercel.app` subdomain. If you add
  one, update `SITE.url` in `src/lib/site.ts` and add a Domain property in Search Console.

## Google Search Console (done, 1 Dec 2026)

- Property: **URL prefix** `https://liteicons.vercel.app` (a *Domain* property can't work on `vercel.app`, since its
  DNS belongs to Vercel).
- Verification: HTML file `public/google15f00b94d0e2a82c.html` (keep it — removing it un-verifies the site), plus the
  meta tag from the `GOOGLE_SITE_VERIFICATION` env var in Vercel (Production) as a backup.
- Sitemap submitted: `sitemap.xml`.
