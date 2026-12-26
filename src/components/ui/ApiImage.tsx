import type { Image } from "@/lib/api/types";
import { cn } from "@/lib/cn";

/**
 * Gambar dari API (`image` / `logo` / `photo`). `variants` (lebar → URL) dipakai
 * sebagai srcset; ruang dipesan dengan warna skeleton agar tidak ada layout shift.
 */
export function ApiImage({
  image,
  alt,
  sizes,
  className,
  priority = false,
}: {
  image: Image;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  const srcSet = Object.entries(image.variants)
    .filter(([w]) => /^\d+$/.test(w))
    .map(([w, url]) => `${url} ${w}w`)
    .join(", ");
  return (
    // eslint-disable-next-line @next/next/no-img-element -- varian sudah dibuat backend
    <img
      src={image.url}
      srcSet={srcSet || undefined}
      sizes={srcSet ? sizes : undefined}
      width={image.width ?? undefined}
      height={image.height ?? undefined}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={cn("bg-skeleton", className)}
    />
  );
}
