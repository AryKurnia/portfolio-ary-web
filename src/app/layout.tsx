import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

// Courier Prime (OFL, src/fonts/OFL.txt) disimpan di repo: build & dev tidak
// bergantung pada koneksi ke Google Fonts.
const courierPrime = localFont({
  src: [
    { path: "../fonts/CourierPrime-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/CourierPrime-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-courier-prime",
  display: "swap",
  fallback: ["Courier New", "monospace"],
});

export const metadata: Metadata = {
  title: {
    default: "Ary Kurnia — Web & Back-End Developer",
    template: "%s · Ary Kurnia",
  },
  description: "Portofolio Ary Kurnia, Web & Back-End Developer.",
  // Ikon situs "^|<" dari frontend-handoff/design/assets/brand (di public/). Versi 16/32 px
  // di favicon.ico digambar per piksel — jangan diganti hasil kecilkan SVG.
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#1A1A1A",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-scroll-behavior: smooth scroll hanya untuk anchor (#section), tidak saat pindah halaman
    <html
      lang="id"
      className={courierPrime.variable}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
