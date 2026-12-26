import { revalidateTag } from "next/cache";
import { SERVER_API_URL } from "@/lib/api/config";

/**
 * POST /admin/revalidate — dipanggil Content Manager setelah menyimpan.
 * Token diverifikasi ke `GET /admin/auth/me`; valid → tag `portfolio` ditandai basi,
 * sehingga kunjungan berikutnya ke halaman publik memuat data terbaru.
 */
export async function POST(request: Request) {
  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return new Response(null, { status: 401 });

  const res = await fetch(`${SERVER_API_URL}/admin/auth/me`, {
    headers: { Authorization: auth },
    cache: "no-store",
  }).catch(() => null);
  if (!res?.ok) return new Response(null, { status: res?.status === 401 ? 401 : 502 });

  // expire 0: kunjungan berikutnya langsung memuat data baru (bukan versi basi dulu).
  revalidateTag("portfolio", { expire: 0 });
  return new Response(null, { status: 204 });
}
