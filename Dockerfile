# syntax=docker/dockerfile:1

# ---- build stage: version must match .nvmrc ----
# The build stage runs natively on the builder; only the static output is copied into the
# per-platform runtime image, so npm never runs under emulation.
FROM --platform=$BUILDPLATFORM node:22.23.1-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# The release version shown in the UI (the workflow passes it as a build arg).
ARG APP_VERSION
RUN APP_VERSION="$APP_VERSION" npm run build

# ---- runtime stage: non-root nginx on port 8080 ----
FROM nginxinc/nginx-unprivileged:1.30-alpine AS runtime

LABEL org.opencontainers.image.title="gymhub-frontend" \
      org.opencontainers.image.source="https://github.com/gymhub-org/gymhub-frontend"

USER root
# Pull in security fixes published after the base image was built. The base
# image pins nginx and its (unused) dynamic modules to exact versions in
# /etc/apk/world, which keeps `apk upgrade` from touching them: drop the
# modules and the nginx pin first, then upgrade everything.
RUN apk del --no-cache nginx-module-geoip nginx-module-image-filter \
      nginx-module-njs nginx-module-xslt \
 && sed -i -E 's/^nginx=.*/nginx/' /etc/apk/world \
 && apk upgrade --no-cache \
 && mkdir -p /etc/nginx/snippets /etc/nginx/runtime \
 && touch /etc/nginx/runtime/policy-headers.conf \
 && chown -R 101:101 /etc/nginx/runtime
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY docker/entrypoint.sh /entrypoint.sh
COPY docker/policy-headers.sh /policy-headers.sh
RUN chmod 0755 /entrypoint.sh
COPY --from=build --chown=101:101 /app/dist /usr/share/nginx/html
USER 101

# Runtime configuration (rendered into env.js at start). All optional.
# BACKEND_URL replaces API_URL; the old name is still read as a fallback (deprecated).
ENV BACKEND_URL="" \
    AI_URL="" \
    GOOGLE_CLIENT_ID=""

# Security headers (see docker/policy-headers.sh). CSP_MODE: report-only or enforce.
ENV CSP_MODE="report-only" \
    HSTS_MAX_AGE="300"

# Deployed version, exposed at GET /health.
ARG APP_VERSION=dev
ARG GIT_COMMIT=local
ENV APP_VERSION=$APP_VERSION \
    GIT_COMMIT=$GIT_COMMIT

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/ || exit 1

ENTRYPOINT ["/entrypoint.sh"]
