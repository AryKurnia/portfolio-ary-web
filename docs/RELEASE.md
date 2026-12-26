# Panduan Alur Rilis & CI/CD

Dokumen ini menjelaskan alur kerja branch `dev` ↔ `main`, otomatisasi versi dengan
`release-please`, dan publikasi Docker image ke GitHub Container Registry (GHCR).

## Ringkasan Alur

```text
dev ──PR──▶ main (CI) ──▶ Release PR (release-please) ──Merge──▶ Tag vX.Y.Z + Release + GHCR
 ▲                                                                          │
 └──────────────────────── sinkronkan main ke dev ──────────────────────────┘
```

## Langkah Rilis Rutin

1. **Kerjakan perubahan di branch `dev`** (atau branch fitur yang dibuat dari `dev`).
   Gunakan format **Conventional Commits** (`feat:`, `fix:`, `feat!:`, dst. — lihat
   [`Commit-convention.md`](Commit-convention.md)) agar `release-please` dapat menentukan
   kenaikan versi SemVer dengan tepat.
2. **Buat Pull Request dari `dev` → `main`.**
   Workflow CI (`.github/workflows/ci.yml`) otomatis berjalan pada Node.js 22 (selaras dengan
   `Dockerfile` `node:22-alpine`) untuk menjalankan `npm ci`, `npm run lint`,
   `npm run typecheck`, dan `npm run build`.
   Tunggu hingga seluruh pemeriksaan lulus (hijau).
3. **Merge PR ke `main`.**
   Workflow `.github/workflows/release-please.yml` otomatis berjalan dan membuka atau
   memperbarui **Release PR** (mis. `chore(main): release 0.2.0` atau `1.0.0`). Perubahan akan
   terus ditumpuk di PR ini sampai kamu siap merilis.
   > Commit selain `feat`, `fix`, `perf`, atau `BREAKING CHANGE` (`!`) tidak memicu pembuatan
   > Release PR — ini perilaku normal.
4. **Review dan Merge Release PR di `main`.**
   Setelah memeriksa versi & isi `CHANGELOG.md` lalu menekan **Merge**, GitHub Actions secara
   otomatis akan:
   - Membuat tag Git `vX.Y.Z` dan **GitHub Release**.
   - Memanggil `.github/workflows/docker-publish.yml` via `workflow_call` untuk membangun dan
     mem-push image `ghcr.io/arykurnia/portfolio-ary-web` dengan tag `X.Y.Z`, `X.Y`, `X`, serta
     `latest` (untuk rilis stabil / non-prerelease).
     *(Wajib via `workflow_call` karena GitHub Release yang dibuat `GITHUB_TOKEN` bawaan tidak
     memicu event `on: release`.)*
5. **Sinkronkan kembali `main` ke `dev` dan ambil tag terbaru.**
   Lakukan ini setiap selesai merge Release PR agar `dev` selalu selaras dengan versi dan
   `CHANGELOG.md` terbaru serta mencegah konflik pada PR berikutnya:

   ```bash
   git checkout dev
   git pull origin main
   git push origin dev
   git fetch --tags
   ```

## File yang Dikelola Otomatis oleh `release-please`

Jangan mengubah angka versi di file-file berikut secara manual agar tetap sinkron dengan manifest
`release-please`:

- `package.json`
- `package-lock.json`
- `CHANGELOG.md`
- `.release-please-manifest.json`

## Baseline Release Pertama

Versi awal di `package.json` dan `.release-please-manifest.json` saat ini adalah **`0.1.0`**.
Saat konfigurasi CI/CD ini sudah di-merge ke `main`:

- **Opsi A — Baseline `v0.1.0` manual:** buat GitHub Release pertama dengan tag `v0.1.0` di
  **Releases → Draft a new release**. Event `release: [published]` akan memicu
  `docker-publish.yml` untuk membangun dan mem-push image baseline pertama ke GHCR.
- **Opsi B — Biarkan `release-please` merilis `1.0.0`:** saat kamu siap menetapkan rilis stabil
  pertama, sertakan footer `Release-As: 1.0.0` di commit body yang masuk ke `main` agar
  `release-please` membuka Release PR `1.0.0`.

## Prerelease & Rebuild Docker Manual

- **Prerelease:** Tag yang mengandung `-` (mis. `v1.1.0-rc.1`) atau ditandai sebagai
  *prerelease* di GitHub tidak akan menimpa tag `:latest` di GHCR.
- **Rebuild / push ulang manual:** Jika perlu membangun ulang image untuk tag tertentu (misalnya
  setelah mengubah `NEXT_PUBLIC_API_URL`), buka tab **Actions → Publish Docker Image → Run
  workflow** (`workflow_dispatch`), lalu isi input `tag` (mis. `v0.1.0`).

## Pengaturan GitHub & Catatan Operasional

- **Izin Pull Request untuk Actions (wajib):** Di **Settings → Actions → General → Workflow
  permissions**, centang **Allow GitHub Actions to create and approve pull requests**.
- **Variabel `NEXT_PUBLIC_API_URL` (opsional):** `Dockerfile` mewajibkan build arg
  `NEXT_PUBLIC_API_URL` karena alamat API browser tertanam di bundle Next.js saat build.
  Workflow `docker-publish.yml` memakai nilai dari **Settings → Secrets and variables → Actions
  → Variables → `NEXT_PUBLIC_API_URL`**, dengan default `https://api.arykurnia.my.id/api/v1`.
  Tidak ada `.env` atau rahasia yang masuk ke dalam Docker image.
- **Branch Protection di `main`:** Jika mengaktifkan *Require status checks*, Release PR yang
  dibuat dengan `GITHUB_TOKEN` bawaan tidak otomatis memicu `ci.yml` (aturan anti-loop GitHub).
  Untuk repo solo, biarkan admin dapat melakukan *bypass* pada Release PR, atau gunakan
  Fine-grained PAT khusus untuk `release-please`.
- **Visibilitas Package GHCR:** Saat image pertama kali ter-push, visibilitas package baru
  umumnya **Private**.
  - Ubah ke **Public** (**Packages → `portfolio-ary-web` → Package settings**) jika ingin
    `docker pull` di server homelab tanpa login (aman karena image tidak mengandung `.env` atau
    rahasia).
  - Biarkan **Private** jika tidak ingin publik; cukup jalankan `docker login ghcr.io` sekali
    di server homelab menggunakan PAT berizin `read:packages`.
- **Arsitektur ARM:** Default build di `.github/workflows/docker-publish.yml` adalah
  `linux/amd64`. Tambahkan `linux/arm64` pada `platforms:` bila server homelab memakai ARM.
