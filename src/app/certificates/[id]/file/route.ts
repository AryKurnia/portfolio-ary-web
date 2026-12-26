import { getPortfolio } from "@/lib/api/public";

/**
 * Same-origin proxy untuk file sertifikat terbit (PDF/gambar).
 * Menghindari masalah CORS saat PDF.js merender PDF di canvas pada browser mobile.
 * Aman dari SSRF karena hanya mengizinkan URL milik sertifikat yang sedang terbit.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) {
    return new Response("Not found", { status: 404 });
  }

  let fileUrl: string | undefined;
  let mime: string | undefined;
  try {
    const portfolio = await getPortfolio();
    const cert = portfolio.certificates.find((item) => item.id === id);
    fileUrl = cert?.file?.url;
    mime = cert?.file?.mime ?? undefined;
  } catch {
    return new Response("Bad gateway", { status: 502 });
  }

  if (!fileUrl) {
    return new Response("Not found", { status: 404 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(fileUrl, {
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return new Response("Bad gateway", { status: 502 });
  }

  if (!upstream.ok || !upstream.body) {
    return new Response("Bad gateway", { status: 502 });
  }

  const contentType = mime || upstream.headers.get("content-type") || "application/pdf";

  return new Response(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": "inline",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
