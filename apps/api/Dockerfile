FROM node:22-bookworm-slim AS build
WORKDIR /repo

COPY package.json package-lock.json tsconfig.base.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY apps/worker/package.json apps/worker/
COPY apps/validator/package.json apps/validator/
COPY packages/shared/package.json packages/shared/
COPY infra/cdk/package.json infra/cdk/
RUN npm ci --workspace @fpp/api --include-workspace-root --no-audit --no-fund

COPY scripts scripts
COPY packages/shared packages/shared
COPY apps/api apps/api
RUN npm run bundle --workspace @fpp/api

FROM node:22-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /repo/apps/api/dist ./
USER node
EXPOSE 3000
CMD ["node", "--enable-source-maps", "index.mjs"]
