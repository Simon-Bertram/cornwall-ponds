# --- STAGE 1: BASE ---
# Node 24 Maintenance LTS (Nov 2026). Apt --mount=cache needs BuildKit
# (DOCKER_BUILDKIT=0 will fail this build).
FROM mcr.microsoft.com/devcontainers/javascript-node:24-bookworm AS base

# Install system deps for native modules (sharp, etc.)
RUN --mount=type=cache,target=/var/cache/apt,sharing=locked \
    --mount=type=cache,target=/var/lib/apt,sharing=locked \
    apt-get update && export DEBIAN_FRONTEND=noninteractive \
    && apt-get install -y --no-install-recommends \
    git curl ca-certificates openssl bash-completion \
    python3 make g++ libvips-dev \
    && apt-get clean

# Setup pnpm 11.x — pin matches packageManager; CI only for Corepack (not the image).
RUN npm uninstall -g pnpm || true \
    && corepack enable \
    && CI=1 COREPACK_ENABLE_DOWNLOAD_PROMPT=0 corepack prepare pnpm@11.29.0 --activate

# /bin suffix so pnpm can find its own executables
ENV PNPM_HOME="/home/node/.local/share/pnpm"
ENV PATH="$PNPM_HOME:$PNPM_HOME/bin:$PATH"

# XDG dirs created during root RUN steps stay root:root 755 otherwise, so
# the node user cannot mkdir under ~/.local/share.
RUN mkdir -p /home/node/.local/share && chown -R node:node /home/node/.local

# --- STAGE 2: BUILDER ---
FROM base AS builder
WORKDIR /app

COPY pnpm-lock.yaml package.json pnpm-workspace.yaml ./
COPY apps/*/package.json ./apps/
COPY packages/*/package.json ./packages/

RUN --mount=type=cache,id=pnpm,target=/home/node/.local/share/pnpm/store \
  pnpm install --frozen-lockfile

COPY . .
RUN pnpm run auth:generate
RUN pnpm run build

# --- STAGE 3: DEV ---
FROM base AS dev
WORKDIR /workspaces

# remoteUser=node; Microsoft image has NOPASSWD sudo. Named volumes
# (node_modules, .wrangler, .alchemy, pnpm store) are mounted at runtime and
# owned via postCreateCommand — image chown cannot fix those paths.
USER node
