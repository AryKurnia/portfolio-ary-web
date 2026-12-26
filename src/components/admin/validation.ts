/**
 * Pesan validasi umum, sama dengan API (openapi.yaml v1.1.0): field wajib kosong →
 * "This field is required.", URL tidak valid / bukan https → "Enter a valid URL."
 */
export const REQUIRED = "This field is required.";
export const INVALID_URL = "Enter a valid URL.";

/** URL https yang lengkap (host wajib ada). */
export function isHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.length > 0 && !/\s/.test(value);
  } catch {
    return false;
  }
}

/** Aturan react-hook-form untuk field URL opsional (kosong = lolos). */
export const optionalHttpsUrl = (v: string) => v.trim() === "" || isHttpsUrl(v.trim()) || INVALID_URL;
/** Aturan react-hook-form untuk field URL wajib. */
export const requiredHttpsUrl = (v: string) =>
  v.trim() === "" ? REQUIRED : isHttpsUrl(v.trim()) || INVALID_URL;
