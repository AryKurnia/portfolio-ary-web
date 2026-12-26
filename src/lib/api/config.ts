/** Base URL Portofolio API untuk browser (admin), mis. `https://api.arykurnia.com/api/v1`. Tertanam saat build. */
export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1"
).replace(/\/+$/, "");

/**
 * Base URL API untuk request dari server Next (SSR/ISR, `/admin/revalidate`).
 * `API_INTERNAL_URL` (opsional, dibaca saat runtime) dipakai bila server menjangkau API lewat
 * alamat lain, mis. di Docker: `http://127.0.0.1:3000/api/v1`. Kosong → sama dengan `API_URL`.
 * Variabel tanpa awalan NEXT_PUBLIC_ tidak pernah masuk bundle browser.
 */
export const SERVER_API_URL = (process.env.API_INTERNAL_URL || API_URL).replace(/\/+$/, "");
