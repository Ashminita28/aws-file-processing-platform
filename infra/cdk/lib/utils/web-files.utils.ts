import { extname, relative, sep } from "node:path";
import { CACHE_CONTROL, CONTENT_TYPES, DEFAULT_CONTENT_TYPE, WEB_INDEX_DOCUMENT } from "../constants/web.constants.js";
import type { WebFile } from "../types/web.types.js";

export const toWebFile = (root: string, path: string): WebFile => {
  const key = relative(root, path).split(sep).join("/");
  return {
    key,
    path,
    contentType: CONTENT_TYPES[extname(key).toLowerCase()] ?? DEFAULT_CONTENT_TYPE,
    cacheControl: key === WEB_INDEX_DOCUMENT ? CACHE_CONTROL.revalidate : CACHE_CONTROL.immutable,
  };
};

export const findStaleKeys = (existingKeys: string[], files: WebFile[]): string[] => {
  const current = new Set(files.map((file) => file.key));
  return existingKeys.filter((key) => !current.has(key));
};
