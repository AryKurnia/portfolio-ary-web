# portfolio-ary-web

Frontend portofolio Ary Kurnia + Admin / Content Manager.
Stack: **Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4**.
Bahan desain & kontrak API ada di [`frontend-handoff/`](frontend-handoff/README.md).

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
| `NEXT_PUBLIC_API_URL` | saat **build** (tertanam di bundle) | Alamat API yang dibuka browser (admin) dan, bila `API_INTERNAL_URL` kosong, juga server Next |
| `API_INTERNAL_URL` | saat runtime (opsional) | Alamat API khusus untuk server Next (SSR/ISR, `/admin/revalidate`), mis. `http://127.0.0.1:3000/api/v1` di Docker. Tidak pernah masuk bundle browser |

> `npm run build` dapat dijalankan tanpa API yang sedang aktif (halaman utama memuat data dari API saat runtime lalu di-cache server selama 60 detik / ISR).

| Script | Fungsi |
|---|---|
| `npm run dev` / `build` / `start` | Dev server, build produksi (`output: standalone`), jalankan build |
| `npm run typecheck` · `npm run lint` | Pemeriksaan TypeScript & ESLint |
| `npm run api:types` | Generate ulang `src/lib/api/schema.d.ts` dari `openapi.yaml` |
| `npm run icons` | Generate ulang `src/components/icons.tsx` dari `frontend-handoff/design/assets` |

## Produksi

Hasil build adalah **server Node.js** (`output: "standalone"`), bukan file statis: halaman
portofolio dirender di server dan diperbarui dari API tiap 60 detik, dan `/admin/revalidate`
adalah route server. Nginx dipakai sebagai reverse proxy di depannya.

### Docker (disarankan)

Berkas: `Dockerfile` (multi-stage, image ±220 MB), `docker-compose.yml`, `.dockerignore`.

```
browser → Nginx (host) → 127.0.0.1:5173 → container web ──portfolio_net──▶ container API (:3010)
```

- **Saat berjalan**, server Next memanggil API lewat network Docker `portfolio_net`
  (`http://portofolio-ary-api-api-1:3010/api/v1`).
- **Saat build**, halaman utama dirender sehingga API harus terjangkau; build tidak bisa masuk
  `portfolio_net`, jadi memakai port API di host (`http://127.0.0.1:3010/api/v1`, jaringan host).
- Port 3000 di home server dipakai Grafana — jangan arahkan alamat API ke sana.

1. Isi variabel Docker di file `.env` (folder ini) — contoh lengkap di `.env.example`:

   ```bash
   PUBLIC_API_URL=https://api.arykurnia.my.id/api/v1   # wajib; alamat API yang dibuka browser
   # BUILD_API_URL, INTERNAL_API_URL, WEB_PORT: opsional, default sesuai server saat ini
   ```

2. Pastikan **container API berjalan** (`docker ps` → `portofolio-ary-api-api-1` healthy), lalu:

   ```bash
   docker compose up -d --build
   docker compose ps          # STATUS: healthy
   docker compose logs -f web
   ```

3. Arahkan Nginx ke container (contoh, HTTPS diatur seperti biasa):

   ```nginx
   server {
       server_name arykurnia.com;
       location / {
           proxy_pass http://127.0.0.1:5173;   # = WEB_PORT
           proxy_set_header Host $host;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```

Catatan:
- **Ganti `PUBLIC_API_URL` = build ulang** (`docker compose up -d --build`), karena nilainya tertanam di bundle browser.
- Update kode: `git pull` lalu `docker compose up -d --build`. Hentikan: `docker compose down`.
- Admin & API harus satu situs (mis. `arykurnia.com` + `api.arykurnia.com`) karena cookie refresh `SameSite=Strict`; daftarkan domain frontend di `CORS_ORIGINS` backend.
- Cache halaman disimpan di dalam container dan hilang saat container dibuat ulang — tidak masalah, terisi lagi dari API.
- Bila PDF/gambar dari storage (MinIO) dan nanti ditambahkan CSP, `frame-src`/`img-src` harus mengizinkan origin storage (lightbox PDF memakai iframe).

### Tanpa Docker

```bash
npm ci && npm run build          # API harus berjalan
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public
```

Salin `.next/standalone/` ke server, lalu `PORT=5173 HOSTNAME=127.0.0.1 node server.js`
(jalankan lewat systemd/pm2) dan proxy dari Nginx seperti di atas.

## Struktur

| Path | Isi |
|---|---|
| `src/styles/tokens.css` | Salinan `frontend-handoff/design/tokens.css` (Dark di `:root`, Light di `[data-color="Light"]`) |
| `src/app/globals.css` | Pemetaan token → utility Tailwind (`bg-page`, `text-muted`, `text-display`, `tablet:`, `desktop:` …) |
| `src/lib/api/public.ts` | Data publik untuk Server Components, cache 60 dtk + tag `portfolio` |
| `src/lib/api/admin.ts` | Klien admin: token di memori, refresh tunggal, retry sekali saat 401 |
| `src/lib/theme.ts` | Theme Toggle (Dark default, Light disimpan di `localStorage`) |
| `src/components/ui/` | Komponen dasar: Button, ThemeToggle, NavLink, SocialLinks, Skeleton, ErrorState, ApiImage, BackLink |
| `src/components/portfolio/` | Section portofolio: SiteHeader (+ menu mobile), Hero, SkillTile, ProjectCard, ProjectCarousel, Timeline, Certificates (+ lightbox gambar/PDF) |
| `/projects` | Projects Archive (`?page=N`, 12 per halaman, Pagination bila > 12) |
| `/admin/login` · `/admin` | Admin Login · Content Manager (dijaga `AdminSessionGate`: "Checking session_" → refresh sekali) |
| `src/components/admin/` | Content Manager: `sections/` (7 section), `panels/` (form panel), `ui/` (FormField, Checkbox, Upload, MonthYearPicker, ListItem, SortableList, Panel, Dialog, Toast) |
| `/admin/revalidate` | Route handler: setelah admin menyimpan, token diverifikasi ke API lalu cache portofolio (`portfolio`) diperbarui |
| `public/` | Ikon situs (`favicon.ico/svg`, `apple-touch-icon`, `icon-*`, `site.webmanifest`) dari `frontend-handoff/design/assets/brand` |
| `src/fonts/` | Courier Prime self-hosted (OFL) — tidak bergantung Google Fonts |
| `/dev/components` | Galeri komponen dengan data dummy (hanya `npm run dev`, 404 di production) |

> Setelah mengubah token di `globals.css`, restart `npm run dev` — cache Tailwind di Turbopack kadang tidak memuat token baru.

## Kontribusi & Rilis

- Standar commit message (**Conventional Commits**): [`docs/Commit-convention.md`](docs/Commit-convention.md)
- Alur CI/CD, auto-versioning (`release-please`), dan publikasi image GHCR: [`docs/RELEASE.md`](docs/RELEASE.md)
