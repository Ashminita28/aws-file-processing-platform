export const WEB_WORKSPACE = "@fpp/web";

export const WEB_INDEX_DOCUMENT = "index.html";

export const API_PATH_PATTERN = "/api/*";

export const WEB_ASSET_EXCLUDE = ["node_modules", "dist", "tests", "Dockerfile", "docker"];

export const WEB_BUILD_IMAGE = "node:22-alpine";

export const SITE_DEPLOYMENT_MODE = {
  cdk: "cdk",
  script: "script",
} as const;

export type SiteDeploymentMode = (typeof SITE_DEPLOYMENT_MODE)[keyof typeof SITE_DEPLOYMENT_MODE];

export const CONTENT_TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
};

export const DEFAULT_CONTENT_TYPE = "application/octet-stream";

// Hashed asset names never change content, so they can be cached for a year; index.html must be revalidated
export const CACHE_CONTROL = {
  immutable: "public, max-age=31536000, immutable",
  revalidate: "no-cache",
} as const;

export const WEB_BUILD_DIR_NAME = "dist";

export const INVALIDATION_PATHS = ["/*"];
