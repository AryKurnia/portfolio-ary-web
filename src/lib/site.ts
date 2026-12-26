export const SITE_NAME = "Ary Kurnia";
export const SITE_TITLE = "Ary Kurnia — Web & Back-End Developer";
export const SITE_DESCRIPTION =
  "Portofolio Ary Kurnia, Web & Back-End Developer. Proyek web, REST API, open-source, pengalaman, dan sertifikasi.";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://arykurnia.my.id").replace(
  /\/+$/,
  "",
);

/** Serialisasi JSON-LD aman untuk disisipkan ke `<script type="application/ld+json">`. */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
