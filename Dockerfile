# syntax=docker/dockerfile:1
# Image produksi portfolio-ary-web (Next.js `output: "standalone"`).
# Dipakai lewat docker-compose.yml — lihat README.md → "Docker".

# ---- 1. Dependencies -------------------------------------------------------
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---- 2. Build ----------------------------------------------------------------
FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Alamat API untuk browser: TERTANAM di bundle saat build (ganti → build ulang).
ARG NEXT_PUBLIC_API_URL
# Alamat API opsional untuk server Next saat build (SSR/ISR ditunda ke request-time sehingga build aman offline).
ARG API_INTERNAL_URL
# URL kanonis situs & kode verifikasi Google Search Console (opsional, tertanam saat build untuk SEO/sitemap/OG).
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    API_INTERNAL_URL=$API_INTERNAL_URL \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=$NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION \
    NEXT_TELEMETRY_DISABLED=1
RUN test -n "$NEXT_PUBLIC_API_URL" || (echo "NEXT_PUBLIC_API_URL wajib diisi" && exit 1)
RUN npm run build

# ---- 3. Runtime --------------------------------------------------------------
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=5173 \
    HOSTNAME=0.0.0.0
# standalone = server.js + node_modules minimal; static & public disalin terpisah.
# Milik user `node`: cache ISR ditulis ke /app/.next saat runtime.
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 5173
CMD ["node", "server.js"]
