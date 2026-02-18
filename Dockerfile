# Stage 1: Dependencies
FROM node:20-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

FROM base AS deps
WORKDIR /src
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --no-frozen-lockfile

# Stage 2: Build
FROM base AS build
WORKDIR /src
COPY --from=deps /src/node_modules ./node_modules
COPY . .
RUN pnpm run build

# Staeg 3: Production Run
FROM node:20-slim AS runtime
WORKDIR /src

COPY --from=build /src/.output ./.output
COPY --from=build /src/migrations ./migrations

ENV PORT=3000
ENV NODE_ENV=Production

EXPOSE 3000
CMD ["node", "./.output/server/index.mjs"]
