# Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T16:00Z | Version: 3 (2026-10-01T10:00Z: the libvips licence and notice, D-087)
# The application image (F-003, D-074). The build context is filtered by .dockerignore (no secrets,
# no local state). One tag per commit, two targets:
#   runtime  the web server (Next.js standalone output), run as the unprivileged node user
#   migrate  the full workspace, for `pnpm migrate` and `pnpm identity:migrate` (D-026 role migrate)
# The base is the official Node 24 LTS slim image, pinned by digest (DP-052, accepted by D-074).
# No secret is baked in: every value comes from the environment at run time (environments.md).
ARG NODE_IMAGE=node:24-bookworm-slim@sha256:0e0ff40c39bc087845bfb27465a0df4ea419520094bc35842ff83dd8cbe6f9b6

FROM ${NODE_IMAGE} AS deps
WORKDIR /app
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

FROM deps AS build
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# The build loads the Payload config, which validates the environment. These are build-time
# placeholders for local mode only; they never reach the runtime image, and staging refuses them.
RUN IADP_ENV=local DATABASE_HOST=build DATABASE_NAME=build DATABASE_USER=build \
    DB_APP_PASSWORD=change-me-local-only PAYLOAD_SECRET=change-me-local-only \
    AUTH_SECRET=change-me-local-only pnpm build

FROM build AS migrate
# The media volume mounts here (D-086); a new volume takes this folder's owner, so web can write.
RUN mkdir -p /app/media && chown node:node /app/media
CMD ["sh", "-c", "pnpm migrate && pnpm identity:migrate"]

FROM ${NODE_IMAGE} AS runtime
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
# libvips (LGPL-3.0-or-later) is used unmodified through sharp; its licence, versions and the source
# notice travel with the image (D-087, DPX-7).
# The Linux package states its licences in README.md (libvips and each library built into it).
COPY --from=build /app/node_modules/.pnpm/@img+sharp-libvips-linux-x64@1.3.3/node_modules/@img/sharp-libvips-linux-x64/README.md ./third-party/libvips-README.md
COPY --from=build /app/node_modules/.pnpm/@img+sharp-libvips-linux-x64@1.3.3/node_modules/@img/sharp-libvips-linux-x64/versions.json ./third-party/libvips-versions.json
COPY --from=build /app/third-party/ ./third-party/
RUN mkdir -p /app/media && chown node:node /app/media
USER node
EXPOSE 3000
CMD ["node", "server.js"]
