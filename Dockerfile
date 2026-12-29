# syntax=docker/dockerfile:1
# Coolify: build pack "Dockerfile", location /Dockerfile, exposed port 3000.
# Build variables: SITE_URL (required), PUBLIC_TINA_CLIENT_ID, TINA_TOKEN, SOURCE_COMMIT,
# COOLIFY_BRANCH, optional PUBLIC_ALLOW_INDEXING. Runtime variables: QUOTE_WEBHOOK_URL, QUOTE_WEBHOOK_TOKEN.
FROM node:24.24.0-slim AS build
WORKDIR /app
ENV ASTRO_TELEMETRY_DISABLED=1 NODE_OPTIONS=--max-old-space-size=4096
COPY package.json package-lock.json ./
RUN --mount=type=secret,id=build_ca \
    if [ -f /run/secrets/build_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/build_ca; fi; \
    npm install --global npm@11.9.0 --ignore-scripts && npm ci --ignore-scripts \
 && npm rebuild better-sqlite3 esbuild sharp
COPY astro.config.mjs tsconfig.json ./
COPY tina ./tina
COPY src ./src
COPY public ./public
ARG SITE_URL
ARG SOURCE_COMMIT=local
ARG PUBLIC_TINA_CLIENT_ID=""
# TINA_TOKEN is ARG-only so it is never written into the image.
ARG TINA_TOKEN=""
ARG PUBLIC_ALLOW_INDEXING=""
ARG COOLIFY_BRANCH=""
# build and build:preview need PUBLIC_TINA_CLIENT_ID and TINA_TOKEN (build:preview skips only the schema check
# for branches Tina Cloud has not indexed yet). build:local needs none but uses local content only.
ARG BUILD_SCRIPT="build"
ENV SITE_URL=$SITE_URL SOURCE_COMMIT=$SOURCE_COMMIT PUBLIC_TINA_CLIENT_ID=$PUBLIC_TINA_CLIENT_ID \
    PUBLIC_ALLOW_INDEXING=$PUBLIC_ALLOW_INDEXING COOLIFY_BRANCH=$COOLIFY_BRANCH NODE_ENV=production
RUN case "$BUILD_SCRIPT" in build|build:preview|build:local) ;; *) echo "Invalid BUILD_SCRIPT: $BUILD_SCRIPT" >&2; exit 1 ;; esac \
 && npm run "$BUILD_SCRIPT" && npm prune --omit=dev --ignore-scripts

FROM node:24.24.0-slim
WORKDIR /app
# npm is not used at runtime. Without -f, the build fails if a new base image moves it.
RUN rm -r /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/node_modules ./node_modules
# The /tina-island endpoint imports the generated client at runtime.
COPY --from=build --chown=node:node /app/tina ./tina
COPY --from=build /app/package.json ./package.json
COPY LICENSE ./LICENSE
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "./dist/server/entry.mjs"]
