FROM node:24-alpine AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

WORKDIR /app

FROM base AS prod-deps

COPY . .

RUN pnpm install --frozen-lockfile --prod

FROM base AS builder

COPY . .

RUN pnpm install --frozen-lockfile
RUN pnpm --filter @app/worker build

FROM node:24-alpine AS runner

ENV NODE_ENV=production

WORKDIR /app

COPY --from=prod-deps /app/node_modules ./node_modules
RUN rm -rf ./node_modules/@app && mkdir -p ./node_modules/@app/{config,contracts,database,logger}

COPY --from=builder /app/apps/worker/dist ./dist
COPY --from=builder /app/apps/worker/dist/packages/config/src/ ./node_modules/@app/config/
COPY --from=builder /app/apps/worker/dist/packages/contracts/src/ ./node_modules/@app/contracts/
COPY --from=builder /app/apps/worker/dist/packages/database/src/ ./node_modules/@app/database/
COPY --from=builder /app/apps/worker/dist/packages/logger/src/ ./node_modules/@app/logger/

CMD ["node", "dist/apps/worker/src/main.js"]
