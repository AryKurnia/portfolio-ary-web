# Panduan Commit Message (Conventional Commits)

Repo ini menggunakan standar **Conventional Commits** agar `release-please` dapat menentukan
kenaikan versi (SemVer) dan menyusun `CHANGELOG.md` secara otomatis.

Untuk panduan lengkap alur branch `dev` ↔ `main`, Release PR, dan publikasi image Docker ke GHCR,
lihat [`RELEASE.md`](RELEASE.md).

Format dasar:

```text
<type>(<scope opsional>)<! opsional>: <ringkasan singkat>
```

Contoh:

```text
feat(portfolio): tambah filter open source di arsip project
fix(admin): tangani sesi kedaluwarsa saat refresh token gagal
feat(api)!: migrasikan client frontend ke kontrak Portofolio API v2
```

## Tipe commit & efek ke versi (`release-please`)

| Tipe | Kapan dipakai | Efek versi (`>= 1.0.0`) |
| --- | --- | --- |
| `feat` | Menambah fitur atau kemampuan baru | **minor** (`1.0.0` → `1.1.0`) |
| `fix` | Memperbaiki bug/error | **patch** (`1.0.0` → `1.0.1`) |
| `feat!` / `fix!` atau footer `BREAKING CHANGE:` | Perubahan yang memutus kompatibilitas kontrak/API/konfigurasi | **major** (`1.0.0` → `2.0.0`) |
| `perf` | Peningkatan performa tanpa mengubah perilaku | **patch** (`1.0.0` → `1.0.1`) |
| `refactor` | Mengubah struktur/cara penulisan kode tanpa mengubah perilaku | — |
| `test` | Menambah/mengubah unit, component, atau integration test | — |
| `docs` | Mengubah dokumentasi (`README.md`, panduan, komentar) | — |
| `build` | Perubahan proses build, `Dockerfile`, atau dependency | — |
| `ci` | Perubahan workflow GitHub Actions atau konfigurasi CI/CD | — |
| `chore` | Pekerjaan pendukung lain (tooling, config, script) | — |
| `style` | Perubahan format/gaya kode saja (spasi, titik koma, urutan import) tanpa efek fungsional | — |

> Catatan: perubahan tampilan CSS/UI bukan `style:` — gunakan `feat(ui):` untuk tampilan/komponen
> baru, `fix(ui):` untuk perbaikan layout/responsif, atau `refactor(ui):` untuk merapikan token CSS.
>
> Tipe selain `feat`, `fix`, dan `perf` tidak memicu kenaikan versi otomatis kecuali disertai `!`
> atau footer `BREAKING CHANGE:`. Pada versi `0.x.x`, perilaku bawaan `release-please` menaikkan
> **minor** untuk `feat!` dan **patch** untuk `feat`/`fix` hingga mencapai `1.0.0`.

## Aturan penulisan ringkasan

- **Kata kerja perintah** (imperative), bukan lampau atau progresif:
  - Benar: `feat(admin): tambah panel analitik pengunjung`
  - Salah: `feat(admin): added analytics panel` / `feat(admin): menambahkan panel analitik`
- **Huruf kecil** di awal ringkasan (kecuali nama proper seperti `Next.js`, `GHCR`, `API`)
- **Tidak diakhiri titik**
- **Ringkas** — idealnya di bawah 72 karakter; cukup jelaskan **apa**, detail **kenapa/bagaimana**
  taruh di body
- **1 commit = 1 perubahan logis** — jangan gabung `feat` baru dengan `fix` yang tidak berhubungan
- **Scope** bersifat opsional (mis. `portfolio`, `admin`, `api`, `ui`, `projects`, `docker`, `ci`)

## Contoh untuk project ini

```text
feat(portfolio): tampilkan daftar skills datar dengan SkillChip
feat(projects): tambah Project Viewer overlay dan filter open source
feat(admin): tambah dashboard analitik cookieless dan view switcher
fix(admin): perbaiki reset form saat berpindah item project
fix(ui): tingkatkan kontras teks sekunder di Light Mode Option A
perf(portfolio): tunda fetch beranda ke runtime agar build tidak tergantung API
refactor(api): pisahkan pemetaan error code dari helper fetch admin
test(admin): tambah validasi form login dan upload sertifikat
docs: tambah panduan Conventional Commits dan alur rilis
build(docker): sesuaikan argumen build NEXT_PUBLIC_API_URL di Dockerfile
ci: tambah workflow CI, release-please, dan publish image ke GHCR
chore(api): perbarui script api:types untuk openapi.yaml terbaru
style: rapikan indentasi dan urutan import di src/components
```

## Body & footer (opsional)

Gunakan **body** jika ringkasan satu baris belum cukup menjelaskan **kenapa** perubahan dilakukan:

```text
perf(portfolio): tunda render dinamis beranda agar build aman offline

Next.js Cache Components mencoba memanggil GET /portfolio saat build
sehingga CI dan Docker build gagal jika API tidak sedang berjalan.
Memakai io() di dalam Suspense menjaga cache ISR aktif saat runtime.
```

Gunakan **footer `BREAKING CHANGE:`** (atau tanda `!` setelah tipe/scope) untuk perubahan yang
memutus kompatibilitas backend/konfigurasi:

```text
feat(api)!: migrasikan integrasi frontend ke Portofolio API v2

Regenerate tipe OpenAPI dan sesuaikan halaman publik serta admin
dengan skema skills datar, galeri project, dan endpoint analitik.

BREAKING CHANGE: membutuhkan Portofolio API v2 dengan respons /skills
datar dan field baru role_badge/location pada /profile.
```

## Yang TIDAK perlu masuk commit message

- Detail proses debugging (percobaan yang gagal, dsb.) — cukup kesimpulan/hasil akhirnya
- Daftar nama file yang diubah (sudah tercatat otomatis oleh git)
