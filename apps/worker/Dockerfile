FROM node:22-bookworm-slim AS build
WORKDIR /repo

COPY package.json package-lock.json tsconfig.base.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY apps/worker/package.json apps/worker/
COPY apps/validator/package.json apps/validator/
COPY packages/shared/package.json packages/shared/
COPY infra/cdk/package.json infra/cdk/
RUN npm ci --workspace @fpp/worker --include-workspace-root --no-audit --no-fund

COPY scripts scripts
COPY packages/shared packages/shared
COPY apps/worker apps/worker
RUN npm run bundle --workspace @fpp/worker \
  && node -e "console.log(JSON.parse(require('fs').readFileSync('node_modules/sharp/package.json')).version)" > apps/worker/dist/sharp.version

FROM node:22-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /repo/apps/worker/dist ./
RUN npm install --omit=dev --no-save --no-audit --no-fund "sharp@$(cat sharp.version)" \
  && npm cache clean --force \
  && chown -R node:node /app
USER node
CMD ["node", "--enable-source-maps", "index.mjs"]
