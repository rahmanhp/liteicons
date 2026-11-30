# TMP-CHATS — rangkuman sesi 1 (30 Nov 2026)

File sementara buat melanjutkan kerjaan di sesi baru. Baca file ini dulu, lalu
`docs/REVIEW-CHECKLIST.md`. Hapus file ini kalau sudah tidak dipakai.

## Ringkasan proyek

**Lite Icons**: library icon (1.253 icon × Solid / Stroke / Twotone, 34 kategori), website Next.js,
hosting Vercel. Warna hitam-putih, font Inter, logo kotak "L" (resmi, masih boleh diganti). Versi **0.0.0** (pra-rilis).

| Apa | Di mana |
| --- | --- |
| Repo | `rahmanhp/lite-icons` (private, default branch `dev`; dulu bernama `login-lowfi`) |
| Website dev | https://liteicons-dev.vercel.app |
| Website production | https://liteicons.vercel.app — **masih prototype lama** sampai `main` di-update |
| Vercel | project `liteicons` (`prj_EISZGQuYxDmNPsmvEDqla2uffGGS`), team `team_c9oFMrjkSZiBGJnDokASgIxm`, plan Hobby (gratis) |
| Figma baru | "Lite Icons" di Drafts: https://www.figma.com/design/I4Uv7aIETn39AecpwywG3p |
| Figma sumber | file Rahman HP `K8l7bMgG29TubdMzJHICc6` — page RHP Icons `3840:220`, frame All Categories `6153:391`, page Design System `113:524`, section Foundations `4238:3028` |
| Cloud environment | `lite-icons` (akses `api.figma.com` & `www.figma.com`) — pilih ini saat bikin sesi baru |

## Aturan kerja yang sudah disepakati

- **Bahasa**: Bahasa Indonesia santai, "aku-kamu".
- **Branch**: `dev` → `staging` → `main`. Claude commit + push ke `dev` tiap task selesai; `staging` baru di-push setelah satu batch task selesai
  (bukan tiap task). Preview: liteicons-dev.vercel.app (dev), liteicons-staging.vercel.app (staging). `main` diupdate setelah semua fix di staging oke.
- **Figma (aturan aman)**: elemen sementara hanya di page terpisah; jangan pernah menghapus node berdasarkan posisi/area.
- **Author commit**: `rahmanhp <rahmanhape@gmail.com>` (diizinkan user 30 Nov; email pribadi boleh dicantumkan).
- **Link GitHub di website dihapus** karena repo private. Jangan ditambahkan lagi.
- **Lisensi**: MIT, pemegang hak cipta "Rahman HP" (`LICENSE`, `src/lib/site.ts`). User sudah edit `LICENSE` (format baris saja).
- **Cookies**: tidak ada cookie/analytics → tidak perlu cookie banner. Kalau nanti pasang analytics, update `/privacy`.

## Yang sudah dikerjakan

### Icon
- Diekspor dari Figma (RHP Icons) ke `icons/<style>/<slug>.svg` + `icons/manifest.json` lewat
  `scripts/extract-icons.ts` dan `scripts/figma-offsets.txt`.
- Bentuk putih di Solid diubah jadi mask (lubang), Twotone layer kedua = `currentColor` opacity 20%.
- `scripts/build-data.ts` (jalan otomatis sebelum dev/build/test) membuat `public/data/*.json`,
  `public/svg/**`, `src/generated/ui-icons.ts` (tidak di-commit).

### Website (Next.js 15, TypeScript, Tailwind v4, Inter)
- `/` icon browser: search (`/`, `⌘K`), kategori, style, ukuran, warna, panel detail (copy SVG/JSX,
  download SVG/PNG), navigasi keyboard, state di URL, dark mode, bottom sheet di mobile.
- `/icons/<slug>`: 1.253 halaman statis per icon (SEO).
- `/docs`, `/license`, `/terms`, `/privacy`, halaman 404.
- SEO: metadata per halaman, canonical, sitemap (1.258 URL), robots (preview `Disallow: /`),
  Open Graph image, JSON-LD, favicon, manifest, slot `GOOGLE_SITE_VERIFICATION`.

### Kualitas
- Vitest (12 unit test), Playwright (e2e desktop + mobile), GitHub Actions CI (`.github/workflows/ci.yml`),
  Dependabot, PR template. CI terakhir di `dev`: hijau.
