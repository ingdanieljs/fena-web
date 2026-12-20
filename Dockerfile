# Production image: builds the Nuxt app (SSR + prerendered routes) and runs
# the Nitro Node server. Same pinned Node as porter-dashboard; bump on purpose.
FROM node:24.23.0-alpine3.24 AS build

ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0

WORKDIR /app

RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm config set store-dir /pnpm/store --location global \
 && pnpm install --frozen-lockfile

COPY . .

# Dominio público del sitio, sin barra final (ej. https://midominio.ec): lo usan
# la URL canónica, las etiquetas para compartir, robots.txt, el sitemap y los
# datos estructurados (módulo @nuxtjs/seo). Las páginas pre-generadas lo toman
# al compilar, así que se pasa como build arg; el servidor lo lee también al
# arrancar (variable de entorno del contenedor).
ARG NUXT_SITE_URL=""
ENV NUXT_SITE_URL=$NUXT_SITE_URL

# nuxt.config.ts precompresses .output/public (.br/.gz) outside Netlify, so
# the Node server serves those files without compressing on every request.
RUN pnpm build

# .output is self-contained (Nitro bundles what it needs): no node_modules
# and no pnpm in the runtime image.
FROM node:24.23.0-alpine3.24 AS runtime

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000

WORKDIR /app

COPY --from=build --chown=node:node /app/.output ./.output

USER node

EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/ >/dev/null || exit 1

CMD ["node", ".output/server/index.mjs"]
