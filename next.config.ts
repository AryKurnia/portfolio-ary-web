import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build portable: bisa dijalankan sebagai server Node di VPS mana pun.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