- Dokumen: `README.md`, `TESTING.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `docs/SEO.md`,
  `docs/REVIEW-CHECKLIST.md`.

### Figma "Lite Icons"
- Pages: Application, Icons, ---, Design Systems, ---, Thumbnail.
- Design Systems: variables (Color Light/Dark, Primitives, Spacing, Radius), 11 text style Inter,
  komponen (Button, Search Input, Segment, Segmented Control, Icon Tile, Category Item, Toast, Icon/*).
- Application: Desktop browse + panel detail, Mobile browse, Mobile detail sheet, Icon page, Docs,
  Legal, frame Review checklist.
- Thumbnail: frame sudah dibuat.

## Yang belum selesai

### Harus dikerjakan user (tidak bisa dari sesi Claude)
- [ ] Buat/update branch `staging` dan `main` dari `dev` (push Claude ke sana diblokir permission sesi)
- [ ] Figma: paste section icon dari RHP Icons ke page **Icons** (API Figma tidak bisa copy antar file)
- [ ] Figma: paste Foundations asli dari file Rahman HP (kalau mau)
- [ ] Figma: set frame Thumbnail sebagai thumbnail file (klik kanan › Set as thumbnail)
- [ ] Google Search Console setelah `main` live — langkah di `docs/SEO.md`
- [ ] Opsional: branch protection `main`, matikan Vercel Authentication untuk preview, hapus domain lama `login-lowfi.vercel.app`

### Keputusan yang masih terbuka
- Email kontak untuk halaman Privacy (sekarang tidak ada kontak sama sekali)

### Catatan teknis di sumber icon
- **Chat Circles** sudah dihapus (sesi 2) karena keluar area 24px.
- **Arrow Stroke & Twotone**: frame 23px dan jarak tidak rata → bisa geser ±0,5px.

## Status review

User sedang mereview satu per satu, mengikuti urutan di `docs/REVIEW-CHECKLIST.md`. Sudah selesai:
- [x] Rename repo `login-lowfi` → `lite-icons`
- [x] Default branch → `dev`
- [x] Repo public → private
- [x] Author commit pakai akun GitHub user
- [x] Hapus link GitHub dari website

Lanjutkan dari item review berikutnya.

## Sesi 2 (30 Nov 2026)

- Chat Circles dihapus (1.253 icon). Branch `claude/...` dihapus; tinggal `dev`, `staging`, `main`.
- Figma Rahman HP › page **⤷ Lite Icons** (dulu RHP Icons): section **Version 0.0.0** `6286:20` (All Categories
  `6286:21`) dan **Icon List 0.0.0** `6286:17928`. ID lama (6153:…, 6199:…) sudah tidak berlaku — section sempat
  terhapus oleh Claude dan dipulihkan user dari version history.
- Review 34 kategori + perbaikan icon: lihat `docs/ICON-FIX-POOL.md`. Ekspor ulang memakai
  `download_assets` node `6286:21` + `scripts/figma-offsets.txt`.
- Icon List sudah diperbarui; font dikembalikan ke Inter Tight oleh user. **Bagian 1 checklist selesai.**
- Versi dikembalikan ke 0.0.0 (belum rilis); rilis publik pertama juga v0.0.0; versi berikutnya ditentukan user. Logo kotak "L" jadi logo resmi.
- Google Search Console: pakai property **URL prefix** (bukan Domain), setelah `main` live — lihat `docs/SEO.md`.
- Berikutnya: `docs/REVIEW-CHECKLIST.md` bagian 2 (file Figma "Lite Icons").

### Gelombang A (selesai, 30 Nov) — commit `6783367`
- Search tags (`icons/tags.json`, dari Icon List Figma), chip versi + tanggal rilis (`SITE.releaseDate`),
  Download all (ZIP hitam/putih, `scripts/build-downloads.ts`, cache `.next/cache`), Vercel Analytics +
  Speed Insights (kode; **user aktifkan di dashboard**), privacy diperbarui, author commit email pribadi.
- Checklist bagian 4, 6 (kecuali Search Console), 7 sudah dicentang.

### Rencana berikutnya
- **Gelombang B**: snapshot website ke Figma "Lite Icons" (`I4Uv7aIETn39AecpwywG3p`, page `0:1`) sebagai
  Section "Lite Icons — Website v0.0.0 — Desktop" dan "… — Mobile", layer editable (detached), struktur seperti
  contoh Calcsss (`Fb9sqpeuJdFcSEMIqiLhAJ` node `8168:30234`): label frame Theme → Page → Condition, lalu frame
  layar "Desktop — Light / <halaman>" 1440×900 (mobile 390×844), langsung di dalam Section (tanpa frame pembungkus).
  Lalu review Foundations/Components/Application + bagian 3 & 5 bersama user.
- **Gelombang C**: rilis v0.0.0 ke `main` (isi `releaseDate`), Vercel Authentication, domain lama, branch protection,
  Search Console (URL prefix), lalu bersih-bersih file sementara.
