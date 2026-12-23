FROM node:22-bookworm-slim AS build
WORKDIR /repo

COPY package.json package-lock.json tsconfig.base.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY apps/worker/package.json apps/worker/
COPY apps/validator/package.json apps/validator/
COPY packages/shared/package.json packages/shared/
COPY infra/cdk/package.json infra/cdk/
RUN npm ci --workspace @fpp/web --include-workspace-root --no-audit --no-fund

COPY packages/shared packages/shared
COPY apps/web apps/web
RUN npm run build --workspace @fpp/web

FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY apps/web/docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/web/dist /usr/share/nginx/html
EXPOSE 8080
