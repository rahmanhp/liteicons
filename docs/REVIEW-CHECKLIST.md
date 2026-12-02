# Review checklist — Lite Icons 0.0.0 (pra-rilis)

Versi **0.0.0** — rilis publik pertama juga 0.0.0. Nomor versi berikutnya ditentukan user.

Daftar yang perlu dicek, berurutan dari desain sampai deploy. Centang `[x]` kalau sudah oke,
tulis catatan di bawah item kalau ada yang perlu diubah.

**Link**

- Figma: https://www.figma.com/design/I4Uv7aIETn39AecpwywG3p
- Dev: https://liteicons-dev.vercel.app
- Production: https://liteicons.vercel.app (aktif setelah `main` di-update)
- Vercel: https://vercel.com/rahman-haryanto/liteicons

---

## 1. Sumber icon (Figma: Rahman HP › ⤷ Lite Icons) — ✅ selesai

- [x] Jumlah benar: 1.253 icon, 34 kategori, 3 style (Solid, Stroke, Twotone)
  - Dicek 30 Nov: 1.254 file per style, slug unik dan valid; Chat Circles kemudian dihapus → 1.253
- [x] Nama icon dan kategori sudah final (nama jadi slug URL, contoh `/icons/heart`)
  - Review per kategori selesai 30 Nov — hasil dan perbaikan di `docs/history/ICON-FIX-POOL.md`
  - [x] Icon List diperbarui (nama, class name, tags)
  - [x] Ganti font teks yang diubah dari Inter ke Inter Tight (manual oleh user)
- [x] **Chat Circles** keluar dari area 24px — cek apakah memang disengaja
  - Dicek 30 Nov: gelembung kanan sampai x=25,5 → **terpotong ±1,5px di kanan** di semua style.
    Di Solid, gelembung kanan masih berupa garis (tidak terisi). Satu-satunya icon yang keluar batas.
  - **Keputusan: dihapus** dari library (sekarang 1.253 icon). Dikecualikan juga di `scripts/extract-icons.ts`.
- [x] **Arrow (Stroke & Twotone)**: frame 23px dan jarak tidak rata — bisa geser ±0,5px
  - Dicek 30 Nov: 112 dari 125 icon Arrow versi Stroke & Twotone bergeser ±0,5px ke kiri dibanding Solid
  - Sudah diperbaiki di Figma dan diekspor ulang: semua frame 24×24, jarak 48px, Arrow pas di tengah
- [x] Solid, Stroke, Twotone sejajar dan seukuran — dicek di Figma 30 Nov
  - 8 icon dirapikan di Figma: Store, Airplay, Presentation, Currency IDR, Share, Battery Warning,
    File Arrow Down, Arrow Down. Nama `Arrows Simple  Out` (spasi dobel) dirapikan
  - Sisa selisih kecil yang disengaja/wajar: Pin Circle (0,5px), Wall Solid (bata tanpa garis luar, ±1px lebih kecil)
