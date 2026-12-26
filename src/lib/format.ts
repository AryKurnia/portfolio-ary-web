const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
export { MONTHS };

/** "2025-03" → "Mar 2025" (DESIGN.md §8: tanggal `YYYY-MM` ditampilkan "Mon YYYY"). */
export function formatMonth(value: string): string {
  const [y, m] = value.split("-");
  const name = MONTHS[Number(m) - 1];
  return name ? `${name} ${y}` : value;
}

/** Bulan berjalan sebagai "YYYY-MM" (waktu lokal). */
export function currentMonth(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/** Ukuran file: < 1 MB → KB bulat, ≥ 1 MB → MB satu desimal (DESIGN.md §7 "Nama & meta file"). */
export function formatBytes(bytes: number): string {
  const MB = 1024 * 1024;
  if (bytes >= MB) return `${(bytes / MB).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
