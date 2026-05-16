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
RUN pnpm --filter @app/api build

FROM node:24-alpine AS runner

ENV NODE_ENV=production

WORKDIR /app

COPY --from=prod-deps /app/node_modules ./node_modules
RUN rm -rf ./node_modules/@app && mkdir -p ./node_modules/@app/{auth,config,contracts,database,logger,media}

COPY --from=builder /app/apps/api/dist/apps/api ./apps/api
COPY --from=builder /app/apps/api/dist/packages/auth/src/ ./node_modules/@app/auth/
COPY --from=builder /app/apps/api/dist/packages/config/src/ ./node_modules/@app/config/
COPY --from=builder /app/apps/api/dist/packages/contracts/src/ ./node_modules/@app/contracts/
COPY --from=builder /app/apps/api/dist/packages/database/src/ ./node_modules/@app/database/
COPY --from=builder /app/apps/api/dist/packages/logger/src/ ./node_modules/@app/logger/
COPY --from=builder /app/apps/api/dist/packages/media/src/ ./node_modules/@app/media/

EXPOSE 3001

CMD ["node", "apps/api/src/main.js"]