- [x] Twotone: lapisan kedua (#D1D1D1) dirender sebagai warna utama dengan opacity 20%
  - 323 icon Twotone tidak punya lapisan kedua (panah, matematika, dll.) → tampil sama dengan Stroke
- [x] Solid: bentuk putih jadi "lubang" (mask) — cek beberapa icon, misalnya Smiley, Arrow Down Circle

## 2. File Figma "Lite Icons"

- [x] ~~Page **Icons**: paste dua section dari RHP Icons~~ — **diabaikan** (keputusan user 1 Des; icon website diambil dari repo)
- [x] Update konten desain agar sama dengan website terbaru: `color/fg-subtle` → `gray/650` (#6b6b6b, light) dan
      `gray/550` (#888888, dark); komponen baru **Logo**, **Version Chip**, **Download Option** (Default/Primary);
      jumlah icon 1,254 → 1,253 di Search Input, Foundations dan Thumbnail
- [x] Page **Design Systems › Foundations**: warna Light/Dark, tipografi Inter, spacing, radius
  - [x] Bandingkan dengan Foundations asli di file Rahman HP; paste yang asli kalau mau disertakan
- [x] Page **Design Systems › Components**: Button, Search Input, Segment, Segmented Control,
      Icon Tile, Category Item, Toast — cek variant dan property
- [x] Page **Application**: snapshot website v0.0.0 dalam 2 Section — "Lite Icons — Website v0.0.0 — Desktop" dan
      "— Mobile", tema Light + Dark, 40 frame (Home: Default, Icon detail, Download all, No results; Pages: Icon page,
      Docs, License, Terms, Privacy, Not found). Layer bisa diedit (teks, kotak, icon vektor), tidak ada instance.
      Mockup lama (v0.1, 1,254 icon, MIT) dipindah ke page **Trash**
- [ ] Page **Thumbnail**: set sebagai thumbnail file (klik kanan frame › Set as thumbnail) — manual oleh user, opsional
- [x] Logo: kotak "L" ditetapkan sebagai **logo resmi** (30 Nov). Masih boleh diganti nanti

## 3. Desain website (bandingkan Figma ↔ dev) — ✅ direview user 1 Des

- [x] Hitam-putih, font Inter, tidak ada elemen dekoratif berlebihan
- [x] Header: logo, versi, Icons / Docs / License, toggle tema
  - Versi di header **0.0.0**, logo kotak "L" resmi
- [x] Toolbar: search, style, ukuran, warna
- [x] Grid icon dan panel detail (desktop) / bottom sheet (mobile)
- [x] Dark mode di semua halaman
- [x] **Tambahan (30 Nov):** search tags dari Figma Icon List dipakai untuk pencarian di website
  - `icons/tags.json` (1.253 icon); tags tampil di halaman icon dan jadi `keywords`
- [x] **Tambahan:** ganti avatar/ikon project di Vercel — sudah diganti user (1 Des)
- [x] **Tambahan:** pasang Vercel Web Analytics (Hobby: gratis 50.000 event/bulan) + update `/privacy`
  - Kode terpasang; **aktifkan di dashboard** Vercel › liteicons › Analytics › Enable
- [x] **Tambahan:** pasang Vercel Speed Insights (tier gratis, 10.000 data point per 30 hari)
  - Kode terpasang; **aktifkan di dashboard** Vercel › liteicons › Speed Insights › Enable
- [x] **Tambahan:** favicon ikut tema (tema light → logo gelap, tema dark → logo terang). Fix 1 Des: link favicon
      dibuat oleh script tema, bukan React, supaya tidak dobel setelah reload di tema dark (ada e2e test)
- [x] **Tambahan:** footer "Free lightweight icons for everyone", proyek closed source satu author
      (`CONTRIBUTING.md` → `DEVELOPMENT.md`)
- [x] **Tambahan:** chip versi `v0.0.0 · Nov 30, 2026` + tooltip "Released … ago" (HP: ketuk chip)
- [x] **Tambahan:** kembalikan email author commit ke email pribadi user (sudah diizinkan user)

## 4. Fitur (cek di dev)

- [x] Search (`/` atau `⌘K` untuk fokus), hasil kosong menampilkan pesan + tombol "Clear search" — juga cari lewat tags
- [x] Filter kategori (sidebar di desktop, chip di mobile)
- [x] Ganti style, ukuran 16–48px, warna (dan reset warna)
- [x] Klik icon → panel detail: Copy SVG, Copy JSX, download SVG, download PNG 512
- [x] Navigasi keyboard: panah untuk pindah icon, `Esc` untuk menutup panel
- [x] URL bisa dibagikan, contoh `/?q=arrow&style=solid&icon=arrow-right`
- [x] Halaman per icon: `/icons/heart` — 3 style, copy/download, tags, "More … icons"
- [x] **Tambahan:** Download all — `lite-icons-v0.0.0.zip` (SVG + PNG 512, 3 style), tombol White Version (kiri) /
      Black Version (kanan), versi sesuai tema aktif disorot. ±28 MB per ZIP; kuota transfer Hobby ±100 GB/bulan

## 5. Konten & legal — ✅ direview user 1 Des

- [x] `/docs` — isi dan contoh kode sudah sesuai
  - Riwayat versi di `/docs` sekarang **0.0.0 — Pre-release**
- [x] `/license` — **keputusan: Lite Icons License** (lisensi sendiri: boleh pakai, ubah, bagikan, termasuk komersial;
      wajib credit; ikon tidak boleh dijual ulang atau dibagikan berbayar)
- [x] `/terms` — syarat penggunaan website
- [x] `/privacy` — tanpa cookie, jadi **tidak perlu cookie banner**. Sudah diperbarui dengan bagian Analytics
      (Vercel Web Analytics + Speed Insights, anonim)
- [x] Nama pemegang hak cipta: "Rahman HP" (`src/lib/site.ts`, `LICENSE`)

## 6. SEO

- [x] Title dan description tiap halaman (lihat `docs/SEO.md`)
- [x] `/sitemap.xml` berisi 1.258 URL, `/robots.txt` menunjuk ke sitemap
- [x] Preview (`dev`, `staging`) otomatis `Disallow: /` supaya tidak terindeks (dicek di liteicons-dev)
- [x] Gambar share (Open Graph) muncul saat link dibagikan
- [x] Google Search Console — terverifikasi 1 Des (URL prefix + file HTML), sitemap dikirim; lihat `docs/SEO.md`
  - 30 Nov: user sempat menambah property tipe **Domain** (butuh DNS, tidak bisa untuk `vercel.app`). Hapus,
    lalu pakai **URL prefix** + metode **HTML tag** setelah `main` live

## 7. Kode & kualitas

- [x] `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e` lolos (lihat `TESTING.md`)
- [x] GitHub Actions hijau di tab Actions (CI jalan di push/PR ke `dev`, `staging`, `main`)
- [x] **Audit icon otomatis** (`tests/unit/icons-audit.test.ts`) — menemukan Spray Bottle Solid tanpa titik semprot
      (di Figma titiknya putih); sudah diperbaiki di Figma dan repo
- [x] **Audit aksesibilitas** (axe-core, WCAG 2.1 AA, light + dark) — warna teks sekunder disesuaikan:
      light `#8f8f8f` → `#6b6b6b`, dark `#737373` → `#888888`; blok kode bisa difokus keyboard
- [x] Dependabot aktif (update mingguan ke `dev`) — konfigurasi ada; PR pertama muncul setelah jadwal mingguan

## 8. Deploy & repo

- [x] Rename repo `login-lowfi` → `lite-icons` (GitHub › Settings)
- [x] Default branch → `dev`, repo jadi private, author commit pakai akun user, link GitHub dihapus
- [x] Branch `staging` dibuat; preview di https://liteicons-staging.vercel.app (1 Des)
- [x] Alur push: tiap task → `dev`; `staging` hanya setelah satu batch selesai; `main` saat rilis
- [x] Storage deployment: halaman icon diperkecil (263 → 169 MB per build); retention diset user
      (canceled/errored/preview 1 hari, production 1 minggu)
- [x] Update branch `main` dari `staging` (fast-forward, CI hijau dulu di `dev`)
- [x] `liteicons.vercel.app` menampilkan versi baru setelah `main` di-update
- [x] Domain lama `login-lowfi.vercel.app` — sudah tidak terpasang di project (cuma alias deployment lama
      prototipe; ikut hilang saat deployment lama terhapus oleh retention)
- [x] Vercel Authentication untuk preview — **dibiarkan aktif**: `liteicons-dev` dan `liteicons-staging` hanya bisa
      dibuka akun Vercel user; production tetap publik
- [x] ~~Branch protection di GitHub untuk `main`~~ — tidak tersedia untuk repo private di GitHub Free (perlu Pro).
      Pengganti: CI jalan di setiap push, dan `main` hanya di-update setelah CI `dev` hijau
- [x] Rilis publik pertama sebagai **v0.0.0** (`releaseDate` 2026-11-30). Versi berikutnya ditentukan user (update `package.json`, `src/lib/site.ts`, `/docs`, `CHANGELOG.md`)

## Setelah review (1 Des)

- [x] Link **Support this** → https://paypal.me/rahmanhape (navbar desktop, menu mobile, footer; catatan di Privacy)
- [x] **Hamburger menu** di layar kecil (< 768px): Icons, Docs, License, Support this, Changelog, Terms, Privacy
- [x] **Bundle (add-to-cart)**: tambah icon satu per satu (style + warna masing-masing), unduh `lite-icons-bundle.zip`
- [x] Bug review user: favicon ikut tema **device** (bukan tema website); tooltip "Dark mode / Light mode" di tombol tema
- [x] Aturan versi: tetap **0.0.0** sampai semua obyektif masuk; `releaseDate` = tanggal push terakhir ke `main` (WIB)
- [x] Figma: snapshot diambil ulang (46 frame, tambah kondisi **Bundle** dan **Menu open**); section lama dipindah
      ke page Trash. Komponen baru: **Support Link**, **Bundle Button** (property Count / Show count)
- [x] **`/stats`** privat (password, noindex): hitungan anonim copy/download/bundle/Download all/pencarian kosong di
      Upstash, dashboard live tiap 15 detik
- [x] **Package npm** siap publish: `lite-icons` (inti, JavaScript/framework apa saja) dan `lite-icons-react` (React);
      workflow publish manual untuk keduanya
- [x] Halaman **/packages**, tombol hero **Get started** / **Explore icons**, link Packages di navbar/menu/footer,
      OG image yang lebih simpel
- [x] **Plugin Figma** siap (cari, pilih style/ukuran/warna, klik atau drag); aset listing Community di `figma-plugin/assets`
- [x] Publish npm 1 Des: `lite-icons@0.0.0` dan `lite-icons-react@0.0.0` (dicek install dari npm)
- [x] Navbar: teks lengkap mulai 1080px; di bawahnya ikon (tooltip) + menu ☰
- [x] Rilis 0.0.0 `dev` → `staging` → `main` (tanggal rilis 2026-12-01)
- [x] **0.0.1:** file Figma Community terbit; plugin Figma sudah di-submit (menunggu review)
- [x] **0.0.1:** package npm Vue, Svelte, Astro, React Native, Angular (siap di `dev`)
- [x] **0.0.1:** versi 0.0.1 dan changelog disiapkan di `dev`
- [ ] **0.0.1:** plugin disetujui Figma → set `releaseDate`, CHANGELOG `[0.0.1] — <tanggal>`, dev → staging → main,
  publish npm (7 package; 5 baru pakai `NPM_TOKEN`)
- [ ] Setelah 0.0.1: Trusted Publishing untuk 7 package (setelah kunci akun npm dibuka), lalu hapus `NPM_TOKEN`
- [ ] Setelah 0.0.1: update snapshot file Figma "Lite Icons"
