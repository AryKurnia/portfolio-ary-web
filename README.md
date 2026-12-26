# portfolio-ary-web

Frontend portofolio Ary Kurnia **v2.0.0** + Admin Dashboard / Content Manager.
Stack: **Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4**.
Kontrak OpenAPI v2 tersimpan di [`docs/openapi.yaml`](docs/openapi.yaml).

## Menjalankan

```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
npm install
npm run dev                  # http://localhost:5173 (API memakai port 3000)
```

Backend: daftarkan `http://localhost:5173` di `CORS_ORIGINS` backend (lokal boleh `*`).

### Variabel lingkungan

| Variabel | Dibaca | Fungsi |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | saat **build** (tertanam di bundle) | Alamat API yang dibuka browser (admin & analitik anonim) dan, bila `API_INTERNAL_URL` kosong, juga server Next |
| `API_INTERNAL_URL` | saat runtime (opsional) | Alamat API khusus untuk server Next (SSR/ISR, `/admin/revalidate`), mis. `http://127.0.0.1:3000/api/v1` di Docker. Tidak pernah masuk bundle browser |
| `NEXT_PUBLIC_SITE_URL` | saat **build** (opsional) | URL kanonis situs untuk metadata SEO, `canonical`, `sitemap.xml`, `robots.txt`, Open Graph, dan JSON-LD (default `https://arykurnia.my.id`) |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | saat **build** (opsional) | Kode verifikasi meta `google-site-verification` untuk Google Search Console |

> `npm run build` aman dijalankan **offline** tanpa API yang sedang aktif (halaman `/` dan `/projects` memuat data dari API saat request-time lalu di-cache server selama 60 detik / ISR).

| Script | Fungsi |
|---|---|
| `npm run dev` / `build` / `start` | Dev server, build produksi (`output: standalone`), jalankan build |
| `npm run typecheck` · `npm run lint` | Pemeriksaan TypeScript (`next typegen && tsc --noEmit`) & ESLint |
| `npm run api:types` | Generate ulang `src/lib/api/schema.d.ts` dari `docs/openapi.yaml` |
| `npm run icons` | Generate ulang `src/components/icons.tsx` dari folder aset ikon (`HANDOFF_ASSETS_DIR`) |

## Produksi

Hasil build adalah **server Node.js** (`output: "standalone"`), bukan file statis: halaman
portofolio dirender di server dan diperbarui dari API tiap 60 detik, dan `/admin/revalidate`
adalah route server. Nginx dipakai sebagai reverse proxy di depannya.

### Docker (disarankan)

Berkas: `Dockerfile` (multi-stage), `docker-compose.yml`, `.dockerignore`.
Image produksi juga dipublikasikan otomatis ke GHCR (`ghcr.io/arykurnia/portfolio-ary-web`) setiap rilis tag baru.

```
browser → Nginx (host) → 127.0.0.1:5173 → container web ──portfolio_net──▶ container API (:3010)
```

- **Saat berjalan**, server Next memanggil API lewat network Docker `portfolio_net`
  (`http://portofolio-ary-api-api-1:3010/api/v1`).
- **Saat build**, `next build` tidak lagi bergantung pada API yang aktif; `NEXT_PUBLIC_API_URL`,
  `NEXT_PUBLIC_SITE_URL`, dan `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` tertanam ke bundle saat build.
- Port 3000 di home server dipakai Grafana — jangan arahkan alamat API ke sana.

1. Isi variabel Docker di file `.env` (folder ini) — contoh lengkap di `.env.example`:

   ```bash
   PUBLIC_API_URL=https://api.arykurnia.my.id/api/v1   # wajib; alamat API yang dibuka browser
   # PUBLIC_SITE_URL=https://arykurnia.my.id           # opsional; URL kanonis SEO
   # GOOGLE_SITE_VERIFICATION=                         # opsional; Google Search Console
   # BUILD_API_URL, INTERNAL_API_URL, WEB_PORT: opsional, default sesuai server saat ini
   ```

2. Pastikan **container API berjalan** (`docker ps` → `portofolio-ary-api-api-1` healthy), lalu:

   ```bash
   docker compose up -d --build
   docker compose ps          # STATUS: healthy
   docker compose logs -f web
   ```

   *(Atau tarik image jadi langsung dari GHCR: `docker pull ghcr.io/arykurnia/portfolio-ary-web:latest`.)*

3. Arahkan Nginx ke container (contoh, HTTPS diatur seperti biasa):

   ```nginx
   server {
       server_name arykurnia.my.id;
       location / {
           proxy_pass http://127.0.0.1:5173;   # = WEB_PORT
           proxy_set_header Host $host;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```

Catatan:
- **Ganti `PUBLIC_API_URL` / `PUBLIC_SITE_URL` = build ulang** (`docker compose up -d --build`), karena nilainya tertanam di bundle saat build.
- Update kode: `git pull` lalu `docker compose up -d --build`. Hentikan: `docker compose down`.
- Admin & API harus satu situs (mis. `arykurnia.my.id` + `api.arykurnia.my.id`) karena cookie refresh `SameSite=Strict`; daftarkan domain frontend di `CORS_ORIGINS` backend.
- Cache halaman disimpan di dalam container dan hilang saat container dibuat ulang — tidak masalah, terisi lagi dari API.
- Bila PDF/gambar dari storage (MinIO) dan nanti ditambahkan CSP, `frame-src`/`img-src` harus mengizinkan origin storage (lightbox PDF memakai iframe).

### Tanpa Docker

```bash
npm ci && npm run build          # aman dijalankan offline
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public
```

Salin `.next/standalone/` ke server, lalu `PORT=5173 HOSTNAME=127.0.0.1 node server.js`
(jalankan lewat systemd/pm2) dan proxy dari Nginx seperti di atas.

## Struktur

| Path | Isi |
|---|---|
| `docs/openapi.yaml` | Kontrak OpenAPI v2 sumber `npm run api:types` |
| `src/styles/tokens.css` | Token warna Dark (`:root`) & Light Option A (`[data-color="Light"]`) |
| `src/app/globals.css` | Pemetaan token → utility Tailwind v4 (`bg-page`, `text-muted`, `tablet:`, `desktop:`, animasi Hero & timeline) |
| `src/lib/site.ts` | Konstanta SEO (`SITE_NAME`, `SITE_TITLE`, `SITE_URL`) dan helper `safeJsonLd` |
| `src/lib/api/public.ts` | Data publik untuk Server Components, cache 60 dtk + tag `portfolio` |
| `src/lib/api/analytics.ts` | Pengirim event analitik pengunjung anonim (100% cookieless & non-PII) |
| `src/lib/api/admin.ts` | Klien admin: token di memori, refresh tunggal (Web Locks), retry sekali saat 401 |
| `src/lib/theme.ts` | Theme Toggle (Dark default, Light disimpan di `localStorage`) |
| `src/components/ui/` | Komponen dasar: `BrandLockup` (pixel `^|<`), `Button`, `ThemeToggle`, `NavLink`, `SocialLinks`, `Skeleton`, `ErrorState`, `ApiImage`, `BackLink`, `Pagination` |
| `src/components/portfolio/` | Section portofolio: `SiteHeader` (+ drawer transisi slide), `Hero` (kartu terminal `$ whoami` + aksen PS), `SkillChip`, `ProjectCard`, `ProjectCarousel`, `ProjectViewer` (slider otomatis + bar progres), `ProjectsShowcase`, `ExperienceColumn` & `Timeline`, `Certificates` (+ lightbox gambar/PDF), `ContactSection` (+ toast copy), `SiteFooter`, `NotFoundTerminal`, `PageViewTracker` |
| `/projects` | Projects Archive (`?type=open-source`, `?page=N`, `?project={id}`, 12 per halaman, Pagination bila > 12) |
| `/robots.txt` · `/sitemap.xml` · `/opengraph-image` | Endpoint SEO & social preview card statis (1200×630) |
| `/_not-found` | Halaman 404 bergaya terminal (`bash — 404`) |
| `/admin/login` · `/admin` | Admin Login terminal (`zsh — admin`) · Dashboard Analitik & Content Manager (`?view=dashboard|content`, dijaga `AdminSessionGate`) |
| `src/components/admin/` | `AdminDashboard` (KPI, chart pengunjung harian, breakdown & privacy check), `ContentManager`, `sections/` (7 section), `panels/` (form panel termasuk galeri & tech stack), `ui/` (`GalleryField`, `TechStackField`, `FormField`, `Checkbox`, `UploadField`, `MonthYearPicker`, `ListItem`, `SortableList`, `Panel`, `ConfirmDialog`, `Toast`) |
| `/admin/revalidate` | Route handler: setelah admin menyimpan, token diverifikasi ke API lalu cache portofolio (`portfolio`) diperbarui |
| `public/` | Ikon situs (`favicon.ico/svg`, `apple-touch-icon`, `icon-*`, `site.webmanifest`) |
| `src/fonts/` | Courier Prime self-hosted (OFL) — tidak bergantung Google Fonts |
| `/dev/components` | Galeri komponen dengan data dummy (hanya `npm run dev`, 404 di production) |

> Setelah mengubah token di `globals.css`, restart `npm run dev` — cache Tailwind di Turbopack kadang tidak memuat token baru.

## Kontribusi & Rilis

- Standar commit message (**Conventional Commits**): [`docs/Commit-convention.md`](docs/Commit-convention.md)
- Alur CI/CD, auto-versioning (`release-please`), dan publikasi image GHCR: [`docs/RELEASE.md`](docs/RELEASE.md)
